import type { Metadata } from "next";
import { notFound } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import RoomView from "@/components/RoomView";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/metadata";
import { SITE_NAME } from "@/lib/share";
import { tryLoadRooms } from "@/lib/works";

type Props = { params: Promise<{ room: string }> };

async function findRoom(params: Props["params"]) {
  const { room: number } = await params;
  const rooms = await tryLoadRooms();
  return rooms && (rooms.find((r) => String(r.number) === number) ?? notFound());
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const room = await findRoom(params);
  if (!room) return {};
  return pageMetadata({
    title: `${room.title}の展示室｜${SITE_NAME}`,
    description: `コンビニの${room.title}を${room.works.length}点展示しています。${room.intro}`,
    path: `/rooms/${room.number}`,
  });
}

export default async function Page({ params }: Props) {
  const room = await findRoom(params);
  return (
    <>
      {room && <JsonLd data={breadcrumbJsonLd([{ name: room.title, path: `/rooms/${room.number}` }])} />}
      <RoomView title={room?.title} intro={room?.intro} />
    </>
  );
}
