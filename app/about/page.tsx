import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { About } from "@/components/about";
import { JsonLd } from "@/components/json-ld";
import { PageCta } from "@/components/page-cta";
import { PageHero } from "@/components/page-hero";
import { Reveal } from "@/components/ui/reveal";
import {
  DELIVERY_SUMMARY,
  engagementPrinciples,
  LEGAL_NAME,
  REGISTERED_JURISDICTION,
} from "@/lib/content";
import { breadcrumbSchema, organizationSchema } from "@/lib/schema";
import { createMetadata } from "@/lib/seo";

export const metadata: Metadata = createMetadata({
  title: "About",
  description:
    "Xiomics Systems LLC is a Texas-registered, remote-first company that designs and builds AI automation, agentic AI systems, data intelligence and software integrations for businesses internationally.",
  path: "/about/",
});

export default function AboutPage() {
  return (
    <>
      <JsonLd data={organizationSchema()} />
      <JsonLd
        data={breadcrumbSchema([
          { label: "Home", href: "/" },
          { label: "About", href: "/about/" },
        ])}
      />

      <PageHero
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "About" },
        ]}
        eyebrow="About / 02"
        facts={[
          { label: "Company", value: LEGAL_NAME },
          { label: "Registered", value: REGISTERED_JURISDICTION },
          { label: "Delivery", value: DELIVERY_SUMMARY },
          { label: "Focus", value: "Practical AI and digital systems" },
        ]}
        lede="Xiomics Systems builds tailored AI automation and digital systems for small businesses and growing teams. The work starts with your existing process, not a preset platform."
        title={
          <>
            AI and digital systems, built around{" "}
            <span className="statement-muted">your business.</span>
          </>
        }
      />

      <About />

      <section aria-labelledby="principles-title" className="inner-section">
        <div className="shell">
          <div className="inner-head">
            <div>
              <p className="section-label">Principles</p>
              <h2 className="inner-head-title mt-4" id="principles-title">
                How we approach the work.
              </h2>
            </div>
            <p className="inner-head-copy">
              These principles shape the scope, the build and the handover. They
              are deliberately practical: a smaller system that works is more
              useful than a large one nobody can maintain.
            </p>
          </div>

          <div className="detail-grid">
            {engagementPrinciples.map((principle, index) => (
              <Reveal
                className="content-card"
                delay={index * 60}
                key={principle.title}
              >
                <p className="content-card-label">
                  Principle {String(index + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-3">{principle.title}</h3>
                <p>{principle.copy}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="about-next-title" className="inner-section">
        <div className="shell">
          <div className="content-grid">
            <Reveal>
              <div>
                <p className="section-label">Next</p>
                <h2 className="inner-head-title mt-4" id="about-next-title">
                  See the process before the tools.
                </h2>
              </div>
            </Reveal>
            <Reveal delay={100}>
              <div className="content-stack">
                <p className="inner-head-copy">
                  The first conversation is about the business problem, the
                  current workflow and the outcome that matters. If there is a
                  practical fit, we agree a focused first deployment.
                </p>
                <Link className="section-link" href="/how-we-work/">
                  How we work
                  <ArrowUpRight aria-hidden="true" size={16} strokeWidth={1.8} />
                </Link>
                <Link className="section-link" href="/services/">
                  Explore services
                  <ArrowUpRight aria-hidden="true" size={16} strokeWidth={1.8} />
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <PageCta
        copy="Tell us what is taking time, where enquiries get stuck or which tools your team uses. We will talk through a practical first step."
        title="Let's look at your workflow together."
      />
    </>
  );
}
