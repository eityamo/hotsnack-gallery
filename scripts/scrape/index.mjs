// 使い方: node scripts/scrape/index.mjs [--write]
// 既定では scrape-report.md だけを作る。--write で seed/hotsnack.csv も更新する。
import { readFileSync, writeFileSync } from "node:fs";
import { parseCsv, stringifyCsv } from "../../seed/lib.mjs";
import { createClient } from "./http.mjs";
import { mergeStore } from "./merge.mjs";
import { buildReport } from "./report.mjs";
import * as sevenEleven from "./stores/seven-eleven.mjs";
import * as familyMart from "./stores/family-mart.mjs";
import * as lawson from "./stores/lawson.mjs";

const STORES = [sevenEleven, familyMart, lawson];
// ページ構造が変わって読めなくなったとき、終売と誤認しないための下限
const MIN_PRODUCTS = 10;

const csvUrl = new URL("../../seed/hotsnack.csv", import.meta.url);
const reportUrl = new URL("../../scrape-report.md", import.meta.url);

async function scrapeStore(client, { store, pages, parseProducts }) {
  const products = [];
  for (const { url, category } of pages) products.push(...parseProducts(await client.getHtml(url), category));
  const invalid = products.filter((p) => !p.code || !p.name || !(p.price > 0));
  if (invalid.length > 0) throw new Error(`${store}: 読み取れない商品があります: ${JSON.stringify(invalid[0])}`);
  if (products.length < MIN_PRODUCTS) throw new Error(`${store}: 商品が ${products.length} 件しかありません。ページ構造の変更を確認してください`);
  console.log(`${store}: ${products.length} 件`);
  return { store, products };
}

const client = createClient();
let rows = parseCsv(readFileSync(csvUrl, "utf-8"));

// ホストが別なので並行で取得する（同じホストへの間隔は client が空ける）。
// 1社でも失敗したら、何も書かずに終了する
const [scraped, images] = await Promise.all([
  Promise.all(STORES.map((s) => scrapeStore(client, s))),
  Promise.all(
    rows.filter((r) => r.status === "1" && /^https?:/.test(r.image)).map(async (row) => ({ row, ...(await client.checkImage(row.image)) }))
  ),
]);

const results = scraped.map(({ store, products }) => {
  const result = mergeStore(rows, store, products);
  rows = result.rows;
  return { store, ...result };
});

const gone = new Set(images.filter((i) => i.state === "gone").map((i) => i.row.item_uuid));
for (const row of rows) if (gone.has(row.item_uuid)) row.status = "0";

const date = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Tokyo" });
writeFileSync(reportUrl, buildReport({ date, results, images }));
console.log("scrape-report.md を作成しました");
if (process.argv.includes("--write")) {
  writeFileSync(csvUrl, stringifyCsv(rows));
  console.log("seed/hotsnack.csv を更新しました");
}
