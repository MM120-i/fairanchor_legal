"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

type TagWindow = Window & { dataLayer?: IArguments[] };

// Google reads the argument objects queued before the library loads.
function gtag(command: string, ...args: unknown[]): void;

function gtag() {
  const queue = ((window as TagWindow).dataLayer ??= []);
  // eslint-disable-next-line prefer-rest-params
  queue.push(arguments);
}

export function PageMeasurement({ id }: { id: string }) {
  const path = usePathname();

  useEffect(() => {
    gtag("js", new Date());
    gtag("config", id, {
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      page_referrer: "",
      page_location: location.origin + "/",
    });
  }, [id]);

  useEffect(() => {
    // Never forward a raw URL, query, fragment, or arbitrary missing path.
    const canonical = document.querySelector<HTMLLinkElement>(
      'link[rel="canonical"]',
    );

    if (canonical && new URL(canonical.href).pathname === path) {
      gtag("event", "page_view", {
        page_location: canonical.href,
        page_title: document.title,
      });
    }
  }, [path]);

  return (
    <script
      async
      referrerPolicy="no-referrer"
      src={`https://www.googletagmanager.com/gtag/js?id=${id}`}
    />
  );
}
