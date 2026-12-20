"use client";

import { useEffect, useState } from "react";
import { useCollection } from "@/components/Collection";
import Doorway from "@/components/Doorway";
import PrivacyPolicyModal from "@/components/PrivacyPolicyModal";
import SpeakButton from "@/components/SpeakButton";
import TermsModal from "@/components/TermsModal";
import { useWalk, WalkLink } from "@/components/Walk";
import { SITE_SUMMARY } from "@/lib/share";

const GUIDE =
  "ようこそ、ホットスナック美術館へ。レジ横の数秒では、とても選びきれない。店員さんの視線も、後ろの列も気になる。そんな方のための美術館です。ここでは誰も急かしません。好きなだけ立ち止まって、一品ずつ、ゆっくりご覧ください。";

const INFO = [
  ["開館時間", "24時間、年中無休"],
  ["観覧料", "無料"],
  ["所要時間", "レジ横なら3秒、ここでは何時間でも"],
  ["お願い", "作品はお召し上がりいただけません。お近くのコンビニでお求めください。"],
];

const MANNERS = [
  ["歩く", "展示室は、壁に沿って横に進みます。突き当たりの戸口が次の部屋の入口です。"],
  ["近づく", "気になる作品を選ぶと、目の前まで近づけます。作品札と音声ガイドもどうぞ。"],
  ["査定する", "いいねを押すと、作品札に「名品」の印が付きます。いいねの数に価格を掛けたものが、その作品の評価額です。"],
];

export default function EntranceView() {
  const walk = useWalk();
  const { rooms, works } = useCollection();
  const [torn, setTorn] = useState(false);
  const [today, setToday] = useState("");
  const [modal, setModal] = useState<"terms" | "privacy" | null>(null);

  useEffect(() => {
    setToday(new Date().toLocaleDateString("ja-JP", { year: "numeric", month: "long", day: "numeric" }));
  }, []);

  useEffect(() => {
    if (!torn) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = setTimeout(() => walk("/rooms/1", "enter"), reduced ? 0 : 620);
    return () => clearTimeout(timer);
  }, [torn, walk]);

  const first = rooms[0];

  return (
    <>
      <section className="scene hall" style={{ "--wall": "#efede6" } as React.CSSProperties}>
        <div className="scene__floor" />
        <div className="hall__inner">
          <div className="hall__text">
            <h1 className="font-mincho text-[2.75rem] leading-[1.2] md:text-6xl lg:text-7xl">
              ホットスナック
              <br />
              美術館
            </h1>
            <p className="mt-4 max-w-[26em] font-semibold leading-8">{SITE_SUMMARY}</p>
            <p className="mt-2 max-w-[26em] leading-8">
              レジ横の数秒では、とても選びきれない。
              <br />
              ここなら、好きなだけ立ち止まれます。
            </p>

            <button className={`ticket ${torn ? "ticket--torn" : ""}`} disabled={!first || torn} onClick={() => setTorn(true)}>
              <span className="ticket__main">
                <span className="block text-xs">{today || "本日"}有効{"　"}1名様</span>
                <span className="mt-1 block font-mincho text-2xl">入館する</span>
                <span className="mt-1 block text-xs">観覧料 無料</span>
              </span>
              <span className="ticket__stub">
                <span className="font-mincho text-lg [writing-mode:vertical-rl]">入館券</span>
              </span>
            </button>
          </div>

          <div className="hall__door">
            <p className="mb-3 text-center text-sm">
              {first ? `第1室\u3000${first.title}` : "第1室"}
            </p>
            <Doorway room={first} work={first?.works[0]} />
          </div>
        </div>
      </section>

      <div className="page">
        <section className="grid gap-8 md:grid-cols-[1fr_1.4fr] md:gap-16">
          <div>
            <h2 className="font-mincho text-3xl">ご来館のみなさまへ</h2>
            <div className="mt-2">
              <SpeakButton text={GUIDE} />
            </div>
          </div>
          <p className="text-[1.0625rem] leading-9">{GUIDE}</p>
        </section>

        <section className="mt-16 grid gap-8 md:grid-cols-[1fr_1.4fr] md:gap-16">
          <h2 className="font-mincho text-3xl">鑑賞のしかた</h2>
          <dl>
            {MANNERS.map(([title, body]) => (
              <div key={title} className="border-t border-line py-5 sm:flex sm:gap-6">
                <dt className="w-28 shrink-0 font-mincho text-xl">{title}</dt>
                <dd className="mt-1 text-[0.9375rem] sm:mt-0">{body}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="mt-16 grid gap-8 md:grid-cols-[1fr_1.4fr] md:gap-16">
          <h2 className="font-mincho text-3xl">ご利用案内</h2>
          <dl className="text-[0.9375rem]">
            {INFO.map(([label, value]) => (
              <div key={label} className="flex gap-6 border-t border-line py-3.5">
                <dt className="w-28 shrink-0 text-muted">{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
            {works.length > 0 && (
              <div className="flex gap-6 border-t border-line py-3.5">
                <dt className="w-28 shrink-0 text-muted">展示</dt>
                <dd>
                  全{rooms.length}室、{works.length}点（
                  <WalkLink href="/categories" step="fade" className="underline hover:text-accent">
                    名品選を見る
                  </WalkLink>
                  ）
                </dd>
              </div>
            )}
          </dl>
        </section>

        <footer className="mt-16 flex flex-wrap gap-x-6 border-t border-line pt-4 text-sm text-muted">
          <button onClick={() => setModal("terms")} className="min-h-11 hover:text-accent">
            利用規約
          </button>
          <button onClick={() => setModal("privacy")} className="min-h-11 hover:text-accent">
            プライバシーポリシー
          </button>
          <a href="https://twitter.com/eityamo" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center hover:text-accent">
            運営・問い合わせ（X @eityamo）
          </a>
          <p className="w-full py-2">
            各コンビニの公式サイトではありません。価格や取り扱いは、地域や時期によって変わります。
          </p>
        </footer>
      </div>

      {modal === "terms" && <TermsModal onClose={() => setModal(null)} />}
      {modal === "privacy" && <PrivacyPolicyModal onClose={() => setModal(null)} />}
    </>
  );
}
