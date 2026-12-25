import type { Metadata, Viewport } from "next";

import { Analytics } from "@/components/layout/analytics";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { ThemeScript } from "@/components/layout/theme-script";
import { DynamicFavicon } from "@/components/layout/dynamic-favicon";
import { accentStyleTag, siteAccent } from "@/lib/brand";
import { getLatestIssue } from "@/lib/content";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { fontVariables } from "@/lib/fonts";
import { ogImage, ogImageEntry } from "@/lib/seo";
import { FEED_PATH, SITE } from "@/lib/site";

import "./globals.css";
import "katex/dist/katex.min.css";

const defaultOg = ogImageEntry(ogImage.default());

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.name}`,
    template: `%s | ${SITE.shortName}`,
  },
  description: SITE.description,
  applicationName: SITE.name,
  openGraph: {
    type: "website",
    locale: SITE.locale,
    siteName: SITE.name,
    title: SITE.name,
    description: SITE.description,
    url: SITE.url,
    images: [defaultOg],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE.name,
    description: SITE.description,
    images: [defaultOg.url],
  },
  alternates: { types: { "application/rss+xml": FEED_PATH } },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/img/favicon.ico", sizes: "any" },
    ],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { color: "#12151c" },
    { media: "(prefers-color-scheme: light)", color: "#e8ebf2" },
    { media: "(prefers-color-scheme: dark)", color: "#12151c" },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="fa"
      dir="rtl"
      suppressHydrationWarning
      className={`${fontVariables} dark`}
    >
      <head>
        <ThemeScript />
        {/* The accent is taken from the newest issue at build time, so the
            whole site carries the colour of the current cover. */}
        <style
          dangerouslySetInnerHTML={{ __html: accentStyleTag(siteAccent()) }}
        />
      </head>
      <body className="min-h-dvh antialiased">
        <TooltipProvider>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:start-2 focus:z-[100] focus:rounded-md focus:bg-background focus:px-3 focus:py-2 focus:ring-2 focus:ring-ring"
          >
            رفتن به محتوا
          </a>
          <Header binary={getLatestIssue()?.number} />
          <div id="main">{children}</div>
          <Footer />
        </TooltipProvider>
        <Toaster />
        <DynamicFavicon />
        <Analytics />
      </body>
    </html>
  );
}
