import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site-config";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  if (!siteConfig.isPublic || !siteConfig.websiteUrl) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }

  return {
    // A single wildcard includes Googlebot, Bingbot, OAI-SearchBot and
    // PerplexityBot. Keep search access independent of any future bot overrides.
    rules: { userAgent: "*", allow: "/" },
    sitemap: `${siteConfig.websiteUrl}/sitemap.xml`,
  };
}
