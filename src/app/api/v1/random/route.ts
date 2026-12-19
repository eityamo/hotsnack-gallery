import { NextResponse } from "next/server";
import { getD1Db } from "@/lib/db";
import { hotsnacks } from "@/db/schema";
import { eq, sql } from "drizzle-orm";

export async function GET() {
  const db = await getD1Db();
  const result = await db
    .select({ item_uuid: hotsnacks.item_uuid })
    .from(hotsnacks)
    .where(eq(hotsnacks.status, true))
    .orderBy(sql`RANDOM()`)
    .limit(1);

  if (result.length === 0) {
    return NextResponse.json(null, { status: 404 });
  }

  return NextResponse.json(result[0].item_uuid);
}
