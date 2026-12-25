"use client";

import Image from "next/image";
import { useLanguage } from "./language";

export function PractitionerPortrait() {
  const { t } = useLanguage();

  return (
    <Image
      className="practitioner-portrait"
      src="/images/syed-monzur-ali.jpg"
      alt={t("Syed Monzur Ali, MBA")}
      width={915}
      height={1088}
    />
  );
}
