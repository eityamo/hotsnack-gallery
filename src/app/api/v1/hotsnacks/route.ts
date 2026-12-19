import { NextResponse } from "next/server";
import { getD1Db } from "@/lib/db";
import { hotsnacks } from "@/db/schema";
import { desc, eq } from "drizzle-orm";


export async function GET() {
  const db = await getD1Db();
  const result = await db
    .select()
    .from(hotsnacks)
    .where(eq(hotsnacks.status, true))
    .orderBy(desc(hotsnacks.like_count));

  return NextResponse.json(result);
}
