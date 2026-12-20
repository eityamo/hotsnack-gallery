import type { Hotsnack } from "@/db/schema";
import type { Room } from "@/lib/rooms";
import PictureFrame from "./PictureFrame";

/** 隣の部屋が見える戸口。 */
export default function Doorway({ room, work }: { room?: Room; work?: Hotsnack }) {
  return (
    <span className="doorway" style={{ "--beyond": room?.wall ?? "#873d32" } as React.CSSProperties} aria-hidden="true">
      <svg viewBox="0 0 300 480" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        <rect width="300" height="480" fill="var(--beyond)" />
        <polygon points="0,0 300,0 252,52 48,52" fill="#f4f2ec" />
        <polygon points="0,0 48,52 48,388 0,480" fill="#000" opacity=".28" />
        <polygon points="300,0 252,52 252,388 300,480" fill="#000" opacity=".16" />
        <polygon points="0,480 48,388 252,388 300,480" fill="#b9a78c" />
        <polygon points="96,388 204,388 236,480 64,480" fill="#fff" opacity=".2" />
      </svg>
      <span className="doorway__glow" />
      <span className="doorway__work">{work && <PictureFrame work={work} wall={room?.wall} />}</span>
    </span>
  );
}
