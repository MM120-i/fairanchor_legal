import { LocalizedLink as Link, T } from "@/components/language";
import { ServiceLinkText } from "./service-link-text";
import { practiceAreas, type Service } from "@/lib/services";

export function ServiceList({
  items = practiceAreas,
}: {
  items?: readonly Service[];
}) {
  return (
    <div className="service-grid">
      {items.map((service, index) => (
        <div className="service-card" key={service.slug}>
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
            <Link
              prefetch={false}
              id={service.slug}
              className="service-read"
              href={`/services/${service.slug}/`}
            >
              <ServiceLinkText title={service.title} />{" "}
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      ))}
    </div>
  );
}
