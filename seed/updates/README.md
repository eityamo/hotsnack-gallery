# 本番 D1 に1回だけ流す UPDATE 文

新しいサイトを公開したあと、人が次の順に流す。

| ファイル | 内容 |
|---|---|
| `2026-12-20-hide-47-works.sql` | 公式の一覧にない47作品を非表示にする（72点 → 25点） |

```bash
npx wrangler login

# 1. バックアップを取る
mkdir -p backup
npx wrangler d1 export hotsnack-gallery-db --remote --output "backup/prod-$(date +%Y%m%d-%H%M).sql"

# 2. 流す
npx wrangler d1 execute hotsnack-gallery-db --remote --file=seed/updates/2026-12-20-hide-47-works.sql

# 3. 確かめる (表示 25、非表示は以前より 47 増える)
npx wrangler d1 execute hotsnack-gallery-db --remote --command "SELECT status, COUNT(*) AS works, SUM(like_count) AS likes FROM hotsnacks GROUP BY status"
```

戻すときは、SQL の `SET status = 0` を `1` に、`WHERE status = 1` を `0` に変えて流す。`seed/hotsnack.csv` の `status` も同じように戻す。
