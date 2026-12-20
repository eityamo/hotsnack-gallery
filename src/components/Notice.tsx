"use client";

import { useCollection } from "./Collection";

/** 作品の準備中・読み込み失敗を、壁の掲示として出す。 */
export default function Notice() {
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
          <p className="font-mincho text-lg">作品を掛けています…</p>
        )}
      </div>
    </div>
  );
}
