"use client";

import { useCollection } from "./Collection";

/** 作品の準備中・読み込み失敗を、壁の掲示として出す。title と text は、作品がそろう前に見せる見出しと説明。 */
export default function Notice({ title, text }: { title?: string; text?: string }) {
  const { status, reload } = useCollection();
  return (
    <div className="scene grid place-items-center px-5" style={{ "--wall": "#e6e3da" } as React.CSSProperties}>
      <div className="placard max-w-sm p-6 text-center" role="status">
        {status === "error" ? (
          <>
            <p className="font-mincho text-xl">ただいま開けられません</p>
            <p className="mt-2 text-sm">作品を読み込めませんでした。通信を確かめて、もう一度お試しください。</p>
            <button className="btn mt-5" onClick={reload}>
              もう一度開ける
            </button>
          </>
        ) : (
          <>
            {title && <h1 className="work-name font-mincho text-xl">{title}</h1>}
            {text && <p className="mt-2 text-sm">{text}</p>}
            <p className={title ? "mt-4 text-sm text-muted" : "font-mincho text-lg"}>作品を掛けています…</p>
          </>
        )}
      </div>
    </div>
  );
}
