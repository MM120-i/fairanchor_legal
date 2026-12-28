"use client";

import { useLanguage } from "./language";

// TODO: Fill the empty bn.json entry only after the owner approves the Bengali tagline.
export function Tagline({ text }: { text: string }) {
  const { t } = useLanguage();
  const translated = t(text);
  return (
    <p className="firm-tagline" lang={translated === text ? "en" : "bn"}>
      {translated}
    </p>
  );
}
