/** 順位。同数は同じ順位とし、いいねが0の作品には付けない。 */
export function rankOf(item: { like_count: number }, items: { like_count: number }[]): number | null {
  if (item.like_count === 0) return null;
  return items.filter((other) => other.like_count > item.like_count).length + 1;
}
