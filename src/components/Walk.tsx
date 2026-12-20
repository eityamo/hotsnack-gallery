"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useLayoutEffect, useRef } from "react";

/**
 * 移動のしかた。globals.css の html[data-walk] に対応する動きがある。
 * enter: 戸口をくぐる / approach: 作品に近づく / back: 一歩下がる
 * next, prev: 壁沿いに右・左へ進む / fade: その場で切り替わる
 */
export type Step = "enter" | "approach" | "back" | "next" | "prev" | "fade";

const WalkContext = createContext<(href: string, step?: Step) => void>(() => {});

export const useWalk = () => useContext(WalkContext);

/** 画面の移動を View Transitions で動かす。未対応のブラウザではそのまま移動する。 */
export function WalkProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const arrived = useRef<(() => void) | null>(null);

  useLayoutEffect(() => {
    arrived.current?.();
    arrived.current = null;
  }, [pathname]);

  const walk = useCallback(
    (href: string, step: Step = "fade") => {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!document.startViewTransition || reduced || href === window.location.pathname) {
        router.push(href);
        return;
      }
      const root = document.documentElement;
      root.dataset.walk = step;
      const transition = document.startViewTransition(
        () =>
          new Promise<void>((resolve) => {
            arrived.current?.();
            arrived.current = resolve;
            router.push(href);
            // 移動先の読み込みが遅いとき、画面を止めたままにしない
            setTimeout(resolve, 1500);
          })
      );
      transition.ready.catch(() => {});
      transition.finished.catch(() => {}).finally(() => {
        if (root.dataset.walk === step) delete root.dataset.walk;
      });
    },
    [router]
  );

  return <WalkContext.Provider value={walk}>{children}</WalkContext.Provider>;
}

interface WalkLinkProps extends Omit<React.ComponentProps<typeof Link>, "href"> {
  href: string;
  step?: Step;
  /** 移動の直前に呼ばれる */
  onWalk?: (element: HTMLAnchorElement) => void;
}

/** 移動の動きを付けたリンク。別タブで開く操作などはブラウザに任せる。 */
export function WalkLink({ href, step, onWalk, ...props }: WalkLinkProps) {
  const walk = useWalk();
  const router = useRouter();
  const prefetch = () => router.prefetch(href);
  return (
    <Link
      {...props}
      href={href}
      prefetch={false}
      onPointerEnter={prefetch}
      onFocus={prefetch}
      onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        onWalk?.(e.currentTarget);
        walk(href, step);
      }}
    />
  );
}
