import { parse } from "node-html-parser";
import { taxIncludedPrice, textOf } from "../parse.mjs";

const BASE = "https://www.lawson.co.jp";

export const store = "LAWSON";
export const pages = [
  { url: `${BASE}/recommend/original/fry/`, category: "揚げ物" },
  { url: `${BASE}/recommend/original/chukaman/`, category: "中華まん" },
];

export function parseProducts(html, category) {
  return parse(html)
    .querySelectorAll(".productList li")
    .filter((el) => el.querySelector(".ttl"))
    // 店頭価格ではないデリバリー専用の商品は対象外
    .filter((el) => !textOf(el.querySelector(".price")).includes("デリバリー"))
    .map((el) => ({
      // 商品コードは画像のファイル名にだけ現れる（末尾の _8 などは画像の版数）
      code: el.querySelector(".img img")?.getAttribute("src")?.match(/\/(\w+?)(?:_\d+)?\.\w+$/)?.[1] ?? "",
      name: textOf(el.querySelector(".ttl")),
      price: taxIncludedPrice(textOf(el.querySelector(".price"))),
      region: "",
      url: new URL(el.querySelector("a")?.getAttribute("href") ?? "", BASE).href,
      category,
    }));
}
