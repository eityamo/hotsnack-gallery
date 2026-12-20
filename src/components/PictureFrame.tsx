interface PictureFrameProps {
  src: string;
  alt: string;
  small?: boolean;
}

export default function PictureFrame({ src, alt, small = false }: PictureFrameProps) {
  return (
    <div className={small ? "frame frame--small" : "frame"}>
      <img src={src} alt={alt} loading={small ? "lazy" : undefined} />
    </div>
  );
}
