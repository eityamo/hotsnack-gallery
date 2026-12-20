"use client";

import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { Hotsnack } from "@/db/schema";
import { fetchHotsnacks, vote } from "@/lib/client-api";
import { arrangeRooms } from "@/lib/rooms";

interface CollectionValue {
  status: "loading" | "ready" | "error";
  works: Hotsnack[];
  rooms: ReturnType<typeof arrangeRooms<Hotsnack>>;
  /** この来館中に「いいね」した作品 */
  liked: ReadonlySet<string>;
  castVote: (uuid: string, kind: "like" | "dislike") => Promise<void>;
  reload: () => void;
}

const CollectionContext = createContext<CollectionValue | null>(null);

export function useCollection() {
  const value = useContext(CollectionContext);
  if (!value) throw new Error("CollectionProvider がありません");
  return value;
}

/** 全作品を1か所で持つ。どの画面で投票しても、票数と順位が全画面で一致する。 */
export function CollectionProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [works, setWorks] = useState<Hotsnack[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [liked, setLiked] = useState<ReadonlySet<string>>(new Set());
  const revision = useRef(0);

  const reload = useCallback(() => {
    const started = ++revision.current;
    setFailed(false);
    fetchHotsnacks()
      .then((list) => {
        // 取得中に投票や別の取得があれば、古い票数で上書きしない
        if (started === revision.current) setWorks(list);
      })
      .catch(() => started === revision.current && setFailed(true));
  }, []);

  // 移動のたびに裏で取り直し、ほかの来館者の票も反映する
  useEffect(reload, [reload, pathname]);

  const castVote = useCallback(async (uuid: string, kind: "like" | "dislike") => {
    revision.current++;
    const saved = await vote(uuid, kind);
    revision.current++;
    setWorks((list) => list?.map((w) => (w.item_uuid === uuid ? saved : w)) ?? null);
    if (kind === "like") setLiked((set) => new Set(set).add(uuid));
  }, []);

  const value = useMemo<CollectionValue>(
    () => ({
      status: works ? "ready" : failed ? "error" : "loading",
      works: works ?? [],
      rooms: arrangeRooms(works ?? []),
      liked,
      castVote,
      reload,
    }),
    [works, failed, liked, castVote, reload]
  );

  return <CollectionContext.Provider value={value}>{children}</CollectionContext.Provider>;
}
