---
name: scrape-update
description: コンビニ公式サイトとの差分を取り、ホットスナック美術館の商品データ（seed/hotsnack.csv）を更新する。「商品データを更新して」「スクレイピングして」「価格を最新にして」「スクレイピングの PR を見て」「本番 D1 に反映して」と頼まれたときに使う。
---

# 商品データの更新

## 守ること

- 取得するのは商品名・価格・販売地域・公式 URL だけ。説明文と画像は各社の規約に配慮し、取得・転載しない
- `robots.txt` の確認、取得間隔、`MIN_PRODUCTS` の下限を外さない
- 行を削除しない。外す商品は `status` を `0` にする
- 本番 D1 への書き込みは、ユーザーの承認を得てから行う

## 差分を取る

1. `npm run scrape` で `scrape-report.md` を作り、件数と一覧を確認する
2. 問題がなければ `npm run scrape -- --write` で CSV を更新する
3. 新規商品のうち公開するものは、自分で用意した説明文と画像を入れ、ジャンルを見直して `status` を `1` にする
4. 終売候補は、終売を確認できたものだけ `status` を `0` にする
5. `npm run generate-seed`、`npm run lint`、`npm test` を実行し、PR を作る

週1回の GitHub Actions（`Scrape hotsnacks`）が作る PR も、3 から同じように確認する。

## 取得に失敗したとき

「商品が N 件しかありません」「読み取れない商品があります」は、ページ構造の変更が原因のことが多い。`scripts/scrape/stores/` の該当するパーサーと `tests/scrape.test.ts` の HTML 断片を直す。`robots.txt で禁止されています` と出たら、回避せずにユーザーへ知らせる。

## 本番 D1 に反映する

README の「本番 D1 への反映」の手順に従う。必ず先にバックアップを取り、`seed/upsert.sql` の中身を確認してから実行する。
