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
npm run generate-og      # シェア画像 (OGP) を public/img/og/ に作成 (build の前に自動で動く)
npm run scrape           # 公式サイトとの差分レポートを作成 (-- --write で CSV も更新)
```

## ディレクトリ構成

```
src/
├── app/
│   ├── layout.tsx              # ルートレイアウト (ヘッダー + BottomNavigation)
│   ├── page.tsx                # エントランス (画面は EntranceView)
│   ├── not-found.tsx           # 404
│   ├── sitemap.ts / robots.ts  # 検索エンジン向け
│   ├── globals.css             # 配色, 館内の空間, 画面の移動の動き
│   ├── hotsnack/[item_uuid]/   # 作品の前 (画面は WorkView)
│   ├── rooms/[room]/           # 展示室 (ジャンルごとの部屋。画面は RoomView)
│   ├── categories/             # 名品選 (いいねの多い作品。画面は MasterpiecesView)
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
    ├── rooms.ts                # 部屋の順路, 壁の色, 解説文
    ├── share.ts                # シェアの文面, サイトの名前・紹介文・URL
    ├── artwork.ts              # 額の中身 (自前の写真か作品札か)
    ├── metadata.ts             # title, 正規 URL, OGP, 構造化データ
    ├── works.ts                # サーバー側での作品の取得
    └── ranking.ts              # 順位

seed/
├── hotsnack.csv                # マスターデータ (118件)
├── schema.sql                  # D1用DDL
├── seed.sql                    # INSERTデータ
├── lib.mjs                     # CSV / SQL の共通処理
├── generate-seed.mjs           # CSV → seed.sql 変換スクリプト
├── updates/                    # 本番 D1 に1回だけ流す UPDATE 文と手順
├── upsert.mjs                  # upsert SQL の組み立て
└── generate-upsert.mjs         # CSV → upsert.sql 変換スクリプト

scripts/og/                     # シェア画像 (OGP) の生成

scripts/scrape/
├── index.mjs                   # 入口 (取得 → 照合 → レポート / CSV)
├── http.mjs                    # 取得間隔, リトライ, robots.txt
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
- `page.tsx` は検索とシェアの情報を返す Server Component、画面は `src/components/*View.tsx` の Client Component。ページを足すときは `pageMetadata` を使い、`src/app/sitemap.ts` にも加える
- マーケティングの方針と、これからやることは `docs/marketing.md`
- シェアの文面と URL は `src/lib/share.ts`、OGP 画像の絵柄は `scripts/og/design.mjs`。公式サイトの商品画像は使わない
- 額の中身は、`/img/works/` の自前の写真があれば写真、なければ作品札 (`PictureFrame`)。外部の画像 URL は表示しない
- モバイルファースト設計: 375px 幅を基準に、768px 以上で PC 向けの配置にする (本文の最大幅は 1152px)
- デザインは「館内を歩く」体験: 部屋ごとに壁の色が変わり、壁沿いに横へ進み、戸口から次の部屋へ入る。部屋の追加や解説文は `src/lib/rooms.ts`
- 作品はモーダルで出さない。`WalkLink` / `useWalk` で移動し、作品に近づく・下がる動きは View Transitions で付ける
- モーダル (`Modal`) は館内図や規約など、印刷物にあたるものだけに使う
- 作品データは `CollectionProvider` が1か所で持つ。投票は必ず `castVote` を使う (票数と順位が全画面でそろう)
- 赤はいいね・名品の印・主要ボタンに使う
- フォント: ロゴは Lusitana、見出しは Shippori Mincho (`font-mincho`)、本文はゴシック
