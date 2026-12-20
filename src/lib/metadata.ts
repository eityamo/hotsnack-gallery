import type { Metadata } from "next";
import { SITE_NAME, SITE_SUMMARY, SITE_URL } from "./share";

interface PageInfo {
  title: string;
  description: string;
  path: string;
  type?: "website" | "article";
  image?: { url: string; width: number; height: number; alt: string };
}

const SITE_IMAGE = { url: "/img/og/site.png", width: 1200, height: 630, alt: SITE_NAME };

/** 検索結果とシェアに使うメタ情報。正規 URL と OGP を必ずそろえる。 */
export function pageMetadata({ title, description, path, type = "website", image = SITE_IMAGE }: PageInfo): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { type, siteName: SITE_NAME, locale: "ja_JP", title, description, url: path, images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: SITE_NAME,
  alternateName: "HOTSNACK GALLERY",
  url: `${SITE_URL}/`,
  description: SITE_SUMMARY,
  inLanguage: "ja",
};

/** 入口からの道順。最初の「入口」は自動で付く。 */
export function breadcrumbJsonLd(steps: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ name: SITE_NAME, path: "/" }, ...steps].map(({ name, path }, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name,
      item: SITE_URL + path,
    })),
  };
}
