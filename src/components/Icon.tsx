const PATHS = {
  gallery: "M3 21h18M4 10h16M3 7l9-4 9 4v3H3V7zM6 10v8M10 10v8M14 10v8M18 10v8M4 18h16",
  random: "M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5",
  ranking: "M4 20v-8h4v8M10 20V4h4v16M16 20v-5h4v5M3 20h18",
  share: "M12 15V3M8 7l4-4 4 4M5 12v8h14v-8",
  like: "M7 10v11H3V10h4zM7 10l4-7a2 2 0 0 1 2 2v4h6a2 2 0 0 1 2 2.3l-1.3 8a2 2 0 0 1-2 1.7H7",
  dislike: "M17 14V3h4v11h-4zM17 14l-4 7a2 2 0 0 1-2-2v-4H5a2 2 0 0 1-2-2.3l1.3-8a2 2 0 0 1 2-1.7H17",
  sound: "M4 9v6h4l5 4V5L8 9H4zM16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11",
  stop: "M6 6h12v12H6z",
  close: "M6 6l12 12M18 6L6 18",
  map: "M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3V6zM9 3v15M15 6v15",
  left: "M15 5l-7 7 7 7",
  right: "M9 5l7 7-7 7",
  back: "M20 12H5M11 6l-6 6 6 6",
} as const;

export type IconName = keyof typeof PATHS;

export default function Icon({ name, className = "h-5 w-5" }: { name: IconName; className?: string }) {
  return (
    <svg
      className={`shrink-0 ${className}`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
