import type { Metadata } from "next";
import { siteConfig } from "./site-config";
import { services } from "./services";

export const sitePaths = [
  "/",
  "/about/",
  "/services/",
  "/how-it-works/",
  "/fees/",
  "/contact/",
  "/faqs/",
  "/privacy/",
  "/terms/",
  ...services.map((service) => `/services/${service.slug}/`),
];

export function pageMetadata(
  title: string,
  description: string,
  path: string,
): Metadata {
  const url =
    siteConfig.isPublic && siteConfig.websiteUrl
      ? new URL(path, siteConfig.websiteUrl).href
      : undefined;

  return {
    title,
    description,
    ...(url ? { alternates: { canonical: url } } : {}),
    openGraph: {
      type: "website",
      locale: "en_CA",
      siteName: siteConfig.displayName,
      title: `${title} | ${siteConfig.displayName}`,
      description,
      ...(url ? { url } : {}),
    },
    twitter: { card: "summary", title, description },
  };
}
