import type { MetadataRoute } from "next";
import { partner } from "@/data/partner";
export default function sitemap(): MetadataRoute.Sitemap {
  return partner.domain ? [{ url: partner.domain + "/" }] : [];
}
