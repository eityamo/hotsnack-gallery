// hotsnack.csv から本番 D1 向けの upsert.sql を作る。作るだけで実行はしない。
import { readFileSync, writeFileSync } from "node:fs";
import { parseCsv } from "./lib.mjs";
import { buildUpsertSql } from "./upsert.mjs";

const rows = parseCsv(readFileSync(new URL("hotsnack.csv", import.meta.url), "utf-8"));
writeFileSync(new URL("upsert.sql", import.meta.url), buildUpsertSql(rows, new Date().toISOString()));
console.log(`seed/upsert.sql を作成しました（${rows.length} 件）。本番への反映手順は README を参照してください。`);
