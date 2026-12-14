import type { Metadata } from "next";
import { siteConfig } from "./site-config";
import { services } from "./services";

export const sitePaths = [
  "/",
  "/about/",
  "/bengali/",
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
  locale: "en_CA" | "bn_CA" = "en_CA",
): Metadata {
  const url =
    siteConfig.isPublic && siteConfig.websiteUrl
      ? new URL(path, siteConfig.websiteUrl).href
      : undefined;

  const brandedTitle = `${title} | FairAnchor`;
  return {
    title: brandedTitle,
    description,
    ...(url ? { alternates: { canonical: url } } : {}),
    openGraph: {
      type: "website",
      locale,
      siteName: siteConfig.displayName,
      title: brandedTitle,
      description,
      ...(url ? { url } : {}),
    },
    twitter: { card: "summary", title: brandedTitle, description },
  };
}
