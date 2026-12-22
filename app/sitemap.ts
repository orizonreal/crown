import type { MetadataRoute } from "next";
import { publicationOrigin } from "@/data/publication";

export default function sitemap(): MetadataRoute.Sitemap {
  const domain = publicationOrigin();
  if (!domain) return [];
  const media = (file: string) => domain + "/media/" + file;
  return [
    {
      url: domain + "/",
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
      images: [
        domain + "/share.jpg",
        media("hero-1828.webp"),
        media("pool-1836.webp"),
        media("living-1836.webp"),
        media("wetlands-1829.webp"),
      ],
    },
    { url: domain + "/llms.txt", lastModified: new Date(), priority: 0.3 },
  ];
}
