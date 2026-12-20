import type { MetadataRoute } from "next";
import { SITE_URL, workPath } from "@/lib/share";
import { loadRooms } from "@/lib/works";

// 展示中の作品は D1 にしかないので、ビルド時ではなく開かれたときに作る
export const dynamic = "force-dynamic";

/** D1 を読めないときは、作品の欠けた一覧を返さずエラーにする (検索エンジンは後で取り直す)。 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const rooms = await loadRooms();
  return [
    "/",
    "/categories",
    ...rooms.map((room) => `/rooms/${room.number}`),
    ...rooms.flatMap((room) => room.works.map((work) => workPath(work.item_uuid))),
  ].map((path) => ({ url: SITE_URL + path }));
}
