import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Jost } from "next/font/google";
import { wedding, coupleNames } from "@/content/wedding";
import { formatLongDate } from "@/lib/format";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const jost = Jost({
  subsets: ["latin"],
  weight: ["300", "400", "500"],
  variable: "--font-jost",
  display: "swap",
});

const dateLine = formatLongDate(wedding.weddingDate);
const description = `${wedding.couple.first.fullName} and ${wedding.couple.second.fullName} are getting married on ${dateLine} in ${wedding.locationLine}. ${wedding.tagline}.`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: {
    default: `${coupleNames} · ${dateLine}`,
    template: `%s · ${coupleNames}`,
  },
  description,
  openGraph: {
    type: "website",
    title: `${coupleNames} are getting married`,
    description,
    siteName: `${coupleNames} — Our Wedding`,
    locale: "en_NG",
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: `${coupleNames} — ${dateLine}` }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${coupleNames} are getting married`,
    description,
    images: ["/og.jpg"],
  },
  // A private celebration: kept out of search results unless ALLOW_INDEXING=true.
  robots: process.env.ALLOW_INDEXING === "true" ? { index: true, follow: true } : { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#3e0f1b",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-NG" className={`${cormorant.variable} ${jost.variable}`}>
      <body>{children}</body>
    </html>
  );
}
