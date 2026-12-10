import type { MetadataRoute } from "next";
import { products } from "@/config/catalog";
import { site } from "@/config/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const pages: { path: string; priority: number }[] = [
    { path: "", priority: 1 },
    { path: "/kolektsiia", priority: 0.9 },
    { path: "/indyvidualne-zamovlennia", priority: 0.7 },
    { path: "/spivpratsia", priority: 0.6 },
    { path: "/polityka-konfidentsiinosti", priority: 0.2 },
    ...products.map((p) => ({ path: `/kolektsiia/${p.slug}`, priority: 0.8 })),
  ];
  return pages.map((p) => ({ url: `${site.url}${p.path}`, lastModified: now, changeFrequency: "weekly", priority: p.priority }));
}
