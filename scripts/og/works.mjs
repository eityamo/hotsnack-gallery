import { arrangeRooms } from "../../src/lib/rooms.ts";

const clean = (s) => s.replace(/\\r\\n|\r\n|\n/g, " ").trim();

/**
 * 画像にする作品の一覧。名前と価格は CSV、いいね数は本番の値を使う。
 * 非表示の作品も含める (D1 で先に表示に変わっても、画像が欠けないように)。
 */
export function toCards(rows, live) {
  const likes = new Map(live.map((w) => [w.item_uuid, w.like_count]));
  const known = new Set(rows.map((r) => r.item_uuid));
  const works = [...rows, ...live.filter((w) => !known.has(w.item_uuid))].map((w) => ({
    id: Number(w.id),
    uuid: w.item_uuid,
    name: clean(w.name),
    store: clean(w.store),
    price: Number(w.price),
    genre: w.genre,
    like_count: likes.get(w.item_uuid) ?? 0,
  }));
  return arrangeRooms(works).flatMap((room) =>
    room.works.map(({ uuid, name, store, price, like_count }) => ({
      uuid, name, store, price, likes: like_count, room: room.title, wall: room.wall,
    }))
  );
}
