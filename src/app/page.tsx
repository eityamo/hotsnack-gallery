"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import MuseumEntrance from "@/components/MuseumEntrance";
import PictureFrame from "@/components/PictureFrame";
import PrivacyPolicyModal from "@/components/PrivacyPolicyModal";
import SpeakButton from "@/components/SpeakButton";
import TermsModal from "@/components/TermsModal";
import type { Hotsnack } from "@/db/schema";
import { fetchHotsnack, fetchRandomUuid } from "@/lib/client-api";

const CONCEPT =
  "あなたはコンビニエンスストアのホットスナックを買う時に、じっくり選んで注文をしてますか？コンビニ横では周りの人の目が気になって！なかなか選べたもんじゃありません！そんな繊細で優しいかたのために！ホットスナック美術館！は開館されました！美術品のように額縁に入ったホットスナックをじっくり鑑賞し！コンビニ横の息苦しさから解放されましょう！";

const TARGET =
  "ホットスナック美術館の対象者は、コンビニエンスストアでホットスナックを選んでいる時に、店員の視線が気になる人。ほかの客の邪魔になっていると感じる人。ホットスナックを選ぼうとレジ横に向かったら、レジに向かったと店員に間違われて気まずい思いをした経験がある人です。";

const STEPS = [
  ["来館する", "「美術館に入る」か、メニューの「ランダム」を押すと、作品が1点展示されます。"],
  ["鑑賞する", "額縁に入ったホットスナックを、価格や材料、作品解説と一緒にじっくり眺めます。解説は音声でも聞けます。"],
  ["査定する", "「いいね」か「微妙」を押します。いいね数 × 価格が、その作品の評価額になります。"],
];

const VISITORS = [
  "選んでいる時に、店員の視線が気になる人",
  "他の客の邪魔になっていると感じる人",
  "レジに向かったと間違われ、気まずい思いをした人",
];

export default function TopPage() {
  const [featured, setFeatured] = useState<Hotsnack | null>(null);
  const [modal, setModal] = useState<"terms" | "privacy" | null>(null);

  useEffect(() => {
    let active = true;
    fetchRandomUuid()
      .then(fetchHotsnack)
      .then((h) => active && setFeatured(h))
      .catch(console.error);
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <MuseumEntrance />

      <section className="grid items-center gap-10 md:grid-cols-2 md:gap-16 md:py-8">
        <div>
          <h1 className="font-mincho text-[2.5rem] font-semibold leading-tight md:text-5xl lg:text-6xl">
            ホットスナック
            <br />
            美術館
          </h1>
          <p className="mt-5 leading-8">
            じっくり選びたいけど、選べない。
            <br />
            そんなコンビニのホットスナックを、美術品として鑑賞できます。
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            {featured ? (
              <Link href={`/hotsnack/${featured.item_uuid}`} className="btn btn--primary">
                美術館に入る
              </Link>
            ) : (
              <button className="btn btn--primary" disabled>
                美術館に入る
              </button>
            )}
            <Link href="/categories" className="btn">
              ランキングを見る
            </Link>
          </div>
          <div className="mt-3">
            <SpeakButton text={CONCEPT} />
          </div>
        </div>

        <div className="mx-auto w-full max-w-md md:max-w-none">
          {featured ? (
            <Link href={`/hotsnack/${featured.item_uuid}`} className="block">
              <PictureFrame src={featured.image} alt={featured.name} />
              <span className="mt-5 block text-center text-sm">
                <span className="block font-mincho text-base font-semibold">{featured.name}</span>
                <span className="text-muted">{featured.store}</span>
              </span>
            </Link>
          ) : (
            <div aria-hidden="true">
              <div className="frame">
                <div className="aspect-[4/3]" />
              </div>
              <div className="mt-5 h-[3.25rem]" />
            </div>
          )}
        </div>
      </section>

      <section className="mt-16 border-t border-line pt-10 md:mt-20 md:pt-14">
        <h2 className="font-mincho text-2xl font-semibold">楽しみ方</h2>
        <ol className="mt-6 grid gap-8 md:grid-cols-3 md:gap-10">
          {STEPS.map(([title, body], i) => (
            <li key={title}>
              <h3 className="flex items-baseline gap-3 font-mincho text-lg font-semibold">
                <span className="text-2xl text-accent">{i + 1}</span>
                {title}
              </h3>
              <p className="mt-2 text-[0.9375rem]">{body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-14 border-t border-line pt-10 md:pt-14">
        <div className="flex flex-wrap items-center justify-between gap-x-6">
          <h2 className="font-mincho text-2xl font-semibold">こんな人に来てほしい</h2>
          <SpeakButton text={TARGET} />
        </div>
        <ul className="mt-5 grid gap-3 md:grid-cols-3 md:gap-6">
          {VISITORS.map((text) => (
            <li key={text} className="border border-line bg-paper p-5 text-[0.9375rem]">
              {text}
            </li>
          ))}
        </ul>
      </section>

      <footer className="mt-14 flex flex-wrap gap-x-6 border-t border-line pt-4 text-sm text-muted">
        <button onClick={() => setModal("terms")} className="min-h-11 hover:text-accent">
          利用規約
        </button>
        <button onClick={() => setModal("privacy")} className="min-h-11 hover:text-accent">
          プライバシーポリシー
        </button>
        <a
          href="https://twitter.com/eityamo"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-11 items-center hover:text-accent"
        >
          問い合わせ
        </a>
      </footer>

      {modal === "terms" && <TermsModal onClose={() => setModal(null)} />}
      {modal === "privacy" && <PrivacyPolicyModal onClose={() => setModal(null)} />}
    </>
  );
}
