"use client";

import { useLanguage } from "@/components/language";
import Image from "next/image";

const photos = {
  toronto: {
    width: 1280,
    height: 549,
    alt: "Toronto skyline and CN Tower across Lake Ontario",
    photographer: "Andrii Khrystian",
    source:
      "https://unsplash.com/photos/toronto-skyline-with-cn-tower-5d8RlQJhqtg",
    platform: "Unsplash",
  },
  notebook: {
    width: 1280,
    height: 980,
    alt: "An open notebook with a pen and reading glasses",
    photographer: "Kofi Nartey",
    source:
      "https://unsplash.com/photos/a-black-pen-and-glasses-rest-on-an-open-notebook-TZA_tbDY8Sg",
    platform: "Unsplash",
  },
  traffic: {
    width: 1200,
    height: 800,
    alt: "Cars in traffic at dusk",
    photographer: "Life Of Pix",
    source: "https://www.pexels.com/photo/landscape-photography-of-cars-7674/",
    platform: "Pexels",
  },
  contracts: {
    width: 1200,
    height: 800,
    alt: "A person signing a document at a desk",
    photographer: "Kampus Production",
    source: "https://www.pexels.com/photo/a-person-signing-a-contract-8815849/",
    platform: "Pexels",
  },
  housing: {
    width: 1200,
    height: 800,
    alt: "A small model house surrounded by keys",
    photographer: "RDNE Stock project",
    source:
      "https://www.pexels.com/photo/white-wooden-miniature-house-surrounded-by-vintage-keys-on-a-black-surface-8293715/",
    platform: "Pexels",
  },
} as const;

export type PhotoName = keyof typeof photos;

export function StockPhoto({
  photo,
  eager = false,
  banner = false,
  compact = false,
}: {
  photo: PhotoName;
  eager?: boolean;
  banner?: boolean;
  compact?: boolean;
}) {
  const { t } = useLanguage();
  const details = photos[photo];

  return (
    <figure className={banner ? "banner-photo" : "stock-photo"}>
      <picture>
        <source
          media={
            compact
              ? "(max-width: 640px), (max-resolution: 1dppx)"
              : "(max-width: 640px)"
          }
          srcSet={`/images/${photo}-640.webp`}
          type="image/webp"
        />
        <Image
          src={`/images/${photo}-${details.width}.webp`}
          width={details.width}
          height={details.height}
          alt={banner ? "" : t(details.alt)}
          loading={eager ? "eager" : "lazy"}
          fetchPriority={eager ? "high" : "auto"}
        />
      </picture>
    </figure>
  );
}
