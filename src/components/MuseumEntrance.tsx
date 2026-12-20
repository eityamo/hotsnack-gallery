"use client";

import { useEffect, useState } from "react";

const STORAGE_KEY = "museum_entered";

/** 初めて来館したときだけ、扉が開く演出を出す。 */
export default function MuseumEntrance() {
  const [phase, setPhase] = useState<"pending" | "closed" | "opening" | "done">("pending");

  useEffect(() => {
    const skip =
      sessionStorage.getItem(STORAGE_KEY) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setPhase(skip ? "done" : "closed");
  }, []);

  useEffect(() => {
    if (phase === "closed") {
      const timer = setTimeout(() => setPhase("opening"), 1300);
      return () => clearTimeout(timer);
    }
    if (phase === "opening") {
      sessionStorage.setItem(STORAGE_KEY, "1");
      const timer = setTimeout(() => setPhase("done"), 800);
      return () => clearTimeout(timer);
    }
  }, [phase]);

  if (phase === "done") return null;
  if (phase === "pending") return <div className="entrance entrance--pending" />;

  return (
    <button
      className={`entrance ${phase === "opening" ? "entrance--opening" : ""}`}
      aria-label="美術館に入る"
      onClick={() => setPhase("opening")}
    >
      <span className="entrance__door entrance__door--left" />
      <span className="entrance__door entrance__door--right" />
      <span className="entrance__title">
        <span className="bg-paper px-6 py-4 font-mincho text-3xl font-semibold leading-snug md:text-5xl">
          ホットスナック
          <br />
          美術館
        </span>
      </span>
    </button>
  );
}
