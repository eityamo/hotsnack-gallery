"use client";

import { useEffect, useRef, useState } from "react";
import Icon from "./Icon";

export default function SpeakButton({ text }: { text: string }) {
  const [speaking, setSpeaking] = useState(false);
  const current = useRef<SpeechSynthesisUtterance | null>(null);

  const stop = () => {
    if (!current.current) return;
    current.current = null;
    window.speechSynthesis.cancel();
    setSpeaking(false);
  };

  useEffect(() => stop, [text]);

  const toggle = () => {
    if (speaking) return stop();
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "ja-JP";
    utterance.onend = utterance.onerror = () => {
      if (current.current !== utterance) return;
      current.current = null;
      setSpeaking(false);
    };
    current.current = utterance;
    setSpeaking(true);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <button
      onClick={toggle}
      className="inline-flex min-h-11 items-center gap-1.5 text-sm text-muted hover:text-accent"
    >
      <Icon name={speaking ? "stop" : "sound"} />
      {speaking ? "音声ガイドを止める" : "音声ガイド"}
    </button>
  );
}
