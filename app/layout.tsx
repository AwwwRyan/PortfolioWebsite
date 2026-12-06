import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Bricolage_Grotesque, Doto, Instrument_Sans, Martian_Mono } from "next/font/google";
import localFont from "next/font/local";
import { site } from "@/src/content";
import { Footer } from "@/src/components/Footer";
import { Nav } from "@/src/components/Nav";
import { PageTransition } from "@/src/components/PageTransition";
import { PathToast } from "@/src/components/CopyPath";
import { Rail } from "@/src/components/Rail";
import { siteUrl } from "@/src/lib/url";
import { themeScript } from "@/src/lib/theme";
import "./globals.css";

// Variable fonts: one file per family instead of one per weight (mobile LCP).
const bricolage = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-bricolage" });
const instrument = Instrument_Sans({ subsets: ["latin"], variable: "--font-instrument", preload: false });
const martian = Martian_Mono({ subsets: ["latin"], variable: "--font-martian" });
const doto = Doto({ subsets: ["latin"], weight: ["900"], variable: "--font-doto", preload: false });
// Only for the [as] mark: the footer rebuilds it block by block from this font's pixel grid.
// Self-hosted (Latin subset, SIL OFL): next/font/google has no fallback metrics for it and warns on every request.
const pixel = localFont({ src: "./fonts/GeistPixel-Latin.woff2", weight: "400", variable: "--font-pixel", adjustFontFallback: false });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: `${site.name} — ${site.role}`, template: `%s — ${site.name}` },
  description: site.intro,
  alternates: { canonical: "/" },
  openGraph: { type: "website", siteName: site.name, title: `${site.name} — ${site.role}`, description: site.intro },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#eef0f7" },
    { media: "(prefers-color-scheme: dark)", color: "#131312" },
  ],
};

const personLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  jobTitle: site.role,
  description: site.intro,
  url: siteUrl,
  email: `mailto:${site.email}`,
  address: { "@type": "PostalAddress", addressLocality: site.location.split(",")[0], addressCountry: "IN" },
  sameAs: [site.links.github, site.links.linkedin],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${bricolage.variable} ${instrument.variable} ${martian.variable} ${doto.variable} ${pixel.variable}`}
      suppressHydrationWarning // data-theme is set by the head script before React hydrates
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personLd).replace(/</g, "\\u003c") }}
        />
      </head>
      <body id="top" suppressHydrationWarning>
        <a className="skip" href="#main">
          Skip to content
        </a>
        <Nav />
        <main id="main">{children}</main>
        <Footer />
        <Suspense fallback={null}>
          <Rail />
          <PageTransition />
          <PathToast />
        </Suspense>
      </body>
    </html>
  );
}
