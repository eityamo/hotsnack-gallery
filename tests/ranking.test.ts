import { describe, expect, it } from "vitest";
import { rankOf } from "@/lib/ranking";
import { arrangeRooms, mapPosition } from "@/lib/rooms";

const work = (id: number, genre: string | null, like_count = 0) => ({ id, genre, like_count });

describe("展示室", () => {
  it("部屋の順番は票数で変わらず、作品のない部屋は番号を詰める", () => {
    const rooms = arrangeRooms([work(1, "コロッケ", 9), work(2, "からあげクン"), work(3, "謎"), work(4, null)]);
    expect(rooms.map((r) => [r.number, r.title])).toEqual([[1, "からあげクン"], [2, "コロッケ・カツ"], [3, "その他"], [4, "謎"]]);
  });

  it("部屋の中はいいねの多い順、同数なら id 順", () => {
    const [room] = arrangeRooms([work(4, "ポテト"), work(1, "フライドポテト"), work(3, "ポテト", 2)]);
    expect(room.works.map((w) => w.id)).toEqual([3, 1, 4]);
  });

  it("全作品がどこかの部屋に1度だけ展示される", () => {
    const works = ["カツ", "揚げ物", "新ジャンル", null].map((g, i) => work(i, g));
    expect(arrangeRooms(works).flatMap((r) => r.works)).toHaveLength(works.length);
  });

  it("館内図では、続きの部屋が必ず隣り合う", () => {
    for (let i = 0; i < 12; i++) {
      const a = mapPosition(i);
      const b = mapPosition(i + 1);
      expect(Math.abs(a.row - b.row) + Math.abs(a.column - b.column)).toBe(1);
    }
  });
});

describe("順位", () => {
  it("同数は同じ順位、0票は順位なし", () => {
    const items = [work(1, "A", 5), work(2, "A", 5), work(3, "A", 2), work(4, "A")];
    expect(items.map((i) => rankOf(i, items))).toEqual([1, 1, 3, null]);
  });
});
