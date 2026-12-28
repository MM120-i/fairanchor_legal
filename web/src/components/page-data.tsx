"use client";

import type { Service } from "@/lib/services";
import { useLanguage } from "./language";
import { JsonLd } from "./json-ld";

export function PageData({
  origin,
  areaServed,
  label,
  service,
}: {
  origin: string;
  areaServed: string[];
  label: string;
  service?: Service;
}) {
  const { language, t } = useLanguage();
  const practiceId = origin + "/#practice";
  const root = language === "bn" ? origin + "/bengali" : origin;
  const parents = [{ name: t("Home"), item: `${root}/` }];

  if (service) {
    parents.push({ name: t("Services"), item: `${root}/services/` });
  }

  return (
    <>
      <JsonLd
        data={{
          "@type": "BreadcrumbList",
          itemListElement: [...parents, { name: t(label) }].map(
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
            "@id": `${root}/services/${service.slug}/#service`,
            name: t(service.title),
            description: t(service.description),
            url: `${root}/services/${service.slug}/`,
            provider: { "@id": practiceId },
            areaServed,
          }}
        />
      )}
    </>
  );
}
