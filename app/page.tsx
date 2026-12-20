import { name, homes, location, faq } from "@/data/project";
import { publicationOrigin } from "@/data/publication";
import { leadConfig } from "@/data/lead-config";
import Site from "@/components/Site";
export const dynamic = "force-dynamic";
export default function Page() {
  const domain = publicationOrigin();
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ApartmentComplex",
        name,
        url: domain,
        image: domain ? domain + "/share.jpg" : undefined,
        address: {
          "@type": "PostalAddress",
          streetAddress: "Mahisbathan, off Sector V",
          addressLocality: "Kolkata",
          addressRegion: "West Bengal",
          addressCountry: "IN",
        },
        numberOfAccommodationUnits: {
          "@type": "QuantitativeValue",
          value: 528,
        },
        containsPlace: homes.map((h) => ({
          "@type": "Apartment",
          name:
            h.tower +
            " · " +
            h.bhk +
            " BHK, " +
            h.baths +
            " toilets in " +
            location,
          numberOfBedrooms: h.bhk,
          "@id": "#plan" + h.plan,
        })),
      },
      ...homes.map((h) => ({
        "@type": "Offer",
        name:
          name + " " + h.tower + " " + h.bhk + " BHK from ₹" + h.price + " Cr*",
        priceCurrency: "INR",
        price: Math.round(+h.price * 1e7),
        itemOffered: { "@id": "#plan" + h.plan },
      })),
      {
        "@type": "FAQPage",
        mainEntity: Object.entries(faq).map(([name, text]) => ({
          "@type": "Question",
          name,
          acceptedAnswer: { "@type": "Answer", text },
        })),
      },
    ],
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
        }}
      />
      <Site enabled={!!leadConfig()} />
    </>
  );
}
