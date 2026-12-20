# CLAUDE.md

## プロジェクト概要

ホットスナック美術館 — コンビニのホットスナックを美術品に見立てて鑑賞・評価するWebアプリ。

## 技術スタック

- **フレームワーク**: Next.js 15 (App Router, `src/` ディレクトリ)
- **言語**: TypeScript
- **CSS**: Tailwind CSS v4 (`@tailwindcss/postcss`)
- **DB**: Cloudflare D1 (SQLite)
- **ORM**: Drizzle ORM
- **デプロイ**: Cloudflare Pages (`@opennextjs/cloudflare`)

## コマンド

```bash
npm run dev              # ローカル開発サーバー起動
npm run build            # Next.js ビルド
npm run db:setup:local   # ローカルD1にスキーマ作成 + シードデータ投入
npm run db:migrate:local # スキーマのみ適用
npm run db:seed:local    # シードデータのみ投入
npm run generate-seed    # CSVからseed.sqlを再生成
npm run generate-upsert  # CSVから本番D1向けの seed/upsert.sql を作成 (実行はしない)
npm run scrape           # 公式サイトとの差分レポートを作成 (-- --write で CSV も更新)
```

## ディレクトリ構成

```
src/
├── app/
│   ├── layout.tsx              # ルートレイアウト (ヘッダー + BottomNavigation)
│   ├── page.tsx                # トップページ (Client Component)
│   ├── globals.css             # 配色, 額縁, ボタン, モーダル, 入口の演出
│   ├── hotsnack/[item_uuid]/   # 商品詳細ページ (Client Component)
│   ├── categories/             # ランキングページ (Client Component)
│   └── api/v1/                 # API Routes
│       ├── random/             # GET: ランダムなitem_uuid返却
│       ├── hotsnacks/          # GET: 表示中の全件取得 (like_count DESC)
│       └── hotsnack/[item_uuid]/
│           ├── route.ts        # GET: 1件取得
│           ├── like/route.ts   # PUT: いいね+1
│           └── dislike/route.ts # PUT: 微妙+1
├── components/                 # UIコンポーネント
├── db/
│   ├── schema.ts               # Drizzle ORMスキーマ定義
│   └── index.ts                # DB接続ヘルパー
└── lib/
    ├── db.ts                   # D1接続 (getCloudflareContext経由)
    ├── client-api.ts           # 画面から API を呼ぶ関数
    └── ranking.ts              # ジャンル分けと順位

seed/
├── hotsnack.csv                # マスターデータ (118件)
├── schema.sql                  # D1用DDL
├── seed.sql                    # INSERTデータ
├── lib.mjs                     # CSV / SQL の共通処理
├── generate-seed.mjs           # CSV → seed.sql 変換スクリプト
├── upsert.mjs                  # upsert SQL の組み立て
└── generate-upsert.mjs         # CSV → upsert.sql 変換スクリプト

scripts/scrape/
├── index.mjs                   # 入口 (取得 → 照合 → レポート / CSV)
├── http.mjs                    # 取得間隔, リトライ, robots.txt, 画像の確認
├── merge.mjs                   # 既存データとの照合
├── report.mjs                  # Markdown レポート
└── stores/                     # 店舗ごとのパーサー
```

## DB スキーマ

メインテーブルは `hotsnacks` (14カラム):
- `item_uuid`: 一意識別子 (URLで使用)
- `price`: 価格 (円)
- `like_count` / `dislike_count`: 評価カウント
- `genre`: ジャンル (フランク, チキン, コロッケ等)
- `store`: 店舗 (セブンイレブン, ファミリーマート等)
- `status`: 1 = 表示, 0 = 非表示。API は 1 だけを返す。商品を外すときは行を削除せず 0 にする (いいね数を残すため)

## 商品データの更新

手順は README の「商品データの更新」と `.agents/skills/scrape-update/SKILL.md` を参照。

- 各社の規約に配慮し、取得するのは商品名・価格・販売地域・URL だけ。説明文と画像は取得・転載しない
- セブン-イレブンは商品コードを別の商品に使い回すので、コードだけで照合しない
- 本番 D1 への反映は人が行う。スクリプトや Actions から書き込まない

## 開発時の注意

- ローカルD1は `initOpenNextCloudflareForDev()` で自動バインドされる (`next.config.ts`)
- API Routes で D1 にアクセスする際は `const db = await getD1Db()` を使用
- ページは全て Client Component (`"use client"`)
- モバイルファースト設計: 375px 幅を基準に、768px 以上で PC 向けの配置にする (本文の最大幅は 1152px)
- デザインは「明るい美術館」: 白い壁 `#f6f5ee`、細い額縁、白いキャプション。赤はいいねと主要ボタンだけに使う。色は `globals.css` の `@theme` に定義
- フォント: ロゴは Lusitana (Google Fonts)、見出しは明朝 (`font-mincho`)、本文はゴシック
- 作品の表示は `HotsnackDetail` に集約 (詳細ページとモーダルで共用)。投票後は API が返す保存後の作品で画面を更新する
