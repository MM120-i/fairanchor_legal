import { T } from "@/components/language";
import Link from "next/link";
import { practiceAreas, type Service } from "@/lib/services";

export function ServiceList({
  items = practiceAreas,
}: {
  items?: readonly Service[];
}) {
  return (
    <div className="service-grid">
      {items.map((service, index) => (
        <Link
          prefetch={false}
          id={service.slug}
          className="service-card"
          key={service.slug}
          href={`/services/${service.slug}/`}
        >
          <span className="service-number" aria-hidden="true">
            {String(index + 1).padStart(2, "0")}
          </span>
          <div>
            <h3>
              <T>{service.title}</T>
            </h3>
            <p>
              <T>{service.intro}</T>
            </p>
            <span className="service-read">
              <T>Read about this service</T> <span aria-hidden="true">→</span>
            </span>
          </div>
        </Link>
      ))}
    </div>
  );
}
