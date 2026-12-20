// OGP 画像を public/img/og/ に作る。ビルドの前に自動で動く (package.json の prebuild)。
// 描画は1枚で数百ミリ秒の CPU を使い、Workers 無料プランの上限 (10ms) を超えるため、先に作っておく。
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { ImageResponse } from "next/og.js";
import { parseCsv } from "../../seed/lib.mjs";
import { SIZE, siteCard, workCard } from "./design.mjs";
import { toCards } from "./works.mjs";

const SITE = "https://hotsnack-gallery.pages.dev";
const out = new URL("../../public/img/og/", import.meta.url);
const data = readFileSync(new URL("font/ShipporiMincho-SemiBold-jis.woff", import.meta.url));
const fonts = [{ name: "Shippori Mincho", data, weight: 400, style: "normal" }];

async function fetchLive() {
  try {
    const res = await fetch(`${SITE}/api/v1/hotsnacks`, { signal: AbortSignal.timeout(10_000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (e) {
    // 本番につながらなくてもビルドは止めない
    console.warn(`いいね数を取得できないため「受付中」と書きます: ${e.message}`);
    return [];
  }
}

async function save(file, card) {
  const image = new ImageResponse(card, { ...SIZE, fonts });
  writeFileSync(new URL(file, out), Buffer.from(await image.arrayBuffer()));
}

const rows = parseCsv(readFileSync(new URL("../../seed/hotsnack.csv", import.meta.url), "utf-8"));
const cards = toCards(rows, await fetchLive());

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
await save("site.png", siteCard());
for (const card of cards) await save(`${encodeURIComponent(card.uuid)}.png`, workCard(card));
console.log(`OGP 画像を ${cards.length + 1} 枚作りました`);
