import type { MetadataRoute } from "next";
import { publicationOrigin } from "@/data/publication";
export default function robots(): MetadataRoute.Robots {
  const domain = publicationOrigin();
  return domain
    ? {
        rules: { userAgent: "*", allow: "/", disallow: "/api/" },
        sitemap: domain + "/sitemap.xml",
      }
    : { rules: { userAgent: "*", disallow: "/" } };
}
