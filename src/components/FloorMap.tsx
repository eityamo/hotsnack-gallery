"use client";

import { usePathname } from "next/navigation";
import { mapPosition } from "@/lib/rooms";
import { useCollection } from "./Collection";
import Modal from "./Modal";
import { WalkLink } from "./Walk";

/** 館内図。部屋は順路どおりにつながり、壁の切れ目が戸口になっている。 */
export default function FloorMap({ onClose }: { onClose: () => void }) {
  const { rooms, works } = useCollection();
  const pathname = usePathname();
  const viewing = works.find((w) => pathname === `/hotsnack/${encodeURIComponent(w.item_uuid)}`);
  const here = rooms.find((r) => pathname === `/rooms/${r.number}` || (viewing && r.works.includes(viewing)));

  return (
    <Modal title="館内図" onClose={onClose} className="max-w-2xl">
      <p className="text-sm text-muted">
        全{rooms.length}室、{works.length}点を展示しています。順路は第1室からですが、どの部屋からでもご覧いただけます。
      </p>
      <p className="mt-5 pl-2 text-sm font-semibold">
        <span aria-hidden="true">↓ </span>入口
      </p>
      <ol className="floor-map">
        {rooms.map((room, i) => {
          const { row, column } = mapPosition(i);
          const next = i + 1 < rooms.length ? mapPosition(i + 1) : null;
          const door = !next ? "" : next.row > row ? "bottom" : next.column > column ? "right" : "left";
          return (
            <li key={room.number} data-door={door} style={{ gridRow: row + 1, gridColumn: column + 1 }}>
              <WalkLink
                href={`/rooms/${room.number}`}
                step={here && here.number > room.number ? "prev" : "next"}
                onWalk={onClose}
                aria-current={here === room ? "location" : undefined}
                className={`floor-map__room ${room.tone === "light" ? "text-white" : "text-ink"}`}
                style={{ background: room.wall }}
              >
                <span className="text-xs">第{room.number}室</span>
                <span className="font-mincho text-[0.9375rem] leading-snug md:text-lg">{room.title}</span>
                {here === room && <span className="floor-map__here">現在地</span>}
              </WalkLink>
            </li>
          );
        })}
      </ol>
    </Modal>
  );
}
