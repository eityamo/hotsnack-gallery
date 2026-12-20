import type { Metadata } from "next";
import { and, eq } from "drizzle-orm";
import WorkView from "@/components/WorkView";
import { hotsnacks } from "@/db/schema";
import { getD1Db } from "@/lib/db";
import { workImagePath, workPath } from "@/lib/share";

async function findWork(uuid: string) {
  try {
    const db = await getD1Db();
    const [work] = await db
      .select()
      .from(hotsnacks)
      .where(and(eq(hotsnacks.item_uuid, uuid), eq(hotsnacks.status, true)))
      .limit(1);
    return work;
  } catch (e) {
    // メタ情報が作れなくても、作品は見られるようにする
    console.error("作品のメタ情報を取得できません", e);
  }
}

export async function generateMetadata({ params }: { params: Promise<{ item_uuid: string }> }): Promise<Metadata> {
  const uuid = decodeURIComponent((await params).item_uuid);
  const work = await findWork(uuid);
  if (!work) return {};

  const title = `${work.name}（${work.store}）｜ホットスナック美術館`;
  const description = `${work.store}の「${work.name}」${work.price.toLocaleString("ja-JP")}円（税込）を、美術品として鑑賞できます。気に入ったら、いいねで評価してください。`;
  const url = workPath(uuid);
  const image = { url: workImagePath(uuid), width: 1200, height: 630, alt: `${work.name}の作品札` };
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { type: "article", siteName: "ホットスナック美術館", locale: "ja_JP", title, description, url, images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export default function Page() {
  return <WorkView />;
}
