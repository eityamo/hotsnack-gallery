/** 要素の文字列を、連続する空白をまとめて返す。 */
export const textOf = (node) => (node?.text ?? "").replace(/\s+/g, " ").trim();

/** 「税込」の価格を円単位の整数で返す（小数は四捨五入）。読めなければ null。 */
export function taxIncludedPrice(text) {
  const m = text.match(/税込\s*([\d,]+(?:\.\d+)?)\s*円/) ?? text.match(/([\d,]+)\s*円\s*[(（]税込[)）]/);
  return m ? Math.round(Number(m[1].replace(/,/g, ""))) : null;
}
