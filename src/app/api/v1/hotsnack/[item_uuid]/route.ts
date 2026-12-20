import { NextResponse } from "next/server";
import { getD1Db } from "@/lib/db";
import { hotsnacks } from "@/db/schema";
import { and, eq } from "drizzle-orm";


export async function GET(
  _request: Request,
  { params }: { params: Promise<{ item_uuid: string }> }
) {
  const { item_uuid } = await params;
  const db = await getD1Db();
  const result = await db
    .select()
    .from(hotsnacks)
    .where(and(eq(hotsnacks.item_uuid, item_uuid), eq(hotsnacks.status, true)))
    .limit(1);

  if (result.length === 0) {
    return NextResponse.json(null, { status: 404 });
  }

  return NextResponse.json(result[0]);
}
