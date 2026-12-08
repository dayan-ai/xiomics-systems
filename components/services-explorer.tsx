"use client";

import { useId, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SectionHeader } from "@/components/section-header";
import { ServiceVisual } from "@/components/service-visuals";
import { capitalize, serviceCountWord, services, supportingServices } from "@/lib/content";
import { cn } from "@/lib/utils";

export function ServicesExplorer() {
  const [active, setActive] = useState(0);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const rawId = useId();
  const baseId = `services-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const panelId = `${baseId}-panel`;
  const service = services[active];

  const selectTab = (index: number, moveFocus: boolean) => {
    setActive(index);
    if (moveFocus) tabRefs.current[index]?.focus();
  };

  const onTabKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    let next: number | null = null;

    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      next = (index + 1) % services.length;
    }
    if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      next = (index + services.length - 1) % services.length;
    }
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = services.length - 1;

    if (next === null) return;
    event.preventDefault();
    selectTab(next, true);
  };

  return (
    <section
      aria-labelledby="services-title"
      className="section"
      id="services"
    >
      <div className="shell">
        <SectionHeader
          id="services-title"
          index="01"
          intro={`${capitalize(serviceCountWord)} connected capabilities. Start with one, or combine them into a system that fits how your business already works.`}
          label="Services"
          title={
            <>
              What we build<span className="text-mint">.</span>
            </>
          }
        />

        <div className="services-desktop">
          <div className="services-grid">
            <div className="service-index">
              <div className="service-index-head">
                <p>Capabilities</p>
                <p>05</p>
              </div>
              <div
                aria-label="Choose a service"
                className="service-tabs"
                role="tablist"
              >
                {services.map((item, index) => (
                  <button
                    aria-controls={panelId}
                    aria-selected={index === active}
                    className="service-tab"
                    data-cursor="DISCOVER"
                    id={`${baseId}-tab-${item.id}`}
                    key={item.id}
                    onClick={() => selectTab(index, false)}
                    onKeyDown={(event) => onTabKeyDown(event, index)}
                    ref={(node) => {
                      tabRefs.current[index] = node;
                    }}
                    role="tab"
                    tabIndex={index === active ? 0 : -1}
                    type="button"
                  >
                    <span className="service-tab-num">{item.index}</span>
                    <span className="service-tab-label">{item.tabLabel}</span>
                    <ArrowUpRight
                      aria-hidden="true"
                      className="service-tab-arrow"
                      size={16}
                      strokeWidth={1.6}
                    />
                  </button>
                ))}
              </div>
              <p className="service-index-note">
                <strong>Not sure where to start?</strong> Start with a free
                discovery call. We will map the friction before recommending
                anything.
              </p>
            </div>

            <div
              aria-labelledby={`${baseId}-tab-${service.id}`}
              className="service-stage"
              data-glow
              id={panelId}
              role="tabpanel"
            >
              <div className="service-stage-top">
                <span>
                  Service {service.index} / 05
                </span>
                <span className="service-stage-tag">Illustrative</span>
              </div>
              <div className="service-visual">
                <ServiceVisual id={service.visual} />
              </div>
              <div className="service-stage-body">
                <p className="service-kicker">{service.kicker}</p>
                <h3 className="service-title">{service.title}</h3>
                <p className="service-desc">{service.description}</p>
                <details className="service-details">
                  <summary>What this can include</summary>
                  <ul className="service-list">
                    {service.capabilities.map((capability) => (
                      <li key={capability}>{capability}</li>
                    ))}
                  </ul>
                </details>
                <Link
                  className="service-cta"
                  data-cursor="VIEW"
                  href={service.href}
                >
                  View full service
                  <ArrowUpRight aria-hidden="true" size={15} strokeWidth={1.8} />
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="service-mobile-list">
          {services.map((item, index) => (
            <details
              className={cn("service-mobile-item")}
              key={item.id}
              open={index === 0}
            >
              <summary className="service-mobile-summary" data-cursor="DISCOVER">
                <span className="service-tab-num">{item.index}</span>
                <span className="service-tab-label">{item.tabLabel}</span>
                <ArrowUpRight
                  aria-hidden="true"
                  className="service-tab-arrow"
                  size={18}
                  strokeWidth={1.6}
                />
              </summary>
              <div className="service-mobile-body">
                <div className="service-mobile-visual">
                  <ServiceVisual id={item.visual} />
                </div>
                <p className="service-kicker">{item.kicker}</p>
                <h3 className="service-title">{item.title}</h3>
                <p className="service-desc">{item.description}</p>
                <ul className="service-list">
                  {item.capabilities.map((capability) => (
                    <li key={capability}>{capability}</li>
                  ))}
                </ul>
                <Link
                  className="service-cta"
                  data-cursor="VIEW"
                  href={item.href}
                >
                  View full service
                  <ArrowUpRight aria-hidden="true" size={15} strokeWidth={1.8} />
                </Link>
              </div>
            </details>
          ))}
        </div>

        <div className="supporting">
          <p className="supporting-label">Also available</p>
          <ul className="supporting-list">
            {supportingServices.map((serviceName) => (
              <li key={serviceName}>{serviceName}</li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
