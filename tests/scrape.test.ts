import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { describe, expect, it, vi } from "vitest";
import { createClient, isAllowed } from "../scripts/scrape/http.mjs";
import { guessGenre, mergeStore } from "../scripts/scrape/merge.mjs";
import { taxIncludedPrice } from "../scripts/scrape/parse.mjs";
import { buildReport } from "../scripts/scrape/report.mjs";
import * as familyMart from "../scripts/scrape/stores/family-mart.mjs";
import * as lawson from "../scripts/scrape/stores/lawson.mjs";
import * as sevenEleven from "../scripts/scrape/stores/seven-eleven.mjs";
import { parseCsv, sqlInt, sqlText, stringifyCsv } from "../seed/lib.mjs";
import { buildUpsertSql } from "../seed/upsert.mjs";

const fixture = (name: string) =>
  readFileSync(new URL(`./fixtures/${name}.html`, import.meta.url), "utf-8");

const row = (over: Record<string, string> = {}) => ({
  id: "1", item_uuid: "100", name: "ななチキ", price: "220", description: "説明", image: "https://example.com/a.jpg",
  ingredient: "鶏肉", genre: "フライドチキン", store: "S", country: "日本", status: "1", ...over,
});
const product = (over: Record<string, unknown> = {}) => ({
  code: "900", name: "ななチキ", price: 251, region: "全国", url: "https://example.com/900", category: "揚げ物", ...over,
});

describe("パーサー", () => {
  it("セブン-イレブン", () => {
    expect(sevenEleven.parseProducts(fixture("seven-eleven"), "揚げ物")).toEqual([
      { code: "150398", name: "ななチキ", price: 251, region: "全国", url: "https://www.sej.co.jp/products/a/item/150398/", category: "揚げ物" },
      { code: "150264", name: "【盛盛】骨付旨辛チキン", price: 1404, region: "東京都、神奈川県", url: "https://www.sej.co.jp/products/a/item/150264/", category: "揚げ物" },
    ]);
  });

  it("セブン-イレブンの一覧が複数ページなら取りこぼさずエラーにする", () => {
    const html = '<ul><li class="pager_num"><a href="/2/">2</a></li></ul>';
    expect(() => sevenEleven.parseProducts(html, "揚げ物")).toThrow("2ページ以上");
  });

  it("ファミリーマート", () => {
    expect(familyMart.parseProducts(fixture("family-mart"), "揚げ物")).toEqual([
      { code: "0253116", name: "ファミチキ", price: 248, region: "北海道、東北", url: "https://www.family.co.jp/goods/friedfoods/0253116.html", category: "揚げ物" },
    ]);
  });

  it("ローソンは画像の版数を除き、デリバリー専用の商品を外す", () => {
    expect(lawson.parseProducts(fixture("lawson"), "揚げ物")).toEqual([
      { code: "l456071", name: "からあげクン レギュラー", price: 288, region: "", url: "https://www.lawson.co.jp/recommend/original/detail/1390563_1996.html", category: "揚げ物" },
    ]);
  });

  it("税込価格を読めなければ null", () => {
    expect(taxIncludedPrice("232円")).toBeNull();
  });
});

describe("照合", () => {
  it("コードが変わっても同名なら item_uuid を保って価格だけ更新する", () => {
    const rows = [row({ name: "なな\\r\\nチキ" })];
    const result = mergeStore(rows, "S", [product()]);
    expect(result.rows).toEqual([{ ...rows[0], price: "251" }]);
    expect(result.updated).toHaveLength(1);
    expect(rows[0].price).toBe("220");
  });

  it("使い回されたコードは別の商品として追加する", () => {
    const result = mergeStore([row({ name: "炭火焼き鳥串もも塩" })], "S", [product({ code: "100", name: "極みチキン" })]);
    expect(result.missing).toHaveLength(1);
    expect(result.added[0].row).toMatchObject({ id: "2", item_uuid: "100-2", status: "0", description: "", image: "" });
  });

  it("コードが同じで名前も似ていれば同じ商品とみなす", () => {
    const result = mergeStore([row({ item_uuid: "100_5", name: "厚切りハムカツ" })], "S", [product({ code: "100", name: "贅沢厚切りハムカツ" })]);
    expect(result.added).toHaveLength(0);
    expect(result.matched).toBe(1);
  });

  it("地域違いの同名商品を1件にまとめ、再実行しても増やさない", () => {
    const products = [product(), product({ code: "901", region: "近畿" })];
    const first = mergeStore([], "S", products);
    expect(first.added).toHaveLength(1);
    const second = mergeStore(first.rows, "S", products);
    expect(second.added).toHaveLength(0);
    expect(second.updated).toHaveLength(0);
    expect(second.rows).toEqual(first.rows);
  });

  it("終売候補は表示中の同じ店の商品だけで、status は変えない", () => {
    const rows = [row(), row({ item_uuid: "101", name: "A", status: "0" }), row({ item_uuid: "102", name: "B", store: "T" })];
    const result = mergeStore(rows, "S", []);
    expect(result.missing.map((r) => r.item_uuid)).toEqual(["100"]);
    expect(result.rows).toEqual(rows);
  });

  it("ジャンルを推定する", () => {
    expect(guessGenre("Ｌから 4個", "揚げ物")).toBe("からあげ");
    expect(guessGenre("お店で揚げたソーセージドーナツ", "揚げ物")).toBe("デザート");
    expect(guessGenre("ハムチーズマヨ", "中華まん")).toBe("中華まん");
  });
});

