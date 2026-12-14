import { siteConfig } from "@/lib/site-config";

export function BusinessData() {
  if (!siteConfig.isPublic || !siteConfig.websiteUrl) {
    return null;
  }

  // Only approved facts also visible on the website belong in structured data.
  const business = {
    "@context": "https://schema.org",
    "@type": "LegalService",
    "@id": `${siteConfig.websiteUrl}/#practice`,
    name: siteConfig.displayName,
    url: siteConfig.websiteUrl,
    email: siteConfig.email,
    areaServed: siteConfig.serviceArea,
    address: siteConfig.address,
    knowsLanguage: ["en", "bn"],
    ...(siteConfig.phone ? { telephone: siteConfig.phone } : {}),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(business).replace(/</g, "\\u003c"),
      }}
    />
  );
}
