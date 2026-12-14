import Image from "next/image";

const photos = {
  handshake: {
    alt: "Two people shaking hands across a desk with paperwork.",
    photographer: "Yan Krukau",
    source: "https://www.pexels.com/photo/a-close-up-of-a-handshake-7693159/",
    platform: "Pexels",
  },
  meeting: {
    alt: "Three people discussing paperwork around an office table.",
    photographer: "Van Tay Media",
    source:
      "https://unsplash.com/photos/man-and-two-women-sitting-beside-brown-wooden-table-close-up-photography-Dx6lpoMAG-Y",
    platform: "Unsplash",
  },
} as const;

export function StockPhoto({
  photo,
  eager = false,
}: {
  photo: keyof typeof photos;
  eager?: boolean;
}) {
  const details = photos[photo];

  return (
    <figure className="stock-photo">
      <picture>
        <source
          media="(max-width: 640px)"
          srcSet={`/images/${photo}-640.webp`}
          type="image/webp"
        />
        <Image
          src={`/images/${photo}-1280.webp`}
          width={1280}
          height={854}
          alt={details.alt}
          loading={eager ? "eager" : "lazy"}
          fetchPriority={eager ? "high" : "auto"}
        />
      </picture>
      <figcaption>
        Illustrative stock photo ·{" "}
        <a href={details.source}>
          {details.photographer} / {details.platform}
        </a>
      </figcaption>
    </figure>
  );
}
