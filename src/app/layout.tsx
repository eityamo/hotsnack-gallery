import type { Metadata, Viewport } from "next";
import { Lusitana, Shippori_Mincho } from "next/font/google";
import "./globals.css";
import { CollectionProvider } from "@/components/Collection";
import SiteNavigation from "@/components/SiteNavigation";
import { WalkLink, WalkProvider } from "@/components/Walk";
import { SITE_NAME, SITE_SUMMARY, SITE_URL } from "@/lib/share";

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

// 各ページの title や正規 URL は pageMetadata で付ける
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_NAME,
  description: SITE_SUMMARY,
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
