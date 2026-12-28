import { englishPath, bengaliPath } from "./locales";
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
  "/accessibility/",
  "/disclaimer/",
  "/terms/",
  ...services.map((service) => `/services/${service.slug}/`),
];

export const publicPaths = sitePaths.flatMap((path) => [
  path,
  bengaliPath(path),
]);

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

  const brandedTitle = `${title} | ${siteConfig.displayName}`;

  const image =
    url && siteConfig.logo
      ? { url: new URL(siteConfig.logo, url).href, alt: siteConfig.displayName }
      : undefined;

  return {
    title: brandedTitle,
    description,
    ...(url
      ? {
          alternates: {
            canonical: url,
            languages: {
              en: new URL(englishPath(path), url).href,
              bn: new URL(bengaliPath(path), url).href,
              "x-default": new URL(englishPath(path), url).href,
            },
          },
        }
      : {}),
    openGraph: {
      type: "website",
      locale,
      siteName: siteConfig.displayName,
      title: brandedTitle,
      description,
      ...(url ? { url } : {}),
      ...(image ? { images: [{ ...image, width: 768, height: 768 }] } : {}),
    },
    twitter: {
      card: "summary",
      title: brandedTitle,
      description,
      ...(image ? { images: [image] } : {}),
    },
  };
}
