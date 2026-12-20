import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { describe, expect, it } from "vitest";
import PictureFrame from "@/components/PictureFrame";
import { cardName, ownImage } from "@/lib/artwork";

const work = { name: "大きな　イカフライ", store: "LAWSON", price: 1490, image: "https://www.lawson.co.jp/a.png" };
const render = (image: string) => renderToStaticMarkup(createElement(PictureFrame, { work: { ...work, image } }));

describe("額の中身", () => {
  it("自前の写真だけを画像として使う", () => {
    expect(ownImage("/img/works/a.webp")).toBe("/img/works/a.webp");
    for (const url of [work.image, "//www.lawson.co.jp/img/works/a.png", "", null]) expect(ownImage(url)).toBeNull();
  });

  it("写真があれば写真、なければ名前と店名と価格の作品札を出す", () => {
    expect(render("/img/works/a.webp")).toContain('<img src="/img/works/a.webp"');
    const card = render(work.image);
    expect(card).not.toMatch(/<img|lawson\.co\.jp/);
    for (const text of ["大きな", "イカフライ", "LAWSON", "1,490円"]) expect(card).toContain(text);
  });

  it("名前は空白で改行し、長い名前ほど小さくする", () => {
    expect(cardName(work.name).lines).toEqual(["大きな", "イカフライ"]);
    expect(cardName("北海道産きたあかりの 牛肉コロッケ").size).toBeLessThan(cardName("ファミチキ").size);
  });
});

it("47作品を非表示にする SQL は、対象だけを変え、いいね数を残す", () => {
  const read = (path: string) => readFileSync(new URL(`../seed/${path}`, import.meta.url), "utf-8");
  const sql = read("updates/2026-12-20-hide-47-works.sql");
  const uuids = [...sql.matchAll(/^ {2}'([^']+)'/gm)].map((m) => m[1]);
  expect(new Set(uuids).size).toBe(47);

  const db = new DatabaseSync(":memory:");
  db.exec(read("schema.sql"));
  const insert = db.prepare(
    "INSERT INTO hotsnacks (item_uuid, name, price, description, image, store, country, like_count, created_at, updated_at) VALUES (?, '', 1, '', '', '', '', 7, '', '')"
  );
  for (const uuid of [...uuids, "l456071_5"]) insert.run(uuid);
  db.exec(sql);
  expect(db.prepare("SELECT item_uuid FROM hotsnacks WHERE status = 1").all()).toEqual([{ item_uuid: "l456071_5" }]);
  expect(db.prepare("SELECT SUM(like_count) AS n FROM hotsnacks").get()).toEqual({ n: 48 * 7 });
});
