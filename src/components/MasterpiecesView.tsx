"use client";

import { useCollection } from "@/components/Collection";
import Notice from "@/components/Notice";
import PictureFrame from "@/components/PictureFrame";
import { WalkLink } from "@/components/Walk";
import { rankOf } from "@/lib/ranking";

const LIMIT = 10;

export default function MasterpiecesView() {
  const { status, works, rooms } = useCollection();
  if (status !== "ready") return <Notice title="名品選" />;

  const chosen = works
    .filter((w) => w.like_count > 0)
    .sort((a, b) => b.like_count - a.like_count || a.id - b.id)
    .slice(0, LIMIT);

  return (
    <div className="page">
      <h1 className="font-mincho text-4xl md:text-5xl">名品選</h1>
      <p className="mt-3 text-[0.9375rem] text-muted">来館者のいいねが多い作品を、{LIMIT}点まで掲げています。</p>

      {chosen.length === 0 ? (
        <div className="mx-auto mt-12 max-w-sm text-center">
          <PictureFrame />
          <p className="mt-8 font-mincho text-2xl">まだ空席です</p>
          <p className="mt-2 text-[0.9375rem]">最初の一票で、ここに作品が掛かります。</p>
          <WalkLink href="/rooms/1" step="enter" className="btn btn--primary mt-6">
            第1室から選ぶ
          </WalkLink>
        </div>
      ) : (
        <ol className="masterpieces">
          {chosen.map((work) => (
            <li key={work.item_uuid}>
              <WalkLink href={`/hotsnack/${encodeURIComponent(work.item_uuid)}`} step="fade" className="group block">
                <PictureFrame work={work} wall={rooms.find((r) => r.works.includes(work))?.wall} />
                <span className="mt-5 flex items-start gap-4">
                  <span className="shrink-0 font-mincho text-3xl leading-none text-accent">{rankOf(work, works)}位</span>
                  <span>
                    <span className="work-name block font-mincho text-lg leading-snug group-hover:text-accent">{work.name}</span>
                    <span className="block text-sm text-muted">{work.store}</span>
                    <span className="mt-1 block text-sm tabular-nums">
                      いいね {work.like_count.toLocaleString()}{"　"}評価額 {(work.like_count * work.price).toLocaleString()}円
                    </span>
                  </span>
                </span>
              </WalkLink>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
