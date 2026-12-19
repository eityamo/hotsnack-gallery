import { readFileSync, writeFileSync } from "node:fs";
import { parseCsv, sqlInt, sqlText } from "./lib.mjs";

const now = "2024-01-01T00:00:00.000Z";
const rows = parseCsv(readFileSync(new URL("hotsnack.csv", import.meta.url), "utf-8"));

const statements = rows.map(
  (r) =>
    `INSERT INTO hotsnacks (id, item_uuid, name, price, description, image, ingredient, like_count, dislike_count, genre, store, country, status, created_at, updated_at) VALUES (${sqlInt(r.id)}, ${sqlText(r.item_uuid)}, ${sqlText(r.name)}, ${sqlInt(r.price)}, ${sqlText(r.description)}, ${sqlText(r.image)}, ${sqlText(r.ingredient)}, 0, 0, ${sqlText(r.genre)}, ${sqlText(r.store)}, ${sqlText(r.country)}, ${sqlInt(r.status)}, '${now}', '${now}');`
);

writeFileSync(new URL("seed.sql", import.meta.url), statements.join("\n") + "\n");
console.log(`Generated ${statements.length} INSERT statements`);
