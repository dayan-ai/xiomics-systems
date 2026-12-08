import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { JsonLd } from "@/components/json-ld";
import { PageCta } from "@/components/page-cta";
import { PageHero } from "@/components/page-hero";
import { Reveal } from "@/components/ui/reveal";
import {
  contactPreparation,
  engagementPrinciples,
  processSteps,
} from "@/lib/content";
import { breadcrumbSchema } from "@/lib/schema";
import { createMetadata } from "@/lib/seo";

export const metadata: Metadata = createMetadata({
  title: "How We Work",
  description:
    "A clear path from discovery call to a focused first deployment, with agreed scope, defined deliverables and optional ongoing support.",
  path: "/how-we-work/",
});

export default function HowWeWorkPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { label: "Home", href: "/" },
          { label: "How we work", href: "/how-we-work/" },
        ])}
      />

      <PageHero
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "How we work" },
        ]}
        eyebrow="Process / 03"
        facts={[
          { label: "First step", value: "Free discovery call" },
          { label: "Scope", value: "Focused first deployment" },
          { label: "Build", value: "Custom, around your tools" },
          { label: "Support", value: "Optional, available separately" },
        ]}
        lede="No bloated discovery phase. We start with the problem, agree the scope and build the smallest useful system first."
        title={
          <>
            A clear path from first call to{" "}
            <span className="statement-muted">launch.</span>
          </>
        }
      />

      <section aria-labelledby="process-steps-title" className="inner-section">
        <div className="shell">
          <div className="inner-head">
            <div>
              <p className="section-label">01 / The process</p>
              <h2 className="inner-head-title mt-4" id="process-steps-title">
                Four practical stages.
              </h2>
            </div>
            <p className="inner-head-copy">
              The exact sequence depends on the workflow. The constant is a
              clear scope, a defined first deployment and a handover your team
              can use.
            </p>
          </div>

          <div className="process-grid">
            {processSteps.map((step, index) => (
              <Reveal
                className="process-step"
                delay={index * 70}
                key={step.number}
              >
                <p className="process-number">{step.number}</p>
                <h3 className="process-title">{step.title}</h3>
                <p className="process-copy">{step.description}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="working-principles-title" className="inner-section">
        <div className="shell">
          <div className="inner-head">
            <div>
              <p className="section-label">02 / Working principles</p>
              <h2 className="inner-head-title mt-4" id="working-principles-title">
                What stays consistent.
              </h2>
            </div>
          </div>

          <div className="detail-grid">
            {engagementPrinciples.map((principle, index) => (
              <Reveal
                className="content-card"
                delay={index * 60}
                key={principle.title}
              >
                <p className="content-card-label">
                  {String(index + 1).padStart(2, "0")}
                </p>
                <h3 className="mt-3">{principle.title}</h3>
                <p>{principle.copy}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="preparation-title" className="inner-section">
        <div className="shell">
          <div className="content-grid">
            <Reveal>
              <div>
                <p className="section-label">03 / Before the call</p>
                <h2 className="inner-head-title mt-4" id="preparation-title">
                  A useful starting point.
                </h2>
                <p className="inner-head-copy mt-4">
                  You do not need a finished brief. A short description of the
                  workflow and the tools you already use is enough to have a
                  productive first conversation.
                </p>
                <Link className="section-link mt-4" href="/contact/">
                  Contact Xiomics Systems
                  <ArrowUpRight aria-hidden="true" size={16} strokeWidth={1.8} />
                </Link>
              </div>
            </Reveal>
            <Reveal delay={100}>
              <div className="content-card">
                <p className="content-card-label">Helpful to bring</p>
                <ul className="content-list">
                  {contactPreparation.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section aria-labelledby="integration-note-title" className="inner-section">
        <div className="shell">
          <div className="callout">
            <p className="content-card-label">Systems and integrations</p>
            <h2 className="inner-head-title" id="integration-note-title">
              The workflow comes first. The integration follows.
            </h2>
            <p>
              We map the process before choosing tools. When that process
              depends on systems that do not connect natively, or on an AI model
              behind your own application, the connection is engineered as its
              own piece of work: authenticated, validated, monitored and
              documented.{" "}
              <Link
                className="section-link"
                href="/services/ai-integration-api-engineering/"
              >
                See AI Integration &amp; API Engineering
              </Link>
              .
            </p>
          </div>
        </div>
      </section>

      <PageCta
        copy="Book a free discovery call to talk through your current process, your goals and the most practical first deployment."
        title="Start with the workflow, not the tool."
      />
    </>
  );
}
