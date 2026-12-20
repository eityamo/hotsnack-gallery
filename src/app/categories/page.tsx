import JsonLd from "@/components/JsonLd";
import MasterpiecesView from "@/components/MasterpiecesView";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/metadata";
import { SITE_NAME } from "@/lib/share";

export const metadata = pageMetadata({
  title: `名品選｜${SITE_NAME}`,
  description: "来館者のいいねが多いコンビニのホットスナックを、10点まで掲げるランキングです。",
  path: "/categories",
});

export default function Page() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "名品選", path: "/categories" }])} />
      <MasterpiecesView />
    </>
  );
}
