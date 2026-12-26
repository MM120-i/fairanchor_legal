"use client";

import Script from "next/script";
import { useEffect, useRef, useState } from "react";
import { T } from "./language";

type Widget = {
  render: (
    target: HTMLElement,
    options: {
      sitekey: string;
      action: string;
      size: "compact" | "flexible";
      "response-field": false;
      callback: (token: string) => void;
      "expired-callback": () => void;
      "error-callback": () => void;
    },
  ) => string;
  remove: (id: string) => void;
};

export function SpamCheck({
  siteKey,
  onToken,
}: {
  siteKey: string;
  onToken: (token: string) => void;
}) {
  const target = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!ready || !target.current) {
      return;
    }

    const widget = (window as Window & { turnstile?: Widget }).turnstile;

    if (!widget) {
      return;
    }

    let active = true;

    const id = widget.render(target.current, {
      sitekey: siteKey,
      action: "inquiry",
      size: target.current.clientWidth < 300 ? "compact" : "flexible",
      "response-field": false,
      callback(token) {
        if (!active) {
          return;
        }

        setFailed(false);
        onToken(token);
      },
      "expired-callback"() {
        if (active) {
          onToken("");
        }
      },
      "error-callback"() {
        if (!active) {
          return;
        }

        onToken("");
        setFailed(true);
      },
    });

    return () => {
      active = false;
      widget.remove(id);
    };
  }, [ready, siteKey, onToken]);

  return (
    <div className="my-4">
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        onReady={() => setReady(true)}
        onError={() => setFailed(true)}
      />
      <div ref={target} />
      {failed && (
        <p className="field-error" role="alert">
          <T>The spam check is unavailable. Please call or email us.</T>
        </p>
      )}
    </div>
  );
}
