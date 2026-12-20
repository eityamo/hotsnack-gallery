import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/share";

// 検索エンジンも画面の表示に /api/v1/hotsnacks を使うので、/api/ は拒否しない
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, sitemap: `${SITE_URL}/sitemap.xml` };
}
