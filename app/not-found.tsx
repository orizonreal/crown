import type { Metadata } from "next";
import Link from "next/link";
import { name } from "@/data/project";

export const metadata: Metadata = {
  title: "Page not found | " + name,
  robots: { index: false, follow: true },
};

const links = [
  ["Overview", "/#overview"],
  ["Residences & prices", "/#residences"],
  ["Amenities", "/#amenities"],
  ["Floor plans", "/#plans"],
  ["Gallery", "/#gallery"],
  ["Location", "/#location"],
  ["Book a site visit", "/#contact"],
];

export default function NotFound() {
  return (
    <main className="notFound dark">
      <Link href="/" className="notFoundLogo">
        <img src="/media/logo.svg" width="180" height="47" alt={name} />
      </Link>
      <p className="label">Error 404</p>
      <h1>
        This page <em>was not found</em>
      </h1>
      <p>
        The link may be old or mistyped. Explore {name}, luxury 3 &amp; 4 BHK
        flats near Salt Lake Sector V, Kolkata.
      </p>
      <Link href="/" className="cta">
        Go to the homepage
      </Link>
      <nav aria-label="Main sections">
        {links.map(([label, href]) => (
          <a key={href} href={href}>
            {label}
          </a>
        ))}
      </nav>
    </main>
  );
}
