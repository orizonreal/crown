import type { MetadataRoute } from "next";
import { partner } from "@/data/partner";
export default function robots(): MetadataRoute.Robots {
  return partner.domain
    ? {
        rules: { userAgent: "*", allow: "/", disallow: "/api/" },
        sitemap: partner.domain + "/sitemap.xml",
      }
    : { rules: { userAgent: "*", disallow: "/" } };
}
