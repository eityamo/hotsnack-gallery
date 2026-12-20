import { beforeEach, describe, expect, it, vi } from "vitest";

const SITE = "https://hotsnack-gallery.pages.dev";
const work = { id: 1, item_uuid: "a b", name: "長い </script> 名前", price: 1238, genre: "コロッケ", store: "LAWSON", like_count: 0, image: "" };
const where = vi.fn();

vi.mock("@/lib/db", () => ({ getD1Db: async () => ({ select: () => ({ from: () => ({ where }) }) }) }));
// Next のビルド外では cache がないので、そのまま通す
vi.mock("react", async (original) => ({ ...(await original<typeof import("react")>()), cache: <T,>(f: T) => f }));

beforeEach(() => {
  vi.resetAllMocks();
  vi.spyOn(console, "error").mockImplementation(() => {});
  where.mockResolvedValue([work]);
});

const workPage = () => import("@/app/hotsnack/[item_uuid]/page");
const roomPage = () => import("@/app/rooms/[room]/page");

describe("sitemap", () => {
  it("共通ページ、部屋、作品の URL を本番の絶対 URL で並べる", async () => {
    const { default: sitemap } = await import("@/app/sitemap");
    expect((await sitemap()).map((e) => e.url)).toEqual([
      `${SITE}/`, `${SITE}/categories`, `${SITE}/rooms/1`, `${SITE}/hotsnack/a%20b`,
    ]);
  });

  it("D1 を読めないときは、欠けた一覧を返さない", async () => {
    where.mockRejectedValue(new Error("D1"));
    const { default: sitemap } = await import("@/app/sitemap");
    await expect(sitemap()).rejects.toThrow("D1");
  });
});

it("robots は画面の表示に使う API を拒否しない", async () => {
  const { default: robots } = await import("@/app/robots");
  expect(robots()).toEqual({ rules: { userAgent: "*", allow: "/" }, sitemap: `${SITE}/sitemap.xml` });
});

describe("作品ページ", () => {
  const meta = async (item_uuid: string) => (await workPage()).generateMetadata({ params: Promise.resolve({ item_uuid }) });

  it("作品ごとの title、正規 URL、シェア画像を付ける", async () => {
    const m = await meta("a%20b");
    expect(m.title).toContain(`${work.name}（LAWSON）`);
    expect(m.description).toContain("1,238円（税込）");
    expect(m.alternates?.canonical).toBe("/hotsnack/a%20b");
    expect(m.openGraph?.images).toMatchObject([{ url: "/img/og/a%20b.png" }]);
  });

  it("展示していない作品は 404 にする", async () => {
    await expect(meta("none")).rejects.toThrow(/404/);
  });

  it("D1 を読めないときは 404 にしない", async () => {
    where.mockRejectedValue(new Error("D1"));
    await expect(meta("a%20b")).resolves.toEqual({});
  });
});

describe("展示室", () => {
  const meta = async (room: string) => (await roomPage()).generateMetadata({ params: Promise.resolve({ room }) });

  it("部屋ごとの title と正規 URL を付け、ない部屋は 404 にする", async () => {
    const m = await meta("1");
    expect(m.title).toBe("コロッケ・カツの展示室｜ホットスナック美術館");
    expect(m.alternates?.canonical).toBe("/rooms/1");
    await expect(meta("2")).rejects.toThrow(/404/);
  });
});

it("構造化データは、作品名にタグがあっても script を閉じない", async () => {
  const { default: JsonLd } = await import("@/components/JsonLd");
  const html = JsonLd({ data: { name: work.name } }).props.dangerouslySetInnerHTML.__html;
  expect(html).not.toContain("<");
  expect(JSON.parse(html).name).toBe(work.name);
});
