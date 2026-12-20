import { NextResponse } from "next/server";
import { getD1Db } from "@/lib/db";
import { hotsnacks } from "@/db/schema";
import { and, eq, sql } from "drizzle-orm";


export async function PUT(
  _request: Request,
  { params }: { params: Promise<{ item_uuid: string }> }
) {
  const { item_uuid } = await params;
  const db = await getD1Db();

  // 同時に投票されても正しい数になるよう、加算と取得を1つの文で行う
  const updated = await db
    .update(hotsnacks)
    .set({ dislike_count: sql`${hotsnacks.dislike_count} + 1` })
    .where(and(eq(hotsnacks.item_uuid, item_uuid), eq(hotsnacks.status, true)))
    .returning();

  if (updated.length === 0) {
    return NextResponse.json(null, { status: 404 });
  }

  return NextResponse.json(updated[0]);
}
