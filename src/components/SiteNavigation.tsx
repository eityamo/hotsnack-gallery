"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { fetchRandomUuid } from "@/lib/client-api";
import Icon from "./Icon";

/** スマホでは画面下、PC ではヘッダー右に出す共通ナビ。 */
export default function SiteNavigation({ placement }: { placement: "header" | "bottom" }) {
  const router = useRouter();
  const pathname = usePathname();
  const [loading, setLoading] = useState(false);

  const openRandom = async () => {
    setLoading(true);
    try {
      router.push(`/hotsnack/${await fetchRandomUuid(pathname.split("/hotsnack/")[1])}`);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const share = () => {
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? window.location.origin;
    const text = `ユーザー参加型のバーチャル美術館\nあなたの査定がホットスナックの印象を変える\n#ホットスナック美術館\n${siteUrl}/`;
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`, "_blank", "noopener");
  };

  const bottom = placement === "bottom";
  const item = bottom
    ? "flex h-16 flex-col items-center justify-center gap-0.5 text-[0.6875rem] leading-4"
    : "flex h-11 items-center gap-2 text-sm";
  const tone = (active: boolean) =>
    `${item} ${active ? "font-semibold text-accent" : "text-ink hover:text-accent"} disabled:opacity-50`;

  return (
    <nav
      aria-label="メイン"
      className={
        bottom
          ? "fixed inset-x-0 bottom-0 z-40 grid grid-cols-4 border-t border-line bg-paper pb-[env(safe-area-inset-bottom)] md:hidden"
          : "hidden gap-8 md:flex"
      }
    >
      <Link href="/" aria-current={pathname === "/" ? "page" : undefined} className={tone(pathname === "/")}>
        <Icon name="gallery" />
        入口
      </Link>
      <button onClick={openRandom} disabled={loading} className={tone(pathname.startsWith("/hotsnack/"))}>
        <Icon name="random" />
        ランダム
      </button>
      <Link
        href="/categories"
        aria-current={pathname === "/categories" ? "page" : undefined}
        className={tone(pathname === "/categories")}
      >
        <Icon name="ranking" />
        ランキング
      </Link>
      <button onClick={share} className={tone(false)}>
        <Icon name="share" />
        シェア
      </button>
    </nav>
  );
}
