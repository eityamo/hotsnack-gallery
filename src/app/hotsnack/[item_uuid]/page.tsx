import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { preload } from "react-dom";
import JsonLd from "@/components/JsonLd";
import WorkView from "@/components/WorkView";
import { ownImage } from "@/lib/artwork";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/metadata";
import { SITE_NAME, workImagePath, workPath } from "@/lib/share";
import { tryLoadRooms } from "@/lib/works";

type Props = { params: Promise<{ item_uuid: string }> };

async function findWork(params: Props["params"]) {
  const uuid = decodeURIComponent((await params).item_uuid);
  const rooms = await tryLoadRooms();
  if (!rooms) return null;
  for (const room of rooms) {
    const work = room.works.find((w) => w.item_uuid === uuid);
    if (work) return { room, work, priceLabel: `${work.price.toLocaleString("ja-JP")}円（税込）` };
  }
  notFound();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await findWork(params);
  if (!found) return {};
  const { work, priceLabel } = found;
  return pageMetadata({
    type: "article",
    title: `${work.name}（${work.store}）｜${SITE_NAME}`,
    description: `${work.store}の「${work.name}」${priceLabel}を、美術品として鑑賞できます。気に入ったら、いいねで評価してください。`,
    path: workPath(work.item_uuid),
    image: { url: workImagePath(work.item_uuid), width: 1200, height: 630, alt: `${work.name}の作品札` },
  });
}

export default async function Page({ params }: Props) {
  const found = await findWork(params);
  if (!found) return <WorkView />;
  const { room, work, priceLabel } = found;
  // 写真のある作品は、作品の一覧を待たずに写真を読み込み始める
  const photo = ownImage(work.image);
  if (photo) preload(photo, { as: "image", fetchPriority: "high" });
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: room.title, path: `/rooms/${room.number}` },
          { name: work.name, path: workPath(work.item_uuid) },
        ])}
      />
      <WorkView title={work.name} text={`${work.store}\u3000${priceLabel}`} />
    </>
  );
}
