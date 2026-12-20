/** 自分で撮った写真の置き場所。ここにあるものだけを表示に使う。 */
const OWN_IMAGES = "/img/works/";

/** 自前の写真があればその URL を返す。公式サイトの画像は表示しないので、外部の URL は null にする。 */
export const ownImage = (image: string | null | undefined) => (image?.startsWith(OWN_IMAGES) ? image : null);

/** 作品札に書く名前。空白の位置で改行し、一番長い行が収まる大きさにする (札の幅に対する %)。 */
export function cardName(name: string) {
  const lines = name.replace(/\\r\\n/g, " ").split(/\s+/).filter(Boolean);
  const longest = Math.max(1, ...lines.map((line) => [...line].length));
  return { lines, size: Math.min(13, 76 / longest, 32 / Math.max(1, lines.length)) };
}
