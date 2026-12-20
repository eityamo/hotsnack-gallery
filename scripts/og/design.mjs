// OGP 画像の絵柄。文字と額縁だけで描く (公式サイトの商品画像は規約に配慮して使わない)
export const SIZE = { width: 1200, height: 630 };

const INK = "#24211d";
const MUTED = "#645e53";
const ACCENT = "#b02e22";

const h = (style, ...children) => ({
  type: "div",
  key: null,
  props: { style: { display: "flex", ...style }, children: children.length === 1 ? children[0] : children },
});

/** 名前の長さに合わせた文字の大きさ。長い名前も3行までに収める。 */
export function nameSize(name) {
  const longest = Math.max(...name.split(/\s+/).map((s) => s.length));
  if (name.length <= 8) return 88;
  if (name.length <= 16 && longest <= 12) return 72;
  return name.length <= 26 ? 60 : 50;
}

/** 暗い壁、スポットライト、金の額縁、台紙。台紙の色は展示室の壁の色。ぼかし影は描画が3倍遅くなるので使わない。 */
function framed(wall, ...children) {
  return h(
    {
      width: "100%",
      height: "100%",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: "Shippori Mincho",
      color: INK,
      backgroundColor: "#1b1714",
      backgroundImage: "radial-gradient(circle at 50% 35%, #6b5a44 0%, #352b22 50%, #1b1714 100%)",
    },
    h(
      {
        width: 1136,
        height: 570,
        padding: 22,
        backgroundImage: "linear-gradient(135deg, #f3dc9a 0%, #b98a35 28%, #8a6220 52%, #d9b25c 78%, #7d5719 100%)",
        borderBottom: "4px solid #4a330d",
      },
      h(
        { flex: 1, padding: 5, backgroundColor: "#5d4115" },
        h(
          { flex: 1, padding: 20, backgroundColor: wall },
          h(
            {
              flex: 1,
              flexDirection: "column",
              justifyContent: "space-between",
              padding: "28px 48px 24px",
              backgroundColor: "#fffefb",
              border: "2px solid rgba(0,0,0,0.3)",
            },
            ...children
          )
        )
      )
    )
  );
}

const brand = () =>
  h(
    { justifyContent: "space-between", alignItems: "center", borderTop: "2px solid #d9d5c9", paddingTop: 14 },
    h({ fontSize: 34 }, "ホットスナック美術館"),
    h({ fontSize: 22, color: MUTED, letterSpacing: 3 }, "HOTSNACK GALLERY")
  );

/** 作品札。likes が分からないときと0のときは、数の代わりに受付中と書く。 */
export function workCard({ name, store, price, likes, room, wall }) {
  return framed(
    wall,
    h(
      { flexDirection: "column" },
      h({ fontSize: 26, color: MUTED }, `展示室「${room}」`),
      h(
        { flexWrap: "wrap", columnGap: 26, marginTop: 8, fontSize: nameSize(name), lineHeight: 1.22 },
        ...name.split(/\s+/).filter(Boolean).map((part) => h({}, part))
      )
    ),
    h(
      { flexDirection: "column" },
      h(
        { justifyContent: "space-between", alignItems: "flex-end", marginBottom: 16 },
        h(
          { flexDirection: "column" },
          h({ fontSize: 32 }, store),
          h({ alignItems: "baseline", fontSize: 46 }, `${price.toLocaleString("ja-JP")}円`, h({ fontSize: 24, marginLeft: 8, color: MUTED }, "（税込）"))
        ),
        h(
          { alignItems: "baseline", padding: "6px 24px 10px", border: `4px solid ${ACCENT}`, color: ACCENT },
          h({ fontSize: 28 }, "いいね"),
          h({ fontSize: likes ? 52 : 28, marginLeft: 12 }, likes ? likes.toLocaleString("ja-JP") : "受付中")
        )
      ),
      brand()
    )
  );
}

/** トップや一覧で使う、サイト共通の画像 */
export function siteCard() {
  return framed(
    "#873d32",
    h(
      { flexDirection: "column", marginTop: 34 },
      h({ fontSize: 90, lineHeight: 1.25, whiteSpace: "nowrap" }, "ホットスナック美術館"),
      h({ fontSize: 36, marginTop: 22 }, "コンビニのホットスナックを、美術品として眺める。")
    ),
    h(
      { justifyContent: "space-between", alignItems: "center", borderTop: "2px solid #d9d5c9", paddingTop: 14 },
      h({ fontSize: 28, color: MUTED }, "入館無料・年中無休"),
      h({ fontSize: 22, color: MUTED, letterSpacing: 3 }, "HOTSNACK GALLERY")
    )
  );
}
