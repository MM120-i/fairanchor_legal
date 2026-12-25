"use client";

import { useLanguage } from "@/components/language";
import { useEffect, useRef, useState } from "react";

// Google Maps → Share → Embed a map. Refresh this if the office moves.
const embedUrl =
  "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2884.8839873483607!2d-79.2832518!3d43.69217520000001!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x89d4ce9bdfdc1a2d%3A0x73f6255e920b453b!2s3205%20Danforth%20Ave%2C%20Scarborough%2C%20ON%20M1L%201B8!5e0!3m2!1sen!2sca!4v1797286476176!5m2!1sen!2sca";

export function OfficeMap() {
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
          title={t("Google Maps — 3205 Danforth Avenue, Scarborough")}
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
