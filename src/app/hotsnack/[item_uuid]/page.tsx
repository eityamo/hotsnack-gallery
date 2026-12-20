"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import HotsnackDetail from "@/components/HotsnackDetail";
import type { Hotsnack } from "@/db/schema";
import { fetchHotsnack } from "@/lib/client-api";

export default function HotsnackDetailPage() {
  const { item_uuid } = useParams<{ item_uuid: string }>();
  // undefined: 読み込み中, null: 見つからない
  const [hotsnack, setHotsnack] = useState<Hotsnack | null | undefined>(undefined);

  useEffect(() => {
    let active = true;
    setHotsnack(undefined);
    fetchHotsnack(item_uuid)
      .then((h) => active && setHotsnack(h))
      .catch(() => active && setHotsnack(null));
    return () => {
      active = false;
    };
  }, [item_uuid]);

  if (hotsnack === undefined) {
    return <p className="py-32 text-center text-muted">作品を運んでいます…</p>;
  }

  if (hotsnack === null) {
    return (
      <div className="py-24 text-center">
        <p>美術品は見つかりませんでした。</p>
        <Link href="/categories" className="btn mt-6">
          ランキングを見る
        </Link>
      </div>
    );
  }

  return <HotsnackDetail hotsnack={hotsnack} onChange={setHotsnack} />;
}
