"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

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

const photos = [
  {
    name: "traffic",
    alt: "Cars in traffic at dusk",
    author: "Life Of Pix",
    url: "https://www.pexels.com/photo/landscape-photography-of-cars-7674/",
  },
  {
    name: "contracts",
    alt: "A person signing a document at a desk",
    author: "Kampus Production",
    url: "https://www.pexels.com/photo/a-person-signing-a-contract-8815849/",
  },
  {
    name: "housing",
    alt: "A small model house surrounded by keys",
    author: "RDNE Stock project",
    url: "https://www.pexels.com/photo/white-wooden-miniature-house-surrounded-by-vintage-keys-on-a-black-surface-8293715/",
  },
];

type ServiceSummary = { slug: string; title: string; intro: string };

export function ServiceCarousel({ items }: { items: ServiceSummary[] }) {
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
  const rotating = ready && playing && !reduceMotion;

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

  useEffect(() => {
    if (!rotating || hovered || !visible || !pageVisible) {
      return;
    }

    const timer = window.setInterval(
      () => setActive((index) => (index + 1) % items.length),
      INTERVAL_MS,
    );

    return () => window.clearInterval(timer);
  }, [rotating, hovered, visible, pageVisible, items.length]);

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
      aria-roledescription={ready ? "carousel" : undefined}
      aria-label="Featured services"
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
            {reduceMotion
              ? "Automatic slides off"
              : playing
                ? "Pause slideshow"
                : "Play slideshow"}
          </button>
          <span>
            {reduceMotion
              ? "Reduced motion enabled"
              : "Automatic slides every 7 seconds"}
          </span>
          <div className="carousel-arrows">
            <button
              type="button"
              aria-label="Previous service"
              onClick={() => select(active - 1)}
            >
              ←
            </button>
            <button
              type="button"
              aria-label="Next service"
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
              aria-roledescription={ready ? "slide" : undefined}
              aria-label={`${index + 1} of ${items.length}: ${service.title}`}
            >
              <figure>
                <picture>
                  <source
                    media="(max-width: 640px)"
                    srcSet={`/images/${photo.name}-640.webp`}
                    type="image/webp"
                  />
                  <Image
                    src={`/images/${photo.name}-1200.webp`}
                    width={1200}
                    height={800}
                    alt={photo.alt}
                  />
                </picture>
                <figcaption>
                  Illustrative stock photo ·{" "}
                  <a href={photo.url}>{photo.author} / Pexels</a>
                </figcaption>
              </figure>
              <div className="service-slide-copy">
                <p className="eyebrow">
                  Our services / {String(index + 1).padStart(2, "0")}
                </p>
                <h3>{service.title}</h3>
                <p>{service.intro}</p>
                <Link className="text-link" href={`/services/${service.slug}/`}>
                  Explore this service <span aria-hidden="true">→</span>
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
          aria-label="Choose a service"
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
              {service.title}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
