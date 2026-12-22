import {
  name,
  location,
  homes,
  rera,
  registry,
  amenities,
  connections,
  faq,
} from "@/data/project";
import { partner } from "@/data/partner";
import { siteUrl } from "@/data/publication";

// A plain-text fact sheet for AI assistants and answer engines (llms.txt).
export const dynamic = "force-static";

export function GET() {
  const lines = [
    "# " + name + " (Sugam Crown), Kolkata",
    "",
    "> " +
      name +
      " is a luxury residential project by Sugam Homes, Diamond Group and Purti Homes in " +
      location +
      ", beside the East Kolkata Wetlands. Five towers (four G+29, one G+30), 528 apartments, 3 BHK homes in Tower T2 and 4 BHK homes in Tower T4, from ₹" +
      homes[0].price +
      " Cr including GST, EDC and parking.",
    "",
    "Official website: " + siteUrl + "/",
    "Enquiries, call or WhatsApp: " + partner.phoneLabel,
    "RERA registration: " + rera + " (" + registry + ")",
    "Registered promoter: Aarika Construction LLP",
    "",
    "## Residences and starting prices",
    ...homes.map(
      (h) =>
        "- Tower " +
        h.tower +
        ", " +
        h.bhk +
        " BHK with " +
        h.baths +
        " toilets: carpet " +
        h.carpet +
        " sq. ft., super built-up " +
        h.area +
        " sq. ft., balcony " +
        h.balcony +
        " sq. ft., " +
        h.parking +
        " parking. From ₹" +
        h.price +
        " Cr* (incl. GST, EDC and parking).",
    ),
    "",
    "## Amenities",
    ...amenities.map((g) => "- " + g.title + ": " + g.items.join(", ")),
    "",
    "## Distances",
    ...Object.entries(connections).map(
      ([group, places]) =>
        "- " +
        group +
        ": " +
        Object.entries(places)
          .map(([place, km]) => place + " " + km + " km")
          .join(", "),
    ),
    "",
    "## Frequently asked questions",
    ...Object.entries(faq).flatMap(([q, a]) => ["", "### " + q, a]),
    "",
    "*Prices are indicative and subject to availability. Images are artist's impressions.",
    "",
  ];
  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
