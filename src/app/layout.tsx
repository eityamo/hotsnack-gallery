import type { Metadata, Viewport } from "next";
import { Lusitana, Shippori_Mincho } from "next/font/google";
import "./globals.css";
import { CollectionProvider } from "@/components/Collection";
import SiteNavigation from "@/components/SiteNavigation";
import { WalkLink, WalkProvider } from "@/components/Walk";
import { SITE_URL } from "@/lib/share";

const lusitana = Lusitana({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-lusitana",
});

// 日本語は字形が多いので、使う分だけをブラウザに読み込ませる
const shippori = Shippori_Mincho({
  weight: "600",
  preload: false,
  variable: "--font-shippori",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "ホットスナック美術館",
  description:
    "コンビニのホットスナックがじっくり選べないという問題を解決するアプリ。コンビニ3社のホットスナックを閲覧できます。",
  openGraph: {
    title: "ホットスナック美術館",
    description:
      "コンビニのホットスナックがじっくり選べないという問題を解決するアプリ",
    images: ["/img/og/site.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "ホットスナック美術館",
    images: ["/img/og/site.png"],
  },
};

export const viewport: Viewport = {
  themeColor: "#fffefb",
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" className={`${lusitana.variable} ${shippori.variable}`}>
      <head>
        {process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID && (
          <>
            <script
              async
              src={`https://www.googletagmanager.com/gtag/js?id=${process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID}`}
            />
            <script
              dangerouslySetInnerHTML={{
                __html: `
                  window.dataLayer = window.dataLayer || [];
                  function gtag(){dataLayer.push(arguments);}
                  gtag('js', new Date());
                  gtag('config', '${process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID}');
                `,
              }}
            />
          </>
        )}
      </head>
      <body>
        <CollectionProvider>
          <WalkProvider>
            <header className="site-header">
              <WalkLink href="/" step="back" className="font-[family-name:var(--font-lusitana)] text-lg font-bold tracking-wide">
                HOTSNACK GALLERY
              </WalkLink>
              <SiteNavigation />
            </header>
            <main>{children}</main>
          </WalkProvider>
        </CollectionProvider>
      </body>
    </html>
  );
}
