import type { Service } from "@/lib/services";
import { siteConfig } from "@/lib/site-config";

function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          ...data,
        }).replace(/</g, "\\u003c"),
      }}
    />
  );
}

const origin = siteConfig.isPublic ? siteConfig.websiteUrl : null;
const practiceId = `${origin}/#practice`;

export function WebsiteData() {
  if (!origin) {
    return null;
  }

  return (
    <JsonLd
      data={{
        "@type": "WebSite",
        "@id": `${origin}/#website`,
        name: siteConfig.displayName,
        url: `${origin}/`,
        inLanguage: ["en-CA", "bn"],
        publisher: { "@id": practiceId },
      }}
    />
  );
}

export function BusinessData() {
  if (!origin) {
    return null;
  }

  // Daily appointment availability is not a promise of walk-in hours.
  return (
    <JsonLd
      data={{
        "@type": "LegalService",
        "@id": practiceId,
        name: siteConfig.displayName,
        url: `${origin}/`,
        ...(siteConfig.logo && {
          logo: `${origin}${siteConfig.logo}`,
        }),
        email: siteConfig.email,
        telephone: siteConfig.phoneNumber,
        areaServed: siteConfig.serviceArea,
        ...(siteConfig.receivesClients && {
          address: { "@type": "PostalAddress", ...siteConfig.postalAddress },
          hasMap: siteConfig.mapUrl,
        }),
        knowsLanguage: siteConfig.languageNames,
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "Appointments and inquiries",
          url: `${origin}/contact/`,
          telephone: siteConfig.phoneNumber,
          email: siteConfig.email,
          availableLanguage: siteConfig.languageNames,
          description: siteConfig.hours,
        },
        member: {
          "@type": "Person",
          "@id": `${origin}/about/#syed-monzur-ali`,
          name: "Syed Monzur Ali",
          image: `${origin}/images/syed-monzur-ali.jpg`,
          honorificSuffix: "MBA",
          jobTitle: [
            "Licensed Paralegal",
            "Commissioner for Taking Affidavits",
            ...(siteConfig.notary ? ["Notary Public"] : []),
          ],
          url: `${origin}/about/`,
        },
      }}
    />
  );
}

export function PageData({
  label,
  service,
}: {
  label: string;
  service?: Service;
}) {
  if (!origin) {
    return null;
  }

  const parents = [{ name: "Home", item: `${origin}/` }];

  if (service) {
    parents.push({ name: "Services", item: `${origin}/services/` });
  }

  return (
    <>
      <JsonLd
        data={{
          "@type": "BreadcrumbList",
          itemListElement: [...parents, { name: label }].map(
            (crumb, index) => ({
              "@type": "ListItem",
              position: index + 1,
              ...crumb,
            }),
          ),
        }}
      />
      {service && (
        <JsonLd
          data={{
            "@type": "Service",
            "@id": `${origin}/services/${service.slug}/#service`,
            name: service.title,
            description: service.description,
            url: `${origin}/services/${service.slug}/`,
            provider: { "@id": practiceId },
            areaServed: siteConfig.serviceArea,
          }}
        />
      )}
    </>
  );
}
