"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useCollection } from "@/components/Collection";
import Icon from "@/components/Icon";
import Notice from "@/components/Notice";
import PictureFrame from "@/components/PictureFrame";
import SpeakButton from "@/components/SpeakButton";
import { useWalk, WalkLink } from "@/components/Walk";
import { share, SITE_SUMMARY } from "@/lib/share";

export default function WorkView({ title, text }: { title?: string; text?: string }) {
  const params = useParams<{ item_uuid: string }>();
  const uuid = decodeURIComponent(params.item_uuid);
  const walk = useWalk();
  const { status, rooms, liked, castVote } = useCollection();
  const [voting, setVoting] = useState(false);
  const [message, setMessage] = useState("");
  // 投票で並び順が変わっても、見ている途中で隣の作品が入れ替わらないようにする
  const [order, setOrder] = useState<string[]>([]);

  const room = rooms.find((r) => r.works.some((w) => w.item_uuid === uuid));
  const work = room?.works.find((w) => w.item_uuid === uuid);
  const roomNumber = room?.number;

  useEffect(() => {
    setMessage("");
    setOrder(rooms.find((r) => r.number === roomNumber)?.works.map((w) => w.item_uuid) ?? []);
    // rooms は依存に入れない。部屋か作品が変わったときだけ並びを取り直す
  }, [uuid, roomNumber]);

  const index = order.indexOf(uuid);
  const prevHref = index > 0 ? `/hotsnack/${encodeURIComponent(order[index - 1])}` : null;
  const nextHref = index >= 0 && index < order.length - 1 ? `/hotsnack/${encodeURIComponent(order[index + 1])}` : null;
  const roomHref = roomNumber ? `/rooms/${roomNumber}` : "/";

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || document.querySelector("dialog[open]")) return;
      if (e.key === "ArrowLeft" && prevHref) walk(prevHref, "prev");
      if (e.key === "ArrowRight" && nextHref) walk(nextHref, "next");
      if (e.key === "Escape") walk(roomHref, "back");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [walk, prevHref, nextHref, roomHref]);

  if (status !== "ready") return <Notice title={title} text={text} />;
  if (!room || !work) {
    return (
      <div className="page text-center">
        <div className="mx-auto max-w-xs">
          <PictureFrame />
        </div>
        <h1 className="mt-8 font-mincho text-2xl">この作品は、いま展示していません</h1>
        <WalkLink href="/rooms/1" step="fade" className="btn mt-6">
          展示室へ
        </WalkLink>
      </div>
    );
  }

  const send = async (kind: "like" | "dislike") => {
    setVoting(true);
    setMessage("");
    try {
      await castVote(uuid, kind);
      setMessage(kind === "like" ? "名品として記録しました。" : "ご意見を記録しました。");
    } catch {
      setMessage("記録できませんでした。時間をおいて、もう一度お試しください。");
    } finally {
      setVoting(false);
    }
  };

  const steps = [
    { href: prevHref, step: "prev" as const, icon: "left" as const, label: "左の作品" },
    { href: nextHref, step: "next" as const, icon: "right" as const, label: "右の作品" },
  ];

  return (
    <div className="scene study" data-tone={room.tone} style={{ "--wall": room.wall } as React.CSSProperties}>
      <div className="scene__rail" />
      <div className="scene__floor" />

      <div className="study__inner">
        <div className="study__bar">
          <WalkLink href={roomHref} step="back" className="inline-flex min-h-11 items-center gap-2 text-sm hover:underline">
            <Icon name="back" />
            第{room.number}室に下がる
          </WalkLink>
          <div className="flex gap-2">
            {steps.map(({ href, step, icon, label }) =>
              href ? (
                <WalkLink key={step} href={href} step={step} aria-label={label} className="step-button">
                  <Icon name={icon} />
                </WalkLink>
              ) : (
                <span key={step} className="step-button opacity-35" aria-hidden="true">
                  <Icon name={icon} />
                </span>
              )
            )}
          </div>
        </div>

        <div className="study__work">
          <PictureFrame src={work.image} alt={work.name} active />
        </div>

        <article className="placard study__placard">
          <h1 className="work-name pr-16 font-mincho text-[1.625rem] leading-snug md:text-3xl">{work.name}</h1>
          <p className="mt-2 text-sm">{work.store}</p>
          <p className="text-sm text-muted">
            {[work.ingredient, `${work.price.toLocaleString()}円（税込）`, `作品番号 ${work.id}`].filter(Boolean).join("　")}
          </p>
          {liked.has(uuid) && <span className="seal" aria-label="いいね済み">名品</span>}

          {work.description && (
            <div className="mt-5 border-t border-line pt-4">
              <p className="text-[0.9375rem] leading-8">{work.description}</p>
              <SpeakButton text={`${work.name}。${work.description}`} />
            </div>
          )}

          <div className="mt-3 border-t border-line pt-4">
            <p className="flex flex-wrap items-baseline justify-between gap-x-3">
              <span className="text-sm">来館者による評価額</span>
              <span className="font-mincho text-3xl tabular-nums" data-testid="valuation">
                {(work.price * work.like_count).toLocaleString()}
                <span className="ml-1 text-base">円</span>
              </span>
            </p>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <button className="btn btn--primary px-2" disabled={voting} onClick={() => send("like")}>
                <Icon name="like" />
                いいね
                <span className="tabular-nums" data-testid="like-count">{work.like_count.toLocaleString()}</span>
              </button>
              <button className="btn px-2" disabled={voting} onClick={() => send("dislike")}>
                <Icon name="dislike" />
                微妙
                <span className="tabular-nums" data-testid="dislike-count">{work.dislike_count.toLocaleString()}</span>
              </button>
            </div>
            <p role="status" className="mt-2 min-h-5 text-xs leading-5 text-muted">
              {message || "評価額は、いいねの数 × 価格です。"}
            </p>
            <button className="btn mt-3 w-full" onClick={() => share(work)}>
              <Icon name="share" />
              この作品をシェア
            </button>
            <p className="mt-3 text-xs leading-5 text-muted">
              {SITE_SUMMARY}
              <WalkLink href="/" step="back" className="flex min-h-11 w-fit items-center underline hover:text-accent">
                入口から見る
              </WalkLink>
            </p>
          </div>
        </article>
      </div>
    </div>
  );
}
