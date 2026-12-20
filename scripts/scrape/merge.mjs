/** 照合用に表記ゆれ（全角半角・空白・CSV 内の \r\n・波線や中黒）をそろえる。 */
export const normalizeName = (name) =>
  name.replace(/\\r\\n/g, "").normalize("NFKC").toLowerCase().replace(/[\s・~〜～]/g, "");

/** 2文字ずつの重なりで名前の近さを 0〜1 で返す（Dice 係数）。 */
export function similarity(a, b) {
  const grams = (s) => Array.from({ length: Math.max(0, s.length - 1) }, (_, i) => s.slice(i, i + 2));
  const x = grams(normalizeName(a));
  const rest = grams(normalizeName(b));
  const total = x.length + rest.length;
  if (total === 0) return 0;
  let hit = 0;
  for (const g of x) {
    const i = rest.indexOf(g);
    if (i >= 0) { hit++; rest.splice(i, 1); }
  }
  return (2 * hit) / total;
}

const GENRES = [
  [/からあげクン/, "からあげクン"],
  [/フランク|アメリカンドッグ|ソーセージ(?!ドーナツ)/, "フランク"],
  [/焼き?鳥|焼きとり|つくね/, "焼き鳥"],
  [/コロッケ|グーコロ|ファミコロ/, "コロッケ"],
  [/カツ|かつ|メンチ/, "カツ"],
  [/ポテト|じゃが|いももち/, "ポテト"],
  [/ドーナツ|饅頭|アンダギー|ショコラ|シナモン/, "デザート"],
  [/からあげ|から揚げ|からアゲ|鶏から|ファミから|Lから|ザンギ/, "からあげ"],
  [/チキン|チキ|まんまる鶏|揚げ鶏/, "フライドチキン"],
];

/** 新規商品の仮のジャンル。公開前に人が見直す。 */
export function guessGenre(name, category) {
  if (category === "中華まん") return "中華まん";
  const n = name.normalize("NFKC");
  return GENRES.find(([re]) => re.test(n))?.[1] ?? "揚げ物";
}

/** 地域違いで複数ある同名商品を1つにまとめる。 */
export function dedupe(products) {
  const byName = new Map();
  for (const p of products) {
    const key = normalizeName(p.name);
    const first = byName.get(key);
    if (first) first.variants.push(p);
    else byName.set(key, { ...p, variants: [] });
  }
  return [...byName.values()];
}

const baseCode = (uuid) => uuid.replace(/_\d+$/, "");
const CODE_MATCH_SIMILARITY = 0.6;

/**
 * 1社分の取得結果を既存の行と突き合わせる。rows は変更しない。
 *
 * 照合は「店名 + 商品名」を優先する。セブン-イレブンは商品コードを別の商品に
 * 使い回すため、コードの一致は名前も似ているときだけ同じ商品とみなす。
 */
export function mergeStore(rows, store, scraped) {
  const next = rows.map((r) => ({ ...r }));
  const unmatched = new Set(next.filter((r) => r.store === store));
  const products = dedupe(scraped);
  const pairs = new Map();
  const match = (product, test) => {
    if (pairs.has(product)) return;
    const row = [...unmatched].find(test);
    if (row) { pairs.set(product, row); unmatched.delete(row); }
  };
  for (const p of products) match(p, (r) => normalizeName(r.name) === normalizeName(p.name));
  for (const p of products) {
    const codes = [p, ...p.variants].map((v) => v.code);
    match(p, (r) => codes.includes(baseCode(r.item_uuid)) && similarity(r.name, p.name) >= CODE_MATCH_SIMILARITY);
  }

  const updated = [];
  const added = [];
  const uuids = new Set(next.map((r) => r.item_uuid));
  let id = Math.max(0, ...next.map((r) => Number(r.id)));
  for (const p of products) {
    const row = pairs.get(p);
    if (row) {
      if (row.price !== String(p.price)) {
        updated.push({ row, from: row.price, to: String(p.price), product: p });
        row.price = String(p.price);
      }
      continue;
    }
    // 使い回されたコードは、以前の商品の item_uuid と重ならないよう連番を付ける
    let uuid = p.code;
    for (let n = 2; uuids.has(uuid); n++) uuid = `${p.code}-${n}`;
    uuids.add(uuid);
    // 説明文と画像は転載しない。人が説明文を書いて status を 1 にするまで表示されない
    const created = {
      id: String(++id), item_uuid: uuid, name: p.name, price: String(p.price), description: "", image: "",
      ingredient: "", genre: guessGenre(p.name, p.category), store, country: "日本", status: "0",
    };
    next.push(created);
    added.push({ row: created, product: p });
  }
  return {
    rows: next, updated, added, matched: pairs.size, scraped: products.length,
    missing: [...unmatched].filter((r) => r.status === "1"),
  };
}
