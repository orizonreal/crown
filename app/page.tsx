import {
  name,
  homes,
  location,
  faq,
  rera,
  registry,
  amenities,
  connections,
} from "@/data/project";
import { partner } from "@/data/partner";
import { publicationOrigin, siteUrl } from "@/data/publication";
import { leadConfig } from "@/data/lead-config";
import Site from "@/components/Site";
export const dynamic = "force-dynamic";

const geo = { latitude: 22.5695874, longitude: 88.4510268 };
const crore = (price: string) => Math.round(+price * 1e7);
const sqft = (range: string) => {
  const [min, max = min] = range.replace(/,/g, "").split("–").map(Number);
  return { "@type": "QuantitativeValue", minValue: min, maxValue: max, unitCode: "FTK" };
};

export default function Page() {
  // Structured data always uses the official address; robots and canonical
  // tags decide whether a given deployment may be indexed.
  const domain = publicationOrigin() ?? siteUrl;
  const home = domain + "/";
  const developers = [
    { "@type": "Organization", "@id": home + "#sugam", name: "Sugam Homes", url: "https://sugamhomes.com/" },
    { "@type": "Organization", "@id": home + "#diamond", name: "Diamond Group" },
    { "@type": "Organization", "@id": home + "#purti", name: "Purti Homes" },
  ];
  const address = {
    "@type": "PostalAddress",
    streetAddress: "Mahisbathan, off Sector V, Salt Lake",
    addressLocality: "Kolkata",
    addressRegion: "West Bengal",
    addressCountry: "IN",
  };
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      ...developers,
      {
        "@type": "Organization",
        "@id": home + "#promoter",
        name: "Aarika Construction LLP",
        description: "Registered promoter of Crown at Aquaview (" + rera + ").",
      },
      {
        "@type": "WebSite",
        "@id": home + "#website",
        url: home,
        name,
        alternateName: ["Sugam Crown", "Crown by Sugam", "Crown Aquaview Kolkata"],
        inLanguage: "en-IN",
        publisher: { "@id": home + "#sugam" },
      },
      {
        "@type": ["ApartmentComplex", "Residence"],
        "@id": home + "#project",
        name,
        alternateName: "Sugam Crown",
        description:
          "Crown at Aquaview is a residential project of five towers (four G+29 and one G+30) with 528 apartments in " +
          location +
          ", beside the East Kolkata Wetlands. It offers 3 BHK homes in Tower T2 and 4 BHK homes in Tower T4, a rooftop Sky Club with an infinity pool and 50,000 sq. ft. of landscaped grounds.",
        url: home,
        image: [domain + "/share.jpg", domain + "/media/hero-1828.webp"],
        address,
        geo: { "@type": "GeoCoordinates", ...geo },
        hasMap:
          "https://www.google.com/maps/search/?api=1&query=Crown+at+Aquaview+Mahisbathan+Kolkata",
        telephone: partner.phone,
        numberOfAccommodationUnits: { "@type": "QuantitativeValue", value: 528 },
        identifier: { "@type": "PropertyValue", propertyID: "WBRERA", value: rera, url: registry },
        amenityFeature: amenities.flatMap((group) =>
          group.items.map((item) => ({
            "@type": "LocationFeatureSpecification",
            name: item,
            value: true,
          })),
        ),
        containsPlace: homes.map((h) => ({
          "@type": "Apartment",
          "@id": home + "#plan" + h.plan,
          name: name + " " + h.tower + " " + h.bhk + " BHK (" + h.baths + " toilets)",
          numberOfRooms: h.bhk,
          numberOfBedrooms: h.bhk,
          floorSize: sqft(h.carpet),
          containedInPlace: { "@id": home + "#project" },
        })),
        containedInPlace: {
          "@type": "Place",
          name: "Salt Lake Sector V, Kolkata",
        },
      },
      {
        "@type": "RealEstateListing",
        "@id": home + "#listing",
        url: home,
        name: name + " – 3 & 4 BHK apartments near Sector V, Kolkata",
        about: { "@id": home + "#project" },
        offers: {
          "@type": "AggregateOffer",
          priceCurrency: "INR",
          lowPrice: crore(homes[0].price),
          highPrice: crore(homes[homes.length - 1].price),
          offerCount: homes.length,
          availability: "https://schema.org/InStock",
          seller: developers.map((d) => ({ "@id": d["@id"] })),
          offers: homes.map((h) => ({
            "@type": "Offer",
            name: h.tower + " " + h.bhk + " BHK from ₹" + h.price + " Cr (incl. GST, EDC and parking)",
            priceCurrency: "INR",
            price: crore(h.price),
            availability: "https://schema.org/InStock",
            itemOffered: { "@id": home + "#plan" + h.plan },
          })),
        },
      },
      {
        "@type": "WebPage",
        "@id": home + "#webpage",
        url: home,
        name: name + " by Sugam | 3 & 4 BHK Flats, Sector V Kolkata",
        isPartOf: { "@id": home + "#website" },
        about: { "@id": home + "#project" },
        mainEntity: { "@id": home + "#listing" },
        primaryImageOfPage: domain + "/share.jpg",
        inLanguage: "en-IN",
        speakable: {
          "@type": "SpeakableSpecification",
          cssSelector: ["#faq summary", "#faq p"],
        },
        significantLink: [registry],
      },
      {
        "@type": "ItemList",
        name: "Places near " + name,
        itemListElement: Object.values(connections)
          .flatMap((group) => Object.entries(group))
          .map(([place, km], i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: place + " – " + km + " km",
          })),
      },
      {
        "@type": "FAQPage",
        "@id": home + "#faq",
        mainEntity: Object.entries(faq).map(([question, text]) => ({
          "@type": "Question",
          name: question,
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
