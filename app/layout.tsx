import type { Metadata } from "next";
import "@fontsource-variable/manrope";
import "@fontsource/cormorant-garamond/latin-400.css";
import "@fontsource/cormorant-garamond/latin-400-italic.css";
import "@fontsource/cormorant-garamond/latin-500.css";
import "./globals.css";
import { name, price, location } from "@/data/project";
import { partner } from "@/data/partner";
const title = name + " Kolkata | 3 & 4 BHK from " + price;
const description =
  "Explore 3 and 4 BHK residences in T2 and T4 at " +
  name +
  ", " +
  location +
  ", from " +
  price +
  ". See plans and request a private visit through an authorised channel partner.";
const domain = partner.domain;
export const metadata: Metadata = {
  title,
  description,
  icons: { icon: "/media/Crown-W-logo.png" },
  ...(domain
    ? { metadataBase: new URL(domain), alternates: { canonical: domain + "/" } }
    : { robots: { index: false, follow: false } }),
  openGraph: {
    type: "website",
    title,
    description,
    locale: "en_IN",
    siteName: name,
    ...(domain
      ? {
          url: domain,
          images: [
            {
              url: domain + "/share.jpg",
              width: 1200,
              height: 630,
              alt: name + " across the wetlands",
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
export default function Root({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <body>{children}</body>
    </html>
  );
}
