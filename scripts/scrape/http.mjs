import { setTimeout as sleep } from "node:timers/promises";

export const USER_AGENT = "hotsnack-gallery";
const INTERVAL_MS = 1500;
const TIMEOUT_MS = 30_000;

/** robots.txt を解釈し、path を取得してよいか返す（最長一致、同じ長さなら Allow を優先）。 */
export function isAllowed(robots, path, agent = USER_AGENT) {
  const groups = [];
  let group = null;
  for (const raw of robots.replace(/^\uFEFF/, "").split(/\r?\n/)) {
    const m = raw.replace(/#.*/, "").match(/^\s*([\w-]+)\s*:\s*(.*?)\s*$/);
    if (!m) continue;
    const key = m[1].toLowerCase();
    if (key === "user-agent") {
      if (!group || group.rules.length > 0) groups.push((group = { agents: [], rules: [] }));
      group.agents.push(m[2].toLowerCase());
    } else if ((key === "allow" || key === "disallow") && group) {
      group.rules.push({ allow: key === "allow", path: m[2] });
    }
  }
  const named = groups.filter((g) => g.agents.includes(agent.toLowerCase()));
  const applied = named.length > 0 ? named : groups.filter((g) => g.agents.includes("*"));
  const matched = applied
    .flatMap((g) => g.rules)
    .filter((r) => {
      if (!r.path) return false;
      const pattern = r.path.replace(/[.+?^{}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*");
      return new RegExp(`^${pattern}`).test(path);
    })
    .sort((a, b) => b.path.length - a.path.length || Number(b.allow) - Number(a.allow));
  return matched[0]?.allow ?? true;
}

/** 同じホストへの間隔を空け、robots.txt を守る HTTP クライアント。 */
export function createClient({ fetchImpl = fetch, interval = INTERVAL_MS } = {}) {
  const nextAt = new Map();
  const robots = new Map();

  async function request(url) {
    const { host } = new URL(url);
    for (let attempt = 0; ; attempt++) {
      const wait = (nextAt.get(host) ?? 0) - Date.now();
      nextAt.set(host, Math.max(Date.now(), nextAt.get(host) ?? 0) + interval);
      if (wait > 0) await sleep(wait);
      try {
        const res = await fetchImpl(url, {
          headers: { "User-Agent": USER_AGENT },
          signal: AbortSignal.timeout(TIMEOUT_MS),
        });
        if (res.status < 500 || attempt >= 1) return res;
        await res.body?.cancel();
      } catch (err) {
        if (attempt >= 1) throw err;
      }
    }
  }

  async function assertAllowed(url) {
    const { origin, pathname, search } = new URL(url);
    if (!robots.has(origin)) {
      robots.set(origin, request(`${origin}/robots.txt`).then((res) => {
        if (res.ok) return res.text();
        if (res.status >= 400 && res.status < 500) return ""; // robots.txt なし
        throw new Error(`${origin}/robots.txt を確認できません: HTTP ${res.status}`);
      }));
    }
    if (!isAllowed(await robots.get(origin), pathname + search)) {
      throw new Error(`robots.txt で禁止されています: ${url}`);
    }
  }

  return {
    async getHtml(url) {
      await assertAllowed(url);
      const res = await request(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}: ${url}`);
      return res.text();
    },

    /**
     * 画像が表示できるか調べる。本文は読まず、保存もしない。
     * gone は「確実に表示できない」、unknown は一時的な失敗の可能性があるもの。
     */
    async checkImage(url) {
      let res;
      try {
        res = await request(url);
      } catch (err) {
        const code = err.cause?.code ?? err.name;
        return { state: code === "ENOTFOUND" ? "gone" : "unknown", reason: code };
      }
      const type = res.headers.get("content-type") ?? "";
      await res.body?.cancel();
      if (res.status === 404 || res.status === 410) return { state: "gone", reason: `HTTP ${res.status}` };
      if (!res.ok) return { state: "unknown", reason: `HTTP ${res.status}` };
      if (!type.startsWith("image/")) return { state: "gone", reason: `画像ではない (${type || "不明"})` };
      return { state: "ok", reason: "" };
    },
  };
}
