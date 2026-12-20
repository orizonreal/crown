import type { MetadataRoute } from "next";
import { publicationOrigin } from "@/data/publication";
export default function sitemap(): MetadataRoute.Sitemap {
  const domain = publicationOrigin();
  return domain ? [{ url: domain + "/" }] : [];
}
