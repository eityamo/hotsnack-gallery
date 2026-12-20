import { cache } from "react";
import { eq } from "drizzle-orm";
import { hotsnacks } from "@/db/schema";
import { getD1Db } from "./db";
import { arrangeRooms } from "./rooms";

/** 展示中の作品を部屋に分けて返す (サーバー用)。1回の表示で何度呼んでも、D1 への問い合わせは1回。 */
export const loadRooms = cache(async () => {
  const db = await getD1Db();
  return arrangeRooms(await db.select().from(hotsnacks).where(eq(hotsnacks.status, true)));
});

/** ページ用。メタ情報が作れなくても画面は見られるよう、失敗したら null を返す。 */
export const tryLoadRooms = cache(async () => {
  try {
    return await loadRooms();
  } catch (e) {
    console.error("作品の一覧を取得できません", e);
    return null;
  }
});
