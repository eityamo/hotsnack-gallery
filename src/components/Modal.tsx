"use client";

import { useEffect, useRef, useState } from "react";
import Icon from "./Icon";

interface LeafletProps {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  className?: string;
}

/**
 * 館内で配る印刷物。たたまれた紙が開くように現れ、たたんで閉じる。
 * 表示したいときだけマウントする。
 */
export default function Modal({ title, onClose, children, className = "max-w-3xl" }: LeafletProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const [folding, setFolding] = useState(false);

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  useEffect(() => {
    if (!folding) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = setTimeout(onClose, reduced ? 0 : 220);
    return () => clearTimeout(timer);
  }, [folding, onClose]);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      className={`leaflet ${folding ? "leaflet--folding" : ""} ${className}`}
      onCancel={(e) => {
        e.preventDefault();
        setFolding(true);
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) setFolding(true);
      }}
    >
      <div className="leaflet__paper">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-paper py-2 pl-5 pr-2 md:pl-8">
          <h2 className="font-mincho text-xl">{title}</h2>
          <button onClick={() => setFolding(true)} aria-label="閉じる" className="grid h-11 w-11 place-items-center hover:text-accent">
            <Icon name="close" />
          </button>
        </div>
        <div className="p-5 md:p-8">{children}</div>
      </div>
    </dialog>
  );
}
