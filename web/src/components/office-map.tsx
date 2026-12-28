"use client";

import { useLanguage } from "@/components/language";
import { useEffect, useRef, useState } from "react";

export function OfficeMap({
  embedUrl,
  address,
}: {
  embedUrl: string;
  address: string;
}) {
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
          src={
            language === "bn" ? embedUrl.replaceAll("!1sen", "!1sbn") : embedUrl
          }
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
