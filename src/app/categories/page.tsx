"use client";

import { useEffect, useMemo, useState } from "react";
import HotsnackDetailModal from "@/components/HotsnackDetailModal";
import Icon from "@/components/Icon";
import PictureFrame from "@/components/PictureFrame";
import type { Hotsnack } from "@/db/schema";
import { fetchHotsnacks } from "@/lib/client-api";
import { groupByGenre, rankOf } from "@/lib/ranking";

export default function CategoriesPage() {
  const [hotsnacks, setHotsnacks] = useState<Hotsnack[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [selectedUuid, setSelectedUuid] = useState<string | null>(null);

  useEffect(() => {
    fetchHotsnacks()
      .then(setHotsnacks)
      .catch(() => setFailed(true));
  }, []);

  const groups = useMemo(() => groupByGenre(hotsnacks ?? []), [hotsnacks]);
  const selected = hotsnacks?.find((h) => h.item_uuid === selectedUuid);

  // 一覧の元データを更新するので、票数も順位もその場で変わる
  const applyChange = (changed: Hotsnack) =>
    setHotsnacks((list) => list?.map((h) => (h.item_uuid === changed.item_uuid ? changed : h)) ?? null);

  return (
    <>
      <h1 className="font-mincho text-3xl font-semibold md:text-4xl">ランキング</h1>
      <p className="mt-2 text-[0.9375rem] text-muted">ジャンルごとに、いいねの多い順で展示しています。</p>

      {failed && <p className="py-20 text-center">作品を読み込めませんでした。ページを再読み込みしてください。</p>}
      {!failed && !hotsnacks && <p className="py-20 text-center text-muted">展示を準備しています…</p>}

      {groups.length > 0 && (
        <nav
          aria-label="ジャンル"
          className="sticky top-14 z-30 -mx-5 mt-6 flex gap-2 overflow-x-auto border-b border-line bg-wall px-5 py-2 md:static md:mx-0 md:flex-wrap md:px-0 md:pb-5"
        >
          {groups.map(({ genre }, i) => (
            <a
              key={genre}
              href={`#genre-${i}`}
              className="inline-flex min-h-11 shrink-0 items-center rounded border border-line bg-paper px-3 text-sm hover:border-accent hover:text-accent"
            >
              {genre}
            </a>
          ))}
        </nav>
      )}

      {groups.map(({ genre, items }, i) => (
        <section key={genre} id={`genre-${i}`} className="pt-10 md:pt-14">
          <h2 className="font-mincho text-xl font-semibold md:text-2xl">
            {genre}展<span className="ml-3 font-gothic text-sm font-normal text-muted">{items.length}点</span>
          </h2>
          <ul className="mt-5 grid grid-cols-2 gap-x-5 gap-y-9 sm:grid-cols-3 lg:grid-cols-5 lg:gap-x-7">
            {items.map((h) => {
              const rank = rankOf(h, items);
              return (
                <li key={h.item_uuid}>
                  <button onClick={() => setSelectedUuid(h.item_uuid)} className="group block w-full text-left">
                    <PictureFrame src={h.image} alt="" small />
                    <span className="mt-4 block text-sm font-semibold leading-snug group-hover:text-accent">{h.name}</span>
                    <span className="mt-0.5 block text-xs text-muted">{h.store}</span>
                    <span className="mt-1.5 flex items-center gap-3 text-sm">
                      <span className="inline-flex items-center gap-1 tabular-nums" aria-label={`いいね ${h.like_count}`} data-testid={`likes-${h.item_uuid}`}>
                        <Icon name="like" className="h-4 w-4 text-accent" />
                        {h.like_count.toLocaleString()}
                      </span>
                      {rank && <span className="font-semibold text-accent">{rank}位</span>}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      {selected && (
        <HotsnackDetailModal hotsnack={selected} onChange={applyChange} onClose={() => setSelectedUuid(null)} />
      )}
    </>
  );
}
