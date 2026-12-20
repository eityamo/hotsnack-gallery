interface Votes {
  genre: string | null;
  like_count: number;
}

/** ジャンルごとに、いいね数の多い順で並べる。同数なら元の順番を保つ。 */
export function groupByGenre<T extends Votes>(items: T[]): { genre: string; items: T[] }[] {
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const genre = item.genre || "その他";
    groups.set(genre, [...(groups.get(genre) ?? []), item]);
  }
  return [...groups].map(([genre, list]) => ({
    genre,
    items: list.sort((a, b) => b.like_count - a.like_count),
  }));
}

/** 順位。同数は同じ順位とし、いいねが0の作品には付けない。 */
export function rankOf(item: Votes, items: Votes[]): number | null {
  if (item.like_count === 0) return null;
  return items.filter((other) => other.like_count > item.like_count).length + 1;
}
