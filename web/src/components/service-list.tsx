import Link from "next/link";
import { services } from "@/lib/services";

export function ServiceList() {
  return (
    <div className="service-grid">
      {services.map((service, index) => (
        <Link
          className="service-card"
          key={service.slug}
          href={`/services/${service.slug}/`}
        >
          <span className="service-number" aria-hidden="true">
            {String(index + 1).padStart(2, "0")}
          </span>
          <div>
            <h3>{service.title}</h3>
            <p>{service.intro}</p>
            <span className="service-read">
              Read about this service <span aria-hidden="true">→</span>
            </span>
          </div>
        </Link>
      ))}
    </div>
  );
}
