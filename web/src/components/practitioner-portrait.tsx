"use client";

import Image from "next/image";
import { useLanguage } from "./language";

export function PractitionerPortrait() {
  const { t } = useLanguage();

  return (
    <picture className="practitioner-photo">
      <source
        type="image/webp"
        srcSet="/images/syed-monzur-ali-384.webp 384w, /images/syed-monzur-ali-736.webp 736w"
        sizes="(max-width: 640px) 16rem, 23rem"
      />
      <Image
        className="practitioner-portrait"
        src="/images/syed-monzur-ali.jpg"
        alt={t("Syed Monzur Ali, MBA")}
        width={915}
        loading="lazy"
        height={1088}
      />
    </picture>
  );
}
