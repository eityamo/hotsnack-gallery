import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Lusitana } from "next/font/google";
import "./globals.css";
import SiteNavigation from "@/components/SiteNavigation";

const lusitana = Lusitana({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-lusitana",
});

export const metadata: Metadata = {
  title: "ホットスナック美術館",
  description:
    "コンビニのホットスナックがじっくり選べないという問題を解決するアプリ。コンビニ3社のホットスナックを閲覧できます。",
  openGraph: {
    title: "ホットスナック美術館",
    description:
      "コンビニのホットスナックがじっくり選べないという問題を解決するアプリ",
    images: ["/img/ogp.jpeg"],
  },
  twitter: {
    card: "summary_large_image",
    title: "ホットスナック美術館",
    images: ["/img/ogp.jpeg"],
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
    <html lang="ja" className={lusitana.variable}>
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
      <body className="flex min-h-dvh flex-col">
        <header className="sticky top-0 z-40 border-b border-line bg-paper">
          <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-5 md:h-16 md:px-8">
            <Link href="/" className="font-[family-name:var(--font-lusitana)] text-lg font-bold tracking-wide">
              HOTSNACK GALLERY
            </Link>
            <SiteNavigation placement="header" />
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-5 pb-28 pt-8 md:px-8 md:pb-20 md:pt-12">
          {children}
        </main>

        <SiteNavigation placement="bottom" />
      </body>
    </html>
  );
}
