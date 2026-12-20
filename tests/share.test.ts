import { afterEach, describe, expect, it, vi } from "vitest";
import { share, shareContent, xIntentUrl } from "@/lib/share";
import { toCards } from "../scripts/og/works.mjs";

const work = { item_uuid: "l456071_5", name: "からあげクン　レギュラー", store: "LAWSON" };
const SITE = "https://hotsnack-gallery.pages.dev";

describe("シェアの文面", () => {
  it("作品名と店名、作品の URL を入れる", () => {
    expect(shareContent(work)).toEqual({
      text: "からあげクン　レギュラー（LAWSON）を鑑賞しました。#ホットスナック美術館",
      url: `${SITE}/hotsnack/l456071_5`,
    });
  });

  it("作品がなければ今までどおりの文面", () => {
    expect(new URL(xIntentUrl(shareContent())).searchParams.get("text")).toBe(
      `ホットスナックを、美術品として眺めてきました。\n#ホットスナック美術館\n${SITE}/`
    );
  });
});

describe("シェアの開き方", () => {
  afterEach(() => vi.unstubAllGlobals());

  const setup = (coarse: boolean, nativeShare?: () => Promise<void>) => {
    const open = vi.fn();
    vi.stubGlobal("window", { open, matchMedia: () => ({ matches: coarse }) });
    vi.stubGlobal("navigator", { share: nativeShare });
    return open;
  };

  it("スマホでは端末の共有メニューを使う", async () => {
    const native = vi.fn(async () => {});
    const open = setup(true, native);
    await share(work);
    expect(native).toHaveBeenCalledWith(shareContent(work));
    expect(open).not.toHaveBeenCalled();
  });

  it("共有メニューを閉じただけなら X を開かない", async () => {
    const open = setup(true, () => Promise.reject(new DOMException("", "AbortError")));
    await share(work);
    expect(open).not.toHaveBeenCalled();
  });

  it.each([
    ["PC", false, async () => {}],
    ["共有メニューのないスマホ", true, undefined],
    ["共有に失敗したスマホ", true, () => Promise.reject(new DOMException("", "NotAllowedError"))],
  ])("%s では X の投稿画面を開く", async (_name, coarse, native) => {
    const open = setup(coarse, native);
    await share(work);
    expect(open).toHaveBeenCalledWith(xIntentUrl(shareContent(work)), "_blank", "noopener");
  });
});

describe("OGP 画像にする作品", () => {
  const row = { id: "1", item_uuid: "a", name: "長い\\r\\n名前", price: "238", genre: "カツ", store: "LAWSON", status: "0" };

  it("名前と価格は CSV、いいね数は本番の値を使い、非表示の作品と本番だけの作品も含める", () => {
    const live = [
      { id: 1, item_uuid: "a", name: "古い名前", price: 200, genre: "カツ", store: "LAWSON", like_count: 7 },
      { id: 2, item_uuid: "b", name: "新作", price: 150, genre: "カツ", store: "FamilyMart", like_count: 0 },
    ];
    const cards = toCards([row], live);
    expect(cards.map((c) => c.uuid)).toEqual(["a", "b"]);
    expect(cards[0]).toMatchObject({ name: "長い 名前", price: 238, likes: 7 });
  });

  it("本番の値がなくても作れる", () => {
    expect(toCards([row], [])).toHaveLength(1);
  });
});
