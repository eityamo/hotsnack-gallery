import { parse } from "node-html-parser";
import { taxIncludedPrice, textOf } from "../parse.mjs";

const BASE = "https://www.family.co.jp";

export const store = "FamilyMart";
export const pages = [
  { url: `${BASE}/goods/friedfoods.html`, category: "揚げ物" },
  { url: `${BASE}/goods/chukaman.html`, category: "中華まん" },
];

export function parseProducts(html, category) {
  return parse(html).querySelectorAll(".js-goods-inner .ly-mod-infoset3").map((el) => {
    const href = el.querySelector("a")?.getAttribute("href") ?? "";
    return {
      code: href.match(/\/(\w+)\.html$/)?.[1] ?? "",
      name: textOf(el.querySelector(".ly-mod-infoset3-name")),
      price: taxIncludedPrice(textOf(el.querySelector(".ly-mod-infoset3-price"))),
      region: textOf(el.querySelector(".ly-mod-infoset3-notes")).replace(/^発売地域：/, ""),
      url: new URL(href, BASE).href,
      category,
    };
  });
}
