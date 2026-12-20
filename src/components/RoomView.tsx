"use client";

import { useParams } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";
import { useCollection } from "@/components/Collection";
import Doorway from "@/components/Doorway";
import Icon from "@/components/Icon";
import Notice from "@/components/Notice";
import PictureFrame from "@/components/PictureFrame";
import { WalkLink } from "@/components/Walk";
import { rankOf } from "@/lib/ranking";

// 作品から戻ったとき、同じ場所に立てるよう覚えておく
const positions = new Map<number, number>();
let lastViewed = "";

export default function RoomView({ title, intro }: { title?: string; intro?: string }) {
  const { room: param } = useParams<{ room: string }>();
  const { status, rooms, liked } = useCollection();
  const wallRef = useRef<HTMLDivElement>(null);
  const room = rooms.find((r) => String(r.number) === param);
  const number = room?.number;

  useLayoutEffect(() => {
    const wall = wallRef.current;
    if (wall && number) wall.scrollLeft = positions.get(number) ?? 0;
  }, [number]);

  // 縦のホイール操作でも壁沿いに進めるようにする
  useEffect(() => {
    const wall = wallRef.current;
    if (!wall) return;
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
      const root = document.documentElement;
      if (root.scrollHeight > root.clientHeight + 1) return;
      e.preventDefault();
      wall.scrollLeft += e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY;
    };
    wall.addEventListener("wheel", onWheel, { passive: false });
    return () => wall.removeEventListener("wheel", onWheel);
  }, [number]);

  if (status !== "ready") return <Notice title={title} text={intro} />;
  if (!room) {
    return (
      <div className="page text-center">
        <h1 className="font-mincho text-2xl">その部屋はありません</h1>
        <WalkLink href="/rooms/1" step="prev" className="btn mt-6">
          第1室へ
        </WalkLink>
      </div>
    );
  }

  const next = rooms.find((r) => r.number === room.number + 1);
  const stroll = (direction: 1 | -1) => {
    const wall = wallRef.current;
    wall?.scrollBy({ left: direction * wall.clientWidth * 0.7, behavior: "smooth" });
  };

  return (
    <div className="scene" data-tone={room.tone} style={{ "--wall": room.wall } as React.CSSProperties}>
      <div
        ref={wallRef}
        className="wall"
        role="region"
        aria-label={`第${room.number}室 ${room.title}`}
        tabIndex={0}
        onScroll={(e) => positions.set(room.number, e.currentTarget.scrollLeft)}
      >
        <div className="wall__inner">
          <div className="scene__rail" />
          <div className="scene__floor" />

          <header className="wall__text">
            <p className="text-sm">第{room.number}室</p>
            <h1 className="mt-1 font-mincho text-4xl leading-tight md:text-5xl">{room.title}</h1>
            <p className="mt-4 text-[0.9375rem] leading-8">{room.intro}</p>
            <p className="mt-3 text-sm">{room.works.length}点</p>
          </header>

          <ul className="contents">
            {room.works.map((work) => {
              const rank = rankOf(work, room.works);
              return (
                <li key={work.item_uuid} className={rank === 1 ? "work work--lead" : "work"}>
                  <WalkLink
                    href={`/hotsnack/${encodeURIComponent(work.item_uuid)}`}
                    step="approach"
                    className="work__link"
                    onWalk={(link) => {
                      lastViewed = work.item_uuid;
                      wallRef.current?.querySelector("[data-active-work]")?.removeAttribute("data-active-work");
                      link.querySelector(".frame")?.setAttribute("data-active-work", "true");
                    }}
                  >
                    <PictureFrame work={work} wall={room.wall} lazy active={work.item_uuid === lastViewed} />
                    <span className="placard work__placard">
                      <span className="work-name block font-mincho text-[0.9375rem] leading-snug">{work.name}</span>
                      <span className="mt-0.5 block text-xs text-muted">{work.store}</span>
                      <span className="mt-1 flex items-center gap-1 text-xs tabular-nums">
                        <Icon name="like" className="h-3.5 w-3.5 text-accent" />
                        <span data-testid={`likes-${work.item_uuid}`}>
                          <span className="sr-only">いいね </span>
                          {work.like_count.toLocaleString()}
                        </span>
                        {rank && <span className="ml-2 font-semibold text-accent">{rank}位</span>}
                      </span>
                      {liked.has(work.item_uuid) && <span className="seal seal--small" aria-label="いいね済み">名品</span>}
                    </span>
                  </WalkLink>
                </li>
              );
            })}
          </ul>

          <div className="wall__exit">
            {next ? (
              <WalkLink href={`/rooms/${next.number}`} step="enter" className="block" onWalk={() => positions.delete(next.number)}>
                <span className="mb-3 block text-center">
                  <span className="block text-sm">順路{"　"}第{next.number}室</span>
                  <span className="font-mincho text-xl">{next.title}</span>
                </span>
                <Doorway room={next} work={next.works[0]} />
              </WalkLink>
            ) : (
              <div className="max-w-[17rem]">
                <p className="font-mincho text-3xl leading-snug">順路はここまでです</p>
                <p className="mt-4 text-[0.9375rem] leading-8">
                  お気に入りは見つかりましたか。来館者が選んだ作品は、名品選でご覧いただけます。
                </p>
                <WalkLink href="/categories" step="next" className="btn btn--on-wall mt-6">
                  名品選へ
                </WalkLink>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="scene__steps">
        <button onClick={() => stroll(-1)} aria-label="左へ歩く">
          <Icon name="left" />
        </button>
        <button onClick={() => stroll(1)} aria-label="右へ歩く">
          <Icon name="right" />
        </button>
      </div>
    </div>
  );
}
