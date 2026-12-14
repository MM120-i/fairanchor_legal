import Image from "next/image";

const photos = {
  handshake: {
    width: 1280,
    alt: "Two people shaking hands across a desk with paperwork.",
    photographer: "Yan Krukau",
    source: "https://www.pexels.com/photo/a-close-up-of-a-handshake-7693159/",
    platform: "Pexels",
  },
  meeting: {
    width: 1280,
    alt: "Three people discussing paperwork around an office table.",
    photographer: "Van Tay Media",
    source:
      "https://unsplash.com/photos/man-and-two-women-sitting-beside-brown-wooden-table-close-up-photography-Dx6lpoMAG-Y",
    platform: "Unsplash",
  },
  traffic: {
    width: 1200,
    alt: "Cars in traffic at dusk",
    photographer: "Life Of Pix",
    source: "https://www.pexels.com/photo/landscape-photography-of-cars-7674/",
    platform: "Pexels",
  },
  contracts: {
    width: 1200,
    alt: "A person signing a document at a desk",
    photographer: "Kampus Production",
    source: "https://www.pexels.com/photo/a-person-signing-a-contract-8815849/",
    platform: "Pexels",
  },
  housing: {
    width: 1200,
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
}: {
  photo: PhotoName;
  eager?: boolean;
  banner?: boolean;
}) {
  const details = photos[photo];

  return (
    <figure className={banner ? "banner-photo" : "stock-photo"}>
      <picture>
        <source
          media="(max-width: 640px)"
          srcSet={`/images/${photo}-640.webp`}
          type="image/webp"
        />
        <Image
          src={`/images/${photo}-${details.width}.webp`}
          width={details.width}
          height={details.width === 1280 ? 854 : 800}
          alt={banner ? "" : details.alt}
          loading={eager ? "eager" : "lazy"}
          fetchPriority={eager ? "high" : "auto"}
        />
      </picture>
      <figcaption>
        {banner ? "Photo · " : "Illustrative stock photo · "}
        <a href={details.source}>
          {details.photographer} / {details.platform}
        </a>
      </figcaption>
    </figure>
  );
}
