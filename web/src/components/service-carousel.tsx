"use client";

import { LocalizedLink as Link, useLanguage } from "@/components/language";
import { ServiceLinkText } from "./service-link-text";
import { StockPhoto } from "./stock-photo";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

const INTERVAL_MS = 7000;
const subscribeReady = () => () => {};
const clientReady = () => true;
const serverReady = () => false;
const motionQuery = "(prefers-reduced-motion: reduce)";

function subscribeMotion(callback: () => void) {
  const query = window.matchMedia(motionQuery);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

const reducedMotion = () => window.matchMedia(motionQuery).matches;
const photos = ["traffic", "contracts", "housing", "notebook"] as const;
type ServiceSummary = { slug: string; title: string; intro: string };

export function ServiceCarousel({ items }: { items: ServiceSummary[] }) {
  const { t } = useLanguage();
  const ready = useSyncExternalStore(subscribeReady, clientReady, serverReady);

  const reduceMotion = useSyncExternalStore(
    subscribeMotion,
    reducedMotion,
    clientReady,
  );

  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [visible, setVisible] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const region = useRef<HTMLDivElement>(null);
  const pointerPlaying = useRef<boolean | null>(null);

  const rotating =
    ready && playing && !reduceMotion && visible && !hovered && pageVisible;

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { threshold: 0.35 },
    );

    if (region.current) {
      observer.observe(region.current);
    }

    const updateVisibility = () => setPageVisible(!document.hidden);
    updateVisibility();
    document.addEventListener("visibilitychange", updateVisibility);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", updateVisibility);
    };
  }, []);

  // Stop the timer in the same commit that enables live announcements.
  useLayoutEffect(() => {
    if (!rotating) {
      return;
    }

    const timer = window.setInterval(
      () => setActive((index) => (index + 1) % items.length),
      INTERVAL_MS,
    );

    return () => window.clearInterval(timer);
  }, [rotating, items.length]);

  function select(index: number) {
    setPlaying(false);
    setActive((index + items.length) % items.length);
  }

  return (
    <div
      ref={region}
      className="service-carousel"
      data-enhanced={ready}
      role="region"
      aria-roledescription={ready ? t("carousel") : undefined}
      aria-label={t("Featured services")}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setPlaying(false)}
    >
      {ready && (
        <div className="carousel-toolbar">
          <button
            type="button"
            disabled={reduceMotion}
            onPointerDown={() => {
              pointerPlaying.current = playing;
            }}
            onPointerCancel={() => {
              pointerPlaying.current = null;
            }}
            onClick={() => {
              setPlaying(!(pointerPlaying.current ?? playing));
              pointerPlaying.current = null;
            }}
          >
            {t(
              reduceMotion
                ? "Automatic slides off"
                : playing
                  ? "Pause slideshow"
                  : "Play slideshow",
            )}
          </button>
          <span>
            {t(
              reduceMotion
                ? "Reduced motion enabled"
                : "Automatic slides every 7 seconds",
            )}
          </span>
          <div className="carousel-arrows">
            <button
              type="button"
              aria-label={t("Previous service")}
              onClick={() => select(active - 1)}
            >
              ←
            </button>
            <button
              type="button"
              aria-label={t("Next service")}
              onClick={() => select(active + 1)}
            >
              →
            </button>
          </div>
        </div>
      )}
      <div
        className="carousel-stage"
        aria-live={rotating ? "off" : "polite"}
        aria-atomic="false"
      >
        {items.map((service, index) => {
          const photo = photos[index];

          return (
            <div
              key={service.slug}
              className="service-slide"
              hidden={ready && active !== index}
              role="group"
              aria-roledescription={ready ? t("slide") : undefined}
              aria-label={`${index + 1} ${t("of")} ${items.length}: ${t(service.title)}`}
            >
              {/* Native lazy loading can fetch all nearby slides before hydration. */}
              {active === index ? (
                <StockPhoto photo={photo} compact />
              ) : !ready ? (
                <noscript>
                  <StockPhoto photo={photo} compact />
                </noscript>
              ) : null}
              <div className="service-slide-copy">
                <p className="eyebrow">
                  {t("Our services / ")}
                  {String(index + 1).padStart(2, "0")}
                </p>
                <h3>{t(service.title)}</h3>
                <p>{t(service.intro)}</p>
                <Link className="text-link" href={`/services/${service.slug}/`}>
                  <ServiceLinkText title={service.title} />{" "}
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
          );
        })}
      </div>
      {ready && (
        <div
          className="carousel-picker"
          role="group"
          aria-label={t("Choose a service")}
        >
          {items.map((service, index) => (
            <button
              type="button"
              key={service.slug}
              aria-disabled={active === index}
              onClick={() => {
                if (index !== active) select(index);
              }}
            >
              <span aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              {t(service.title)}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
