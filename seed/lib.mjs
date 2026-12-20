// CSV と SQL の共通処理。generate-seed / generate-upsert / scrape から使う。
export const COLUMNS = [
  "id", "item_uuid", "name", "price", "description", "image",
  "ingredient", "genre", "store", "country", "status",
];

export function parseCsv(text) {
  const records = [];
  let record = [];
  let field = "";
  let quoted = false;
  const src = text.replace(/\r\n/g, "\n");
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (quoted) {
      if (c !== '"') field += c;
      else if (src[i + 1] === '"') { field += '"'; i++; }
      else quoted = false;
    } else if (c === '"' && field === "") quoted = true;
    else if (c === ",") { record.push(field); field = ""; }
    else if (c === "\n") { record.push(field); records.push(record); record = []; field = ""; }
    else field += c;
  }
  if (quoted) throw new Error("CSV の引用符が閉じていません");
  if (field !== "" || record.length > 0) { record.push(field); records.push(record); }

  const [header, ...body] = records;
  if (header?.join() !== COLUMNS.join()) throw new Error(`CSV の列が想定と違います: ${header}`);
  return body.map((values, i) => {
    if (values.length !== COLUMNS.length) throw new Error(`CSV ${i + 2} 行目の列数が違います: ${values.length}`);
    return Object.fromEntries(COLUMNS.map((c, j) => [c, values[j]]));
  });
}

export function stringifyCsv(rows) {
  const cell = (v) => (/[",\n\r]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
  return [COLUMNS, ...rows.map((r) => COLUMNS.map((c) => cell(String(r[c]))))]
    .map((r) => r.join(",")).join("\n") + "\n";
}

/** 文字列を SQL リテラルにする。CSV 内の文字どおりの \r\n と改行は空白に置き換える。 */
export const sqlText = (s) => `'${s.replace(/\\r\\n|\r\n|\n/g, " ").replace(/\r/g, "").replace(/'/g, "''")}'`;

/** 数値以外が SQL に混ざらないよう、整数だけを通す。 */
export function sqlInt(v) {
  if (!/^\d+$/.test(String(v))) throw new Error(`整数ではありません: ${v}`);
  return String(Number(v));
}
