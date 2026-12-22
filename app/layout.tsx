import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import Script from "next/script";
import "@fontsource/cormorant-garamond/latin-400.css";
import "@fontsource/cormorant-garamond/latin-400-italic.css";
import "@fontsource/cormorant-garamond/latin-500.css";
import "./globals.css";
import { name, price } from "@/data/project";
import { publicationOrigin } from "@/data/publication";
const manrope = localFont({
  src: "../node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2",
  weight: "200 800",
  variable: "--manrope",
  display: "swap",
});
const title = name + " by Sugam | 3 & 4 BHK Flats, Sector V Kolkata";
const description =
  "Luxury 3 & 4 BHK flats at Crown at Aquaview by Sugam, near Salt Lake Sector V, Kolkata. From " +
  price +
  " incl. GST & parking. Sky Club & infinity pool.";
const domain = publicationOrigin();
export const viewport: Viewport = {
  themeColor: "#0b2a36",
};
export const metadata: Metadata = {
  title,
  description,
  applicationName: name,
  keywords: [
    "Crown at Aquaview",
    "Sugam Crown",
    "Crown by Sugam Homes",
    "flats near Sector V Kolkata",
    "3 BHK flats in Salt Lake Sector V",
    "4 BHK flats in Kolkata",
    "luxury apartments in Kolkata",
    "flats in Mahisbathan",
    "flats near New Town Kolkata",
    "East Kolkata Wetlands apartments",
    "Sugam Homes new project",
    "Diamond Group Kolkata",
    "Purti Homes Kolkata",
  ],
  category: "Real Estate",
  creator: "Dishan Webwing",
  publisher: "Sugam Homes",
  formatDetection: { telephone: false },
  icons: { icon: "/media/Crown-W-logo.png", apple: "/media/Crown-W-logo.png" },
  ...(domain
    ? {
        metadataBase: new URL(domain),
        alternates: { canonical: domain + "/" },
        robots: {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
            "max-snippet": -1,
            "max-video-preview": -1,
          },
        },
      }
    : { robots: { index: false, follow: false } }),
  ...(process.env.NEXT_PUBLIC_GSC_VERIFICATION
    ? { verification: { google: process.env.NEXT_PUBLIC_GSC_VERIFICATION } }
    : {}),
  other: {
    "geo.region": "IN-WB",
    "geo.placename": "Mahisbathan, Kolkata",
    "geo.position": "22.5695874;88.4510268",
    ICBM: "22.5695874, 88.4510268",
  },
  openGraph: {
    type: "website",
    title,
    description,
    locale: "en_IN",
    siteName: name,
    ...(domain
      ? {
          url: domain + "/",
          images: [
            {
              url: domain + "/share.jpg",
              width: 1200,
              height: 630,
              alt: name + " towers beside the East Kolkata Wetlands",
            },
          ],
        }
      : {}),
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    ...(domain ? { images: [domain + "/share.jpg"] } : {}),
  },
};
// Google tag (Analytics via Google Tag Manager). Loads on the live site only.
const googleTag = process.env.NEXT_PUBLIC_GTM_ID?.trim() || "GTM-N54RQ4NS";
export default function Root({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" className={manrope.variable}>
      <head>
        {domain && /^G(TM)?-[A-Z0-9]+$/.test(googleTag) && (
          <>
            <Script
              id="google-tag"
              strategy="afterInteractive"
              src={"https://www.googletagmanager.com/gtm.js?id=" + googleTag}
            />
            <Script id="google-tag-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());`}
            </Script>
          </>
        )}
        <link
          rel="preload"
          as="image"
          href="/media/skyline.svg"
          fetchPriority="high"
          crossOrigin="anonymous"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
