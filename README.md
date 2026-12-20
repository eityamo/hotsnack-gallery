# ホットスナック美術館

コンビニのホットスナックを美術品に見立てて鑑賞・評価するWebアプリ。

## 技術スタック

- Next.js 15 (App Router / TypeScript)
- Tailwind CSS v4
- Cloudflare D1 (SQLite) + Drizzle ORM
- Cloudflare Pages (`@opennextjs/cloudflare`)

## セットアップ

```bash
npm install
npm run db:setup:local   # ローカルD1にスキーマ + シードデータ投入
npm run dev              # http://localhost:3000
```

## コマンド一覧

| コマンド | 説明 |
|----------|------|
| `npm run dev` | 開発サーバー起動 |
| `npm run build` | Next.js ビルド |
| `npm run db:setup:local` | ローカルDB初期化 (スキーマ + シード) |
| `npm run db:migrate:local` | スキーマのみ適用 |
| `npm run db:seed:local` | シードデータのみ投入 |
| `npm run generate-seed` | CSVからseed.sqlを再生成 |
| `npm run generate-upsert` | CSVから本番D1向けの `seed/upsert.sql` を作成 (実行はしない) |
| `npm run generate-og` | シェア画像を `public/img/og/` に作成 (`npm run build` の前に自動で動く) |
| `npm run scrape` | 公式サイトとの差分レポート `scrape-report.md` を作成 |
| `npm run scrape -- --write` | 差分レポートに加えて `seed/hotsnack.csv` も更新 |

## API

| エンドポイント | メソッド | 説明 |
|----------------|----------|------|
| `/api/v1/random` | GET | ランダムなホットスナックのUUIDを返す |
| `/api/v1/hotsnacks` | GET | 表示中の全件取得 (いいね数降順) |
| `/api/v1/hotsnack/:item_uuid` | GET | 1件取得 |
| `/api/v1/hotsnack/:item_uuid/like` | PUT | いいね+1 |
| `/api/v1/hotsnack/:item_uuid/dislike` | PUT | 微妙+1 |

どの API も `status = 1`（表示）の商品だけを扱います。販売終了などで外す商品は、行を削除せず `seed/hotsnack.csv` の `status` 列を `0` にして `npm run generate-seed` を実行します。CSV の変更は本番 D1 には自動で反映されません。

## シェア画像 (OGP)

作品ごとの画像 (1200×630) はビルド時に作り、静的ファイルとして配信します。1枚の描画に数百ミリ秒の CPU を使い、Workers 無料プランの上限 (10ms) を超えるためです。名前と価格は `seed/hotsnack.csv`、いいね数はビルド時点の本番の値で、次のデプロイまで変わりません。絵柄は `scripts/og/design.mjs` にあります。公式サイトの商品画像は使いません。

## 作品の画像

公式サイトの画像は表示しません。作品は、名前・店名・価格を書いた作品札を額に入れて見せます。自分で撮った写真を使うときは、`public/img/works/` に置き、`seed/hotsnack.csv` の `image` 列に `/img/works/ファイル名` と書いて本番 D1 に反映します。それ以外の値（以前の公式サイトの URL など）は、入っていても表示に使いません。

## 商品データの更新

セブン-イレブン・ファミリーマート・ローソンの公式サイトの一覧ページから、商品名・価格・販売地域・公式ページの URL だけを取得し、`seed/hotsnack.csv` と比べます。3社の利用規約は掲載内容の無断での複製・転載を制限しているため、**説明文と画像は取得・転載しません**。robots.txt は実行のたびに確認し、禁止されている場所は取得しません。

| 差分 | CSV への反映 (`--write`) |
|------|------|
| 価格の変更 | 新しい税込価格に更新 |
| 新しい商品 | `status=0` (非表示)、説明文と画像は空で追加 |
| サイトの一覧から消えた商品 | 変更しない。終売候補としてレポートに載せる |

既存の商品とは「店名 + 商品名」で照合します。セブン-イレブンは商品コードを別の商品に使い回すため、コードの一致は商品名も似ているときだけ使います。1社でも取得や解析に失敗したら、何も書かずにエラーで終わります。

### 定期実行

GitHub Actions の `Scrape hotsnacks` が毎週月曜 6:00 (日本時間) に動き、CSV に差分があればブランチ `data/scrape-update` で PR を作成・更新します。Actions の画面から手動でも実行できます。追加のシークレットは不要ですが、リポジトリの Settings > Actions > General で「Allow GitHub Actions to create and approve pull requests」を有効にする必要があります。

PR では次を確認します。

1. 価格の変更が妥当か
2. 新しい商品のうち公開するものに、自分で書いた説明文を入れ、ジャンルを見直して `status` を `1` にしたか
3. 終売を確認できた商品の `status` を `0` にしたか
4. CSV を直したあとに `npm run generate-seed` を実行したか

### 本番 D1 への反映

PR をマージしても本番 D1 は変わりません。マージ後に、人が次の手順で反映します。upsert は内容が変わる行だけを更新し、いいね数には触れず、行の削除もしません。

```bash
git switch main && git pull
npx wrangler login
mkdir -p backup
npx wrangler d1 export hotsnack-gallery-db --remote --output "backup/prod-$(date +%Y%m%d-%H%M).sql"
npm run generate-upsert    # seed/upsert.sql の中身を確認する
npx wrangler d1 execute hotsnack-gallery-db --remote --file=seed/upsert.sql
```
