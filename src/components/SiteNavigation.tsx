"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";
import { useCollection } from "./Collection";
import FloorMap from "./FloorMap";
import Icon from "./Icon";
import { useWalk, WalkLink } from "./Walk";

/** 共通の案内。スマホでは画面下、PC ではヘッダー右に出す。 */
export default function SiteNavigation() {
  const walk = useWalk();
  const pathname = usePathname();
  const { works } = useCollection();
  const [mapOpen, setMapOpen] = useState(false);

  const openRandom = () => {
    const others = works.filter((w) => pathname !== `/hotsnack/${encodeURIComponent(w.item_uuid)}`);
    const work = others[Math.floor(Math.random() * others.length)];
    if (work) walk(`/hotsnack/${encodeURIComponent(work.item_uuid)}`, "fade");
  };

  const share = () => {
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? window.location.origin;
    const text = `ホットスナックを、美術品として眺めてきました。\n#ホットスナック美術館\n${siteUrl}/`;
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  };

  const tone = (active: boolean) => `site-nav__item ${active ? "font-semibold text-accent" : "hover:text-accent"}`;

  return (
    <>
      <nav aria-label="館内の案内" className="site-nav">
        <WalkLink href="/" step="back" aria-current={pathname === "/" ? "page" : undefined} className={tone(pathname === "/")}>
          <Icon name="gallery" />
          入口
        </WalkLink>
        <button onClick={() => setMapOpen(true)} disabled={works.length === 0} aria-haspopup="dialog" className={tone(pathname.startsWith("/rooms/"))}>
          <Icon name="map" />
          館内図
        </button>
        <WalkLink
          href="/categories"
          step="fade"
          aria-current={pathname === "/categories" ? "page" : undefined}
          className={tone(pathname === "/categories")}
        >
          <Icon name="ranking" />
          名品選
        </WalkLink>
        <button onClick={openRandom} disabled={works.length === 0} className={tone(false)}>
          <Icon name="random" />
          おまかせ
        </button>
        <button onClick={share} className={tone(false)}>
          <Icon name="share" />
          シェア
        </button>
      </nav>
      {mapOpen && <FloorMap onClose={() => setMapOpen(false)} />}
    </>
  );
}
