"use client";

import { useEffect, useRef } from "react";
import Icon from "./Icon";

interface ModalProps {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  className?: string;
}

/** 表示したいときだけマウントする。Esc・背景のクリック・閉じるボタンで閉じる。 */
export default function Modal({ title, onClose, children, className = "max-w-3xl" }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      className={`modal ${className}`}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-wall py-2 pl-5 pr-2 md:pl-8">
        <h2 className="font-mincho text-lg font-semibold">{title}</h2>
        <button onClick={onClose} aria-label="閉じる" className="grid h-11 w-11 place-items-center hover:text-accent">
          <Icon name="close" />
        </button>
      </div>
      <div className="p-5 md:p-8">{children}</div>
    </dialog>
  );
}
