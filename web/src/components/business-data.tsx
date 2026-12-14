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
        ...(siteConfig.notary && {
          logo: `${origin}/images/fairanchor-logo.webp`,
        }),
        email: siteConfig.email,
        telephone: siteConfig.phoneNumber,
        areaServed: siteConfig.serviceArea,
        address: { "@type": "PostalAddress", ...siteConfig.postalAddress },
        knowsLanguage: ["en", "bn"],
        member: {
          "@type": "Person",
          "@id": `${origin}/about/#syed-monzur-ali`,
          name: "Syed Monzur Ali",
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
