import { parse } from "node-html-parser";
import { taxIncludedPrice, textOf } from "../parse.mjs";

const BASE = "https://www.sej.co.jp";

export const store = "セブン-イレブン";
export const pages = [
  { url: `${BASE}/products/a/cat/090030010000000/1/l100/`, category: "揚げ物" },
  { url: `${BASE}/products/a/cat/090030020000000/1/l100/`, category: "揚げ物" },
  { url: `${BASE}/products/a/chukaman/1/l100/`, category: "中華まん" },
];

export function parseProducts(html, category) {
  const root = parse(html);
  if (root.querySelector(".pager_num a")) throw new Error("セブン-イレブン: 一覧が2ページ以上あります");
  return root.querySelectorAll(".list_inner").map((el) => {
    const link = el.querySelector(".item_ttl a");
    const href = link?.getAttribute("href") ?? "";
    return {
      code: href.match(/\/item\/(\w+)\//)?.[1] ?? "",
      name: textOf(link),
      price: taxIncludedPrice(textOf(el.querySelector(".item_price"))),
      region: textOf(el.querySelector(".item_region")).replace(/^販売地域：/, ""),
      url: new URL(href, BASE).href,
      category,
    };
  });
}
