import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { JsonLd } from "@/components/json-ld";
import { PageCta } from "@/components/page-cta";
import { PageHero } from "@/components/page-hero";
import { SectionHeader } from "@/components/section-header";
import { ServiceCard } from "@/components/service-card";
import { Reveal } from "@/components/ui/reveal";
import {
  capitalize,
  DELIVERY_SUMMARY,
  serviceCountWord,
  services,
} from "@/lib/content";
import { breadcrumbSchema, itemListSchema } from "@/lib/schema";
import { createMetadata } from "@/lib/seo";

const serviceTitles = services.map((service) => service.title);
const serviceList = `${serviceTitles.slice(0, -1).join(", ")} and ${serviceTitles.at(-1)}`;

export const metadata: Metadata = createMetadata({
  title: "AI Automation & Integration Services",
  description: `${capitalize(serviceCountWord)} service pillars from Xiomics Systems: ${serviceList}.`,
  path: "/services/",
});

export default function ServicesPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { label: "Home", href: "/" },
          { label: "Services", href: "/services/" },
        ])}
      />
      <JsonLd
        data={itemListSchema(
          services.map((service) => ({
            name: service.title,
            url: service.href,
          })),
        )}
      />

      <PageHero
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Services" },
        ]}
        eyebrow="Services / 01"
        facts={[
          { label: "Service areas", value: `${capitalize(serviceCountWord)} service pillars` },
          { label: "Starting point", value: "Free discovery call" },
          { label: "Delivery", value: DELIVERY_SUMMARY },
          { label: "Scope", value: "Built around your existing tools" },
        ]}
        lede={`${capitalize(serviceCountWord)} focused ways to reduce repetitive work, respond to customers faster, connect the systems your business already uses and turn its data into decisions.`}
        title={
          <>
            AI systems built around the work you{" "}
            <span className="statement-muted">already do.</span>
          </>
        }
      />

      <section aria-labelledby="services-directory-title" className="inner-section">
        <div className="shell">
          <SectionHeader
            id="services-directory-title"
            index="01"
            intro="Each service starts with a business problem, not a tool. The smallest useful deployment comes first, with clear scope and a practical handover."
            label="Capabilities"
            title="Where we can help."
          />
          <div className="service-directory">
            {services.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="services-start-title" className="inner-section">
        <div className="shell">
          <div className="content-grid">
            <Reveal>
              <div>
                <p className="section-label">02 / Start here</p>
                <h2 className="inner-head-title mt-4" id="services-start-title">
                  Not sure which service fits?
                </h2>
              </div>
            </Reveal>
            <Reveal delay={100}>
              <div className="content-stack">
                <p className="inner-head-copy">
                  A free discovery call is the practical starting point. We talk
                  through the current process, the tools you use and the outcome
                  you want. If a different first step makes more sense, we will
                  say so.
                </p>
                <Link className="section-link" href="/how-we-work/">
                  See how we work
                  <ArrowUpRight aria-hidden="true" size={16} strokeWidth={1.8} />
                </Link>
                <div className="callout">
                  <p>
                    Prefer to start with the workflow? Explore{" "}
                    <Link
                      className="section-link"
                      href="/services/ai-business-workflow-automation/"
                    >
                      AI &amp; Business Workflow Automation
                    </Link>{" "}
                    or{" "}
                    <Link className="section-link" href="/contact/">
                      contact us directly
                    </Link>
                    .
                  </p>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <PageCta />
    </>
  );
}
