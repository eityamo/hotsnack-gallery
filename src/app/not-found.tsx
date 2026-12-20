import type { Metadata } from "next";
import PictureFrame from "@/components/PictureFrame";
import { WalkLink } from "@/components/Walk";
import { SITE_NAME } from "@/lib/share";

export const metadata: Metadata = { title: `展示が見つかりません｜${SITE_NAME}` };

export default function NotFound() {
  return (
    <div className="page text-center">
      <div className="mx-auto max-w-xs">
        <PictureFrame />
      </div>
      <h1 className="work-name mt-8 font-mincho text-2xl">この展示は、いまご覧いただけません</h1>
      <p className="mt-3 text-[0.9375rem]">展示を終えたか、URL が変わった可能性があります。</p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <WalkLink href="/rooms/1" step="enter" className="btn btn--primary">
          第1室から見る
        </WalkLink>
        <WalkLink href="/" step="back" className="btn">
          入口へ
        </WalkLink>
      </div>
    </div>
  );
}
