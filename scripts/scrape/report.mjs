// 外部サイトの文字列を Markdown の表に入れるため、記号と @ 通知を無効にする
const esc = (s) =>
  String(s).replace(/\\r\\n|\s+/g, " ").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/[\\`*_[\]|~]/g, "\\$&").replace(/@/g, "@\u200b");

const table = (head, rows) =>
  rows.length === 0
    ? "なし"
    : [head, head.map(() => "---"), ...rows].map((r) => `| ${r.join(" | ")} |`).join("\n");

export function buildReport({ date, results, images }) {
  const gone = images.filter((i) => i.state === "gone");
  const unknown = images.filter((i) => i.state === "unknown");
  const all = (key) => results.flatMap((r) => r[key].map((x) => ({ store: r.store, ...x })));
  const missing = results.flatMap((r) => r.missing);
  return `# ホットスナック差分レポート（${date}）

${table(
  ["店舗", "サイトの商品", "既存と一致", "新規", "価格更新", "終売候補"],
  results.map((r) => [esc(r.store), r.scraped, r.matched, r.added.length, r.updated.length, r.missing.length])
)}

画像の確認: ${images.length} 件中、表示できない ${gone.length} 件、判定できない ${unknown.length} 件

## 価格更新

\`--write\` で CSV に反映します。

${table(
  ["店舗", "item\\_uuid", "商品", "変更前", "変更後"],
  all("updated").map((u) => [esc(u.store), esc(u.row.item_uuid), esc(u.row.name), `${u.from}円`, `${u.to}円`])
)}

## 新規

\`status=0\`（非表示）で CSV に追加します（\`--write\` 時）。公開するには、説明文と画像を自分で用意し、ジャンルを見直して \`status\` を \`1\` にしてください。

${table(
  ["店舗", "item\\_uuid", "商品", "価格", "仮ジャンル", "販売地域", "公式"],
  all("added").map(({ store, row, product }) => [
    esc(store), esc(row.item_uuid), esc(row.name), `${row.price}円`, esc(row.genre), esc(product.region || "-"), `[ページ](${product.url})`,
  ])
)}

## 終売候補

サイトの一覧に見つからなかった表示中の商品です。CSV は変更していません。終売を確認できたら \`status\` を \`0\` にしてください。

${table(["店舗", "item\\_uuid", "商品"], missing.map((r) => [esc(r.store), esc(r.item_uuid), esc(r.name)]))}

## 画像を表示できない商品

\`status=0\` に変更します（\`--write\` 時）。

${table(["店舗", "item\\_uuid", "商品", "理由"], gone.map((i) => [esc(i.row.store), esc(i.row.item_uuid), esc(i.row.name), esc(i.reason)]))}

## 画像を判定できなかった商品

一時的な失敗の可能性があるため、変更していません。

${table(["店舗", "item\\_uuid", "商品", "理由"], unknown.map((i) => [esc(i.row.store), esc(i.row.item_uuid), esc(i.row.name), esc(i.reason)]))}
`;
}
