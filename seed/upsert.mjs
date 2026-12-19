import { sqlInt, sqlText } from "./lib.mjs";

const SYNCED = ["name", "price", "description", "image", "ingredient", "genre", "store", "country", "status"];

/**
 * 本番 D1 向けの upsert SQL。item_uuid で突き合わせ、内容が変わる行だけを更新する。
 * 既存行の id / like_count / dislike_count / created_at には触れない。DELETE もしない。
 */
export function buildUpsertSql(rows, now) {
  const set = SYNCED.map((c) => `${c} = excluded.${c}`).join(", ");
  const changed = SYNCED.map((c) => `hotsnacks.${c} IS NOT excluded.${c}`).join(" OR ");
  return rows.map((r) => {
    const values = SYNCED.map((c) => (c === "price" || c === "status" ? sqlInt(r[c]) : sqlText(r[c])));
    return `INSERT INTO hotsnacks (item_uuid, ${SYNCED.join(", ")}, created_at, updated_at) VALUES (${sqlText(r.item_uuid)}, ${values.join(", ")}, ${sqlText(now)}, ${sqlText(now)}) ON CONFLICT(item_uuid) DO UPDATE SET ${set}, updated_at = excluded.updated_at WHERE ${changed};`;
  }).join("\n") + "\n";
}
