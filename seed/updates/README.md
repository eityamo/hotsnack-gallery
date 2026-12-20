# 本番 D1 に1回だけ流す UPDATE 文

| ファイル | 内容 |
|---|---|
| `2026-12-20-restore-47-works.sql` | 作品札化（2026-12-20）の取り消しで、非表示にした47作品を表示に戻す（25点 → 72点） |

先に `npx wrangler d1 export hotsnack-gallery-db --remote --output <バックアップ先>` でバックアップを取ってから、`npx wrangler d1 execute hotsnack-gallery-db --remote --file=seed/updates/2026-12-20-restore-47-works.sql` で流す。
