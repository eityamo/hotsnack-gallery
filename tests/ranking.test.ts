import { describe, expect, it } from "vitest";
import { groupByGenre, rankOf } from "@/lib/ranking";

const item = (id: number, genre: string | null, like_count: number) => ({ id, genre, like_count });

describe("ランキング", () => {
  it("ジャンルごとにいいね数の多い順で並べ、同数は元の順番を保つ", () => {
    const groups = groupByGenre([item(1, "A", 0), item(2, "A", 3), item(3, null, 1), item(4, "A", 0)]);
    expect(groups.map((g) => [g.genre, g.items.map((i) => i.id)])).toEqual([["A", [2, 1, 4]], ["その他", [3]]]);
  });

  it("同数は同じ順位、0票は順位なし", () => {
    const items = [item(1, "A", 5), item(2, "A", 5), item(3, "A", 2), item(4, "A", 0)];
    expect(items.map((i) => rankOf(i, items))).toEqual([1, 1, 3, null]);
  });
});
