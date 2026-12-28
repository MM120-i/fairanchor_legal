"use client";

import { useLanguage } from "@/components/language";
import { useEffect, useRef, useState } from "react";

export function OfficeMap({ address }: { address: string }) {
  const query = new URLSearchParams({ q: address, output: "embed" });
  const { t, language } = useLanguage();
  const panel = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!panel.current) {
      return;
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setVisible(true);
        observer.disconnect();
      }
    });

    observer.observe(panel.current);

    return () => observer.disconnect();
  }, []);

  return (
    <div className="office-map" ref={panel}>
      {visible && (
        <iframe
          title={t("Google Maps") + " — " + address}
          src={`https://www.google.com/maps?${query}&hl=${language}`}
          width="600"
          height="320"
          referrerPolicy="no-referrer"
          loading="lazy"
          allowFullScreen
        />
      )}
      <noscript>Use the Google Maps link for a map and directions.</noscript>
    </div>
  );
}
