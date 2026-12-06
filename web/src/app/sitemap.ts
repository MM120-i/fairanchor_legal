import type { MetadataRoute } from "next";

// No URLs are advertised while the site has an unverified domain and draft content.
export default function sitemap(): MetadataRoute.Sitemap {
  return [];
}
