import type { MetadataRoute } from "next";
import { projects } from "@/src/content";
import { siteUrl } from "@/src/lib/url";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: siteUrl, priority: 1 },
    ...projects.filter((p) => p.caseStudy).map((p) => ({ url: `${siteUrl}/work/${p.slug}`, priority: 0.8 })),
  ];
}
