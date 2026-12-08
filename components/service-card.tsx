import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ServiceVisual } from "@/components/service-visuals";
import type { Service } from "@/lib/content";

export function ServiceCard({ service }: { service: Service }) {
  return (
    <article className="service-card" data-cursor="VIEW" data-glow>
      <div className="service-card-top">
        <span className="service-card-index">Service {service.index}</span>
        <span>{service.kicker}</span>
      </div>
      <div className="service-card-visual">
        <ServiceVisual id={service.visual} />
      </div>
      <h2 className="service-card-title">{service.title}</h2>
      <p className="service-card-copy">{service.description}</p>
      <ul className="service-card-list">
        {service.highlights.slice(0, 3).map((highlight) => (
          <li key={highlight}>{highlight}</li>
        ))}
      </ul>
      <Link className="service-card-link" href={service.href}>
        Explore this service
        <ArrowUpRight aria-hidden="true" size={16} strokeWidth={1.8} />
      </Link>
    </article>
  );
}
