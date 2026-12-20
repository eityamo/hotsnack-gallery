/** 本番の URL。OGP と正規 URL、シェアに使う。 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://hotsnack-gallery.pages.dev").replace(/\/+$/, "");

export const SITE_NAME = "ホットスナック美術館";

/** 何のサービスかを一文で伝える。トップ、作品の前、検索結果の説明に使う。 */
export const SITE_SUMMARY = "コンビニのホットスナックを、美術品に見立てて眺める無料の美術館です。";

interface SharedWork {
  item_uuid: string;
  name: string;
  store: string;
}

export const workPath = (uuid: string) => `/hotsnack/${encodeURIComponent(uuid)}`;

export const workImagePath = (uuid: string) => `/img/og/${encodeURIComponent(uuid)}.png`;

/** シェアの文面と URL。作品がなければ美術館全体の紹介にする。 */
export function shareContent(work?: SharedWork) {
  return work
    ? { text: `${work.name}（${work.store}）を鑑賞しました。#ホットスナック美術館`, url: SITE_URL + workPath(work.item_uuid) }
    : { text: "ホットスナックを、美術品として眺めてきました。\n#ホットスナック美術館", url: `${SITE_URL}/` };
}

export const xIntentUrl = ({ text, url }: { text: string; url: string }) =>
  `https://twitter.com/intent/tweet?text=${encodeURIComponent(`${text}\n${url}`)}`;

/** スマホでは端末の共有メニュー、使えなければ X の投稿画面を開く。 */
export async function share(work?: SharedWork) {
  const content = shareContent(work);
  if (typeof navigator.share === "function" && window.matchMedia("(pointer: coarse)").matches) {
    try {
      await navigator.share(content);
      return;
    } catch (e) {
      // 利用者が閉じただけなら何もしない
      if (e instanceof DOMException && e.name === "AbortError") return;
    }
  }
  window.open(xIntentUrl(content), "_blank", "noopener");
}
