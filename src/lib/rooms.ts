export interface Room {
  number: number;
  title: string;
  /** 部屋の入口に掲げる解説文 */
  intro: string;
  wall: string;
  /** 壁の色に合わせた文字色 */
  tone: "light" | "dark";
}

interface RoomPlan extends Omit<Room, "number"> {
  genres: string[];
}

// 順路。部屋番号が票数で変わらないよう、順番は固定する
const PLANS: RoomPlan[] = [
  { genres: ["からあげクン"], title: "からあげクン", wall: "#873d32", tone: "light", intro: "同じ箱、同じまなざし。味だけを変えながら増えていく、小さな群像です。まずは顔ぶれを見比べてください。" },
  { genres: ["フライドチキン"], title: "フライドチキン", wall: "#c79a4b", tone: "dark", intro: "衣の起伏は、光の当たり方で表情を変えます。ひび割れ、焦げ目、こぼれた欠片まで、作品札の向こうに思い描いてください。" },
  { genres: ["からあげ"], title: "からあげ", wall: "#3f5a4c", tone: "light", intro: "ひとつとして同じ形がありません。塩か、醤油か。長く続く問いを、かたまりのまま展示します。" },
  { genres: ["焼き鳥"], title: "焼き鳥", wall: "#33475a", tone: "light", intro: "一本の串がつくる、まっすぐな構図。タレの照りと塩の静けさが向かい合う部屋です。" },
  { genres: ["フランク"], title: "フランクとアメリカンドッグ", wall: "#9c5036", tone: "light", intro: "棒に刺さっている。それだけで、人は少し子どもに戻ります。手に持つことを前提にした造形を想像してみてください。" },
  { genres: ["コロッケ"], title: "コロッケ", wall: "#dcd6c6", tone: "dark", intro: "外は平らで、何も語りません。大切なことはすべて中に包まれています。断面を想像しながらご鑑賞ください。" },
  { genres: ["カツ"], title: "カツとメンチ", wall: "#5a4a62", tone: "light", intro: "厚みという、ごまかしのきかない主題。きつね色の面積を、心ゆくまで思い描いてください。" },
  { genres: ["ポテト", "フライドポテト"], title: "ポテト", wall: "#d3bb78", tone: "dark", intro: "主役になれるのに、いつも隣にいる。じゃがいもが見せる、形の幅広さを集めました。" },
  { genres: ["揚げ物"], title: "海と畑の揚げもの", wall: "#4b6370", tone: "light", intro: "衣をまとえば、みな同じ棚に並びます。題名から、輪郭と中身を思い描いてみてください。" },
  { genres: ["中華まん"], title: "中華まん", wall: "#e6e3da", tone: "dark", intro: "白さと丸みだけで成り立つ、静かな部屋です。湯気は展示していません。思い出しながらご覧ください。" },
  { genres: ["デザート"], title: "甘いもの", wall: "#cfa39d", tone: "dark", intro: "レジ横で最後に目が合う、予定外の一品。順路の終わり近くに置いたのは、そのためです。" },
  { genres: ["変わり種"], title: "分類できないもの", wall: "#2e5b5f", tone: "light", intro: "どの部屋にも収まらなかった作品たちです。収まらないことは、欠点ではありません。" },
];

interface Work {
  id: number;
  genre: string | null;
  like_count: number;
}

/** 作品を順路どおりの部屋に分ける。部屋の中はいいねの多い順、同数なら id 順。 */
export function arrangeRooms<T extends Work>(works: T[]): (Room & { works: T[] })[] {
  const planned = new Set(PLANS.flatMap((p) => p.genres));
  const others = [...new Set(works.map((w) => w.genre || "その他").filter((g) => !planned.has(g)))].sort();
  const plans: RoomPlan[] = [
    ...PLANS,
    ...others.map((g) => ({ genres: [g], title: g, wall: "#6b6459", tone: "light" as const, intro: "新しく加わった作品の部屋です。" })),
  ];
  return plans
    .map(({ genres, ...room }) => ({
      ...room,
      works: works
        .filter((w) => genres.includes(w.genre || "その他"))
        .sort((a, b) => b.like_count - a.like_count || a.id - b.id),
    }))
    .filter((room) => room.works.length > 0)
    .map((room, i) => ({ ...room, number: i + 1 }));
}

/** 館内図での位置。3列で折り返し、隣の番号が必ず隣の部屋になるように置く。 */
export function mapPosition(index: number) {
  const row = Math.floor(index / 3);
  const offset = index % 3;
  return { row, column: row % 2 === 0 ? offset : 2 - offset };
}