describe("HTTP", () => {
  const respond = (body: string, status = 200, type = "text/html") =>
    new Response(body, { status, headers: { "content-type": type } });

  it("robots.txt を解釈する", () => {
    const robots = "\uFEFFUser-Agent:*\nDisallow: /lab/\nAllow: /lab/open/\n\nUser-agent: other\nDisallow: /";
    expect(isAllowed(robots, "/lab/x")).toBe(false);
    expect(isAllowed(robots, "/lab/open/x")).toBe(true);
    expect(isAllowed(robots, "/recommend/")).toBe(true);
    expect(isAllowed("User-agent: *\nDisallow: /*.pdf", "/a/b.pdf")).toBe(false);
    expect(isAllowed("User-agent: *\nDisallow:", "/")).toBe(true);
  });

  it("robots.txt で禁止されたページは取得しない", async () => {
    const fetchImpl = vi.fn(async () => respond("User-agent: *\nDisallow: /"));
    const client = createClient({ fetchImpl, interval: 0 });
    await expect(client.getHtml("https://example.com/a")).rejects.toThrow("robots.txt");
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  it("robots.txt を確認できないときは取得しない", async () => {
    const client = createClient({ fetchImpl: vi.fn(async () => respond("", 503)), interval: 0 });
    await expect(client.getHtml("https://example.com/a")).rejects.toThrow("確認できません");
  });

  it("画像の状態を区別する", async () => {
    const check = (fetchImpl: () => Promise<Response>) =>
      createClient({ fetchImpl, interval: 0 }).checkImage("https://example.com/a.jpg").then((r) => r.state);
    const fail = (code: string) => async () => {
      throw Object.assign(new TypeError("fetch failed"), { cause: { code } });
    };
    expect(await check(async () => respond("x", 200, "image/png"))).toBe("ok");
    expect(await check(async () => respond("x", 200, "text/html"))).toBe("gone");
    expect(await check(async () => respond("", 404))).toBe("gone");
    expect(await check(async () => respond("", 503))).toBe("unknown");
    expect(await check(fail("ENOTFOUND"))).toBe("gone");
    expect(await check(fail("ECONNRESET"))).toBe("unknown");
  });
});

describe("CSV と SQL", () => {
  it("CSV を往復しても変わらない", () => {
    const csv = readFileSync(new URL("../seed/hotsnack.csv", import.meta.url), "utf-8");
    expect(stringifyCsv(parseCsv(csv))).toBe(csv);
    const rows = [row({ description: 'a,"b"\nc' })];
    expect(parseCsv(stringifyCsv(rows))).toEqual(rows);
  });

  it("SQL の値を安全に変換する", () => {
    expect(sqlText("a'b\\r\\nc")).toBe("'a''b c'");
    expect(() => sqlInt("1; DROP TABLE x")).toThrow();
  });

  it("upsert はいいね数と id を保ち、変わった行だけを更新する", () => {
    const db = new DatabaseSync(":memory:");
    db.exec(readFileSync(new URL("../seed/schema.sql", import.meta.url), "utf-8"));
    const rows = [row(), row({ item_uuid: "200", name: "B" })];
    db.exec(buildUpsertSql(rows, "t1"));
    db.exec("UPDATE hotsnacks SET like_count = 7, dislike_count = 3");
    db.exec(buildUpsertSql([{ ...rows[0], price: "251", status: "0" }, rows[1], row({ item_uuid: "300" })], "t2"));
    const result = db
      .prepare("SELECT item_uuid, price, status, like_count, dislike_count, created_at, updated_at FROM hotsnacks ORDER BY id")
      .all().map((r) => Object.values(r));
    expect(result).toEqual([
      ["100", 251, 0, 7, 3, "t1", "t2"],
      ["200", 220, 1, 7, 3, "t1", "t1"],
      ["300", 220, 1, 0, 0, "t2", "t2"],
    ]);
  });
});

describe("レポート", () => {
  it("件数を載せ、商品名の記号や通知を無効にする", () => {
    const result = mergeStore([row()], "S", [product(), product({ code: "1", name: "@user <b>|新" })]);
    const report = buildReport({ date: "2026-01-01", results: [{ store: "S", ...result }], images: [] });
    expect(report).toContain("| S | 2 | 1 | 1 | 1 | 0 |");
    expect(report).toContain("@\u200buser &lt;b&gt;\\|新");
  });
});
