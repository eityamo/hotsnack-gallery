"use client";

import { useState } from "react";
import type { Hotsnack } from "@/db/schema";
import { vote } from "@/lib/client-api";
import Icon from "./Icon";
import PictureFrame from "./PictureFrame";
import SpeakButton from "./SpeakButton";

interface HotsnackDetailProps {
  hotsnack: Hotsnack;
  /** 投票が保存されたとき、保存後の作品を渡す */
  onChange: (hotsnack: Hotsnack) => void;
  headingLevel?: "h1" | "h3";
}

/** 作品とキャプション。詳細ページとランキングのモーダルで共用する。 */
export default function HotsnackDetail({ hotsnack, onChange, headingLevel: Heading = "h1" }: HotsnackDetailProps) {
  const [voting, setVoting] = useState(false);
  const [message, setMessage] = useState("");

  const send = async (kind: "like" | "dislike") => {
    setVoting(true);
    setMessage("");
    try {
      onChange(await vote(hotsnack.item_uuid, kind));
      setMessage(kind === "like" ? "いいねしました" : "微妙に投票しました");
    } catch {
      setMessage("投票できませんでした。時間をおいてもう一度お試しください。");
    } finally {
      setVoting(false);
    }
  };

  const facts = [
    ["ジャンル", hotsnack.genre],
    ["材料", hotsnack.ingredient],
    ["価格", `${hotsnack.price.toLocaleString()}円（税込）`],
  ].filter(([, value]) => value);

  return (
    <div className="grid items-start gap-8 md:grid-cols-2 md:gap-12">
      <PictureFrame src={hotsnack.image} alt={hotsnack.name} />

      <div>
        <p className="text-sm text-muted">{hotsnack.store}</p>
        <Heading className="mt-1 font-mincho text-2xl font-semibold leading-snug md:text-3xl">{hotsnack.name}</Heading>

        <dl className="mt-5 border-t border-line text-sm">
          {facts.map(([label, value]) => (
            <div key={label} className="flex gap-4 border-b border-line py-2.5">
              <dt className="w-20 shrink-0 text-muted">{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-6 border border-line bg-paper p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4">
            <span className="text-sm font-semibold">評価額</span>
            <span className="font-mincho text-3xl font-semibold tabular-nums" data-testid="valuation">
              {(hotsnack.price * hotsnack.like_count).toLocaleString()}
              <span className="ml-1 text-base">円</span>
            </span>
          </div>
          <p className="text-right text-xs text-muted">いいね数 × 価格</p>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <button className="btn btn--primary px-2" disabled={voting} onClick={() => send("like")}>
              <Icon name="like" />
              いいね
              <span className="tabular-nums" data-testid="like-count">{hotsnack.like_count.toLocaleString()}</span>
            </button>
            <button className="btn px-2" disabled={voting} onClick={() => send("dislike")}>
              <Icon name="dislike" />
              微妙
              <span className="tabular-nums" data-testid="dislike-count">{hotsnack.dislike_count.toLocaleString()}</span>
            </button>
          </div>
          <p role="status" className="mt-2 min-h-5 text-xs leading-5 text-muted">{message}</p>
        </div>

        {hotsnack.description && (
          <section className="mt-6">
            <div className="flex items-center justify-between">
              <h4 className="font-mincho text-lg font-semibold">作品解説</h4>
              <SpeakButton text={hotsnack.description} />
            </div>
            <p className="mt-1 text-[0.9375rem] leading-8">{hotsnack.description}</p>
          </section>
        )}
      </div>
    </div>
  );
}
