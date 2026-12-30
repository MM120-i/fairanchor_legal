"use client";

import { useLanguage } from "./language";

export function ServiceLinkText({ title }: { title: string }) {
  const { language, t } = useLanguage();
  // Reuse the service's translated name in both menus and calls to action.

  if (language === "bn") {
    return <>{t(title)} সম্পর্কে জানুন</>;
  }

  const name =
    title === "Small Claims Court" || title === "Landlord & Tenant Board"
      ? title
      : title.toLowerCase().replace(" & ", " and ");

  return <>Learn about {name}</>;
}
