// 外部サイトの文字列を Markdown の表に入れるため、記号と @ 通知を無効にする
const esc = (s) =>
  String(s).replace(/\\r\\n|\s+/g, " ").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/[\\`*_[\]|~]/g, "\\$&").replace(/@/g, "@\u200b");

const table = (head, rows) =>
  rows.length === 0
    ? "なし"
    : [head, head.map(() => "---"), ...rows].map((r) => `| ${r.join(" | ")} |`).join("\n");

export function buildReport({ date, results }) {
  const all = (key) => results.flatMap((r) => r[key].map((x) => ({ store: r.store, ...x })));
  const missing = results.flatMap((r) => r.missing);
  return `# ホットスナック差分レポート（${date}）

${table(
  ["店舗", "サイトの商品", "既存と一致", "新規", "価格更新", "終売候補"],
  results.map((r) => [esc(r.store), r.scraped, r.matched, r.added.length, r.updated.length, r.missing.length])
)}

## 価格更新

\`--write\` で CSV に反映します。

${table(
  ["店舗", "item\\_uuid", "商品", "変更前", "変更後"],
  all("updated").map((u) => [esc(u.store), esc(u.row.item_uuid), esc(u.row.name), `${u.from}円`, `${u.to}円`])
)}

## 新規

\`status=0\`（非表示）で CSV に追加します（\`--write\` 時）。公開するには、説明文を自分で書き、ジャンルを見直して \`status\` を \`1\` にしてください。

${table(
  ["店舗", "item\\_uuid", "商品", "価格", "仮ジャンル", "販売地域", "公式"],
  all("added").map(({ store, row, product }) => [
    esc(store), esc(row.item_uuid), esc(row.name), `${row.price}円`, esc(row.genre), esc(product.region || "-"), `[ページ](${product.url})`,
  ])
)}

## 終売候補

サイトの一覧に見つからなかった表示中の商品です。CSV は変更していません。終売を確認できたら \`status\` を \`0\` にしてください。

${table(["店舗", "item\\_uuid", "商品"], missing.map((r) => [esc(r.store), esc(r.item_uuid), esc(r.name)]))}
`;
}
