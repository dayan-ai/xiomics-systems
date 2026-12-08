import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowUpRight, Check } from "lucide-react";
import { DemoPlayer } from "@/components/demo-player";
import { JsonLd } from "@/components/json-ld";
import { PageCta } from "@/components/page-cta";
import { PageHero } from "@/components/page-hero";
import { Reveal } from "@/components/ui/reveal";
import {
  DELIVERY_SUMMARY,
  getService,
  getServiceById,
  serviceSlugs,
  type Service,
} from "@/lib/content";
import { categoryLabels, projectsForService } from "@/lib/portfolio";
import {
  breadcrumbSchema,
  faqSchema,
  serviceSchema,
} from "@/lib/schema";
import { createMetadata } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return serviceSlugs.map((slug) => ({ slug }));
}

type ServicePageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: ServicePageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = getService(slug);

  if (!service) {
    return { title: "Service not found" };
  }

  return createMetadata({
    title: service.title,
    description: service.description,
    path: service.href,
  });
}

export default async function ServicePage({ params }: ServicePageProps) {
  const { slug } = await params;
  const service = getService(slug);

  if (!service) {
    notFound();
  }

  const related = service.related
    .map((id) => getServiceById(id))
    .filter((item): item is Service => Boolean(item));
  const relatedProjects = projectsForService(service.id);

  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: "Services", href: "/services/" },
    { label: service.title, href: service.href },
  ];

  return (
    <>
      <JsonLd data={serviceSchema(service)} />
      <JsonLd data={faqSchema(service.faqs)} />
      <JsonLd data={breadcrumbSchema(breadcrumbs)} />

      <PageHero
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Services", href: "/services/" },
          { label: service.title },
        ]}
        eyebrow={`Service ${service.index} / ${service.kicker}`}
        facts={[
          { label: "Service", value: service.kicker },
          {
            label: "Typical starting point",
            value: service.useCases[0] ?? "A focused workflow review",
          },
          { label: "First step", value: "Free discovery call" },
          { label: "Delivery", value: DELIVERY_SUMMARY },
        ]}
        lede={service.pageIntro}
        title={service.title}
      />

      <section aria-labelledby="service-overview-title" className="inner-section">
        <div className="shell">
          <div className="content-grid">
            <Reveal>
              <div>
                <p className="section-label">01 / The problem</p>
                <h2 className="inner-head-title mt-4" id="service-overview-title">
                  What this is designed to improve.
                </h2>
                <ul className="content-list">
                  {service.problems.map((problem) => (
                    <li key={problem}>{problem}</li>
                  ))}
                </ul>
              </div>
            </Reveal>
            <Reveal delay={100}>
              <div className="content-card">
                <p className="content-card-label">What you get</p>
                <ul className="content-list">
                  {service.deliverables.map((deliverable) => (
                    <li key={deliverable}>{deliverable}</li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section aria-labelledby="service-demo-title" className="inner-section">
        <div className="shell">
          <div className="inner-head">
            <div>
              <p className="section-label">02 / Illustrative workflow</p>
              <h2 className="inner-head-title mt-4" id="service-demo-title">
                See the handoff, step by step.
              </h2>
            </div>
            <p className="inner-head-copy">
              This is a simplified, simulated example. It shows the kind of
              sequence we map during a project, not a live customer integration.
            </p>
          </div>
          <Reveal>
            <DemoPlayer
              label={`${service.title} demonstration`}
              steps={service.demoSteps}
              visualId={service.visual}
            />
          </Reveal>
        </div>
      </section>

      <section aria-labelledby="service-capabilities-title" className="inner-section">
        <div className="shell">
          <div className="content-grid">
            <Reveal>
              <div>
                <p className="section-label">03 / Capabilities</p>
                <h2 className="inner-head-title mt-4" id="service-capabilities-title">
                  What this can include.
                </h2>
                <p className="inner-head-copy mt-4">
                  The exact scope depends on the workflow, the tools you use and
                  what can be supported reliably. We agree the first deployment
                  before building.
                </p>
              </div>
            </Reveal>
            <Reveal delay={100}>
              <div className="content-card">
                <ul className="content-list">
                  {service.capabilities.map((capability) => (
                    <li key={capability}>{capability}</li>
                  ))}
                </ul>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section aria-labelledby="service-use-cases-title" className="inner-section">
        <div className="shell">
          <div className="inner-head">
            <div>
              <p className="section-label">04 / Use cases</p>
              <h2 className="inner-head-title mt-4" id="service-use-cases-title">
                Where teams start.
              </h2>
            </div>
          </div>
          <div className="detail-grid">
            {service.useCases.map((useCase, index) => (
              <Reveal className="detail-panel" delay={index * 50} key={useCase}>
                <span className="content-card-label">
                  Use case {String(index + 1).padStart(2, "0")}
                </span>
                <p className="mt-3 text-[15px] leading-relaxed text-[var(--text)]">
                  {useCase}
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {relatedProjects.length ? (
        <section aria-labelledby="service-work-title" className="inner-section">
          <div className="shell">
            <div className="inner-head">
              <div>
                <p className="section-label">Related work</p>
                <h2 className="inner-head-title mt-4" id="service-work-title">
                  Technical work, labelled for what it is.
                </h2>
              </div>
              <p className="inner-head-copy">
                Client case studies will be published only with each
                client&apos;s approval. Until then, this is related technical
                work by our founder. It is not client work.
              </p>
            </div>
            <div className="detail-grid">
              {relatedProjects.map((project) => (
                <Link
                  className="content-card block"
                  data-cursor="VIEW"
                  href={`/work/#${project.slug}`}
                  key={project.slug}
                >
                  <span className="content-card-label">
                    {categoryLabels[project.category]}
                  </span>
                  <h3 className="mt-3">{project.title}</h3>
                  <p>{project.summary}</p>
                  <span className="section-link mt-2">
                    View project
                    <ArrowUpRight aria-hidden="true" size={16} strokeWidth={1.8} />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section aria-labelledby="service-faq-title" className="inner-section">
        <div className="shell">
          <div className="content-grid">
            <Reveal>
              <div>
                <p className="section-label">05 / FAQ</p>
                <h2 className="inner-head-title mt-4" id="service-faq-title">
                  Common questions.
                </h2>
                <p className="inner-head-copy mt-4">
                  Still unsure? A discovery call is the quickest way to test
                  whether this is the right starting point.
                </p>
                <Link className="section-link mt-4" href="/contact/">
                  Ask us directly
                  <ArrowUpRight aria-hidden="true" size={16} strokeWidth={1.8} />
                </Link>
              </div>
            </Reveal>
            <Reveal delay={100}>
              <div className="faq-list">
                {service.faqs.map((faq) => (
                  <details className="faq-item" key={faq.question}>
                    <summary className="faq-question">{faq.question}</summary>
                    <p className="faq-answer">{faq.answer}</p>
                  </details>
                ))}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {related.length ? (
        <section aria-labelledby="related-services-title" className="inner-section">
          <div className="shell">
            <div className="inner-head">
              <div>
                <p className="section-label">06 / Related</p>
                <h2 className="inner-head-title mt-4" id="related-services-title">
                  Often considered together.
                </h2>
              </div>
            </div>
            <div className="detail-grid">
              {related.map((item) => (
                <Link
                  className="content-card block"
                  data-cursor="VIEW"
                  href={item.href}
                  key={item.id}
                >
                  <span className="content-card-label">Service {item.index}</span>
                  <h3 className="mt-3">{item.title}</h3>
                  <p>{item.description}</p>
                  <span className="section-link mt-2">
                    Explore service
                    <ArrowUpRight
                      aria-hidden="true"
                      size={16}
                      strokeWidth={1.8}
                    />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className="inner-section inner-section-tight">
        <div className="shell">
          <div className="callout">
            <p className="content-card-label">A practical next step</p>
            <h2 className="inner-head-title">
              Bring the workflow. We will map the first useful deployment.
            </h2>
            <ul className="content-list">
              {service.highlights.map((highlight) => (
                <li key={highlight}>
                  <Check aria-hidden="true" size={13} strokeWidth={2.2} />
                  {highlight}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <PageCta
        copy={`Book a free discovery call to talk through ${service.title.toLowerCase()} in the context of your business, your current tools and the outcome you need.`}
        title={`Ready to improve ${service.kicker.toLowerCase()}?`}
      />
    </>
  );
}
