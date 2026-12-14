import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site-config";
import { sitePaths } from "@/lib/seo";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = siteConfig.websiteUrl;

  if (!siteConfig.isPublic || !origin) return [];

  return sitePaths.map((path) => ({ url: new URL(path, origin).href }));
}
