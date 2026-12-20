import EntranceView from "@/components/EntranceView";
import JsonLd from "@/components/JsonLd";
import { pageMetadata, websiteJsonLd } from "@/lib/metadata";
import { SITE_NAME, SITE_SUMMARY } from "@/lib/share";

export const metadata = pageMetadata({
  title: `${SITE_NAME}｜コンビニのホットスナックをじっくり鑑賞`,
  description: `${SITE_SUMMARY}からあげ、チキン、コロッケ、フランクなどを部屋ごとに見比べて、気に入った作品にいいねできます。`,
  path: "/",
});

export default function Page() {
  return (
    <>
      <JsonLd data={websiteJsonLd} />
      <EntranceView />
    </>
  );
}
