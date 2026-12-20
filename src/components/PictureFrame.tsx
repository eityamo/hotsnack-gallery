import { cardName, ownImage } from "@/lib/artwork";

interface FramedWork {
  name: string;
  store: string;
  price: number;
  image: string;
}

interface PictureFrameProps {
  work?: FramedWork;
  /** 作品札の台紙の色。部屋の壁の色を渡す */
  wall?: string;
  lazy?: boolean;
  /** 近づく・離れる動きで、前後の画面をつなぐ作品 */
  active?: boolean;
}

/** 額装した作品。自分で撮った写真があれば写真、なければ作品札を入れる。work がなければ空の額を出す。 */
export default function PictureFrame({ work, wall, lazy = false, active = false }: PictureFrameProps) {
  const photo = ownImage(work?.image);
  return (
    <div className="frame" data-active-work={active || undefined}>
      {work && !photo ? (
        <WorkCard work={work} wall={wall} />
      ) : (
        <div className="frame__mat">
          {work && photo ? <img src={photo} alt={work.name} loading={lazy ? "lazy" : undefined} /> : <div className="aspect-[4/3]" />}
        </div>
      )}
    </div>
  );
}

/** シェア画像 (scripts/og/design.mjs) と同じ、文字だけの作品札。すぐそばに同じ内容の文字があるので、読み上げからは外す。 */
function WorkCard({ work, wall }: { work: FramedWork; wall?: string }) {
  const { lines, size } = cardName(work.name);
  return (
    <div className="work-card" style={{ "--mount": wall } as React.CSSProperties} aria-hidden="true">
      <div className="work-card__paper">
        <span className="work-card__name" style={{ fontSize: `${size}cqi` }}>
          {lines.map((line, i) => (
            <span key={i} className="block">{line}</span>
          ))}
        </span>
        <span className="work-card__facts">
          <span>{work.store}</span>
          <span className="work-card__price">{work.price.toLocaleString("ja-JP")}円</span>
        </span>
      </div>
    </div>
  );
}
