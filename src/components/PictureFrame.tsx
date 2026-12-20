interface PictureFrameProps {
  src?: string;
  alt?: string;
  lazy?: boolean;
  /** 近づく・離れる動きで、前後の画面をつなぐ作品 */
  active?: boolean;
}

/** 額装した作品。src がなければ空の額を出す。 */
export default function PictureFrame({ src, alt = "", lazy = false, active = false }: PictureFrameProps) {
  return (
    <div className="frame" data-active-work={active || undefined}>
      <div className="frame__mat">
        {src ? <img src={src} alt={alt} loading={lazy ? "lazy" : undefined} /> : <div className="aspect-[4/3]" />}
      </div>
    </div>
  );
}
