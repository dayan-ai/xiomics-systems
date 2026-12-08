import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { JsonLd } from "@/components/json-ld";
import { PageCta } from "@/components/page-cta";
import { PageHero } from "@/components/page-hero";
import { Reveal } from "@/components/ui/reveal";
import { getServiceById, type Service } from "@/lib/content";
import {
  categoryDescriptions,
  categoryLabels,
  publishedProjects,
  type Project,
  type ProjectCategory,
} from "@/lib/portfolio";
import { breadcrumbSchema } from "@/lib/schema";
import { createMetadata } from "@/lib/seo";

export const metadata: Metadata = createMetadata({
  title: "Work",
  description:
    "Technical work by the Xiomics Systems founder, labelled by type. Client case studies are published only with each client's approval.",
  path: "/work/",
});

const categoryOrder: readonly ProjectCategory[] = [
  "client-engagement",
  "internal",
  "hackathon",
  "technical-demo",
  "product-concept",
];

const hasClientWork = publishedProjects.some(
  (project) => project.category === "client-engagement",
);

function ExternalLink({ href, children }: { href: string; children: string }) {
  return (
    <a className="section-link" href={href} rel="noopener noreferrer" target="_blank">
      {children}
      <span className="sr-only"> (opens in a new tab)</span>
      <ArrowUpRight aria-hidden="true" size={16} strokeWidth={1.8} />
    </a>
  );
}

function ProjectEntry({ project }: { project: Project }) {
  const services = project.relatedServices
    .map((id) => getServiceById(id))
    .filter((item): item is Service => Boolean(item));
  const titleId = `${project.slug}-title`;

  return (
    <article
      aria-labelledby={titleId}
      className="project-entry"
      data-project-category={project.category}
      data-project-status={project.status}
      id={project.slug}
    >
      <div className="project-meta">
        <span className="project-tag">{categoryLabels[project.category]}</span>
        {project.period ? <span className="project-period">{project.period}</span> : null}
      </div>
      <h3 className="project-title" id={titleId}>
        {project.title}
      </h3>
      <p className="project-relationship">{project.relationship}</p>
      <p className="project-summary">{project.summary}</p>

      <div className="project-body">
        <div>
          {project.problem ? (
            <>
              <p className="content-card-label">The problem</p>
              <p className="mt-3">{project.problem}</p>
            </>
          ) : null}
          <p className="content-card-label mt-8">Stack</p>
          <ul className="project-stack">
            {project.stack.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          {services.length ? (
            <>
              <p className="content-card-label mt-8">Related services</p>
              <div className="project-links">
                {services.map((service) => (
                  <Link className="section-link" href={service.href} key={service.id}>
                    {service.title}
                    <ArrowUpRight aria-hidden="true" size={16} strokeWidth={1.8} />
                  </Link>
                ))}
              </div>
            </>
          ) : null}
        </div>
        {project.approach.length ? (
          <div className="content-card">
            <p className="content-card-label">How it works</p>
            <ul className="content-list">
              {project.approach.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>

      <div className="project-notes">
        {project.recognition?.evidenceUrl ? (
          <p>
            <ExternalLink href={project.recognition.evidenceUrl}>
              {project.recognition.label}
            </ExternalLink>
          </p>
        ) : null}
        {project.attribution ? <p>{project.attribution}</p> : null}
        {project.licence ? <p>{project.licence}</p> : null}
        {project.links.length ? (
          <div className="project-links">
            {project.links.map((link) => (
              <ExternalLink href={link.href} key={link.href}>
                {link.label}
              </ExternalLink>
            ))}
          </div>
        ) : null}
      </div>
    </article>
  );
}

export default function WorkPage() {
  const breadcrumbs = [
    { label: "Home", href: "/" },
    { label: "Work", href: "/work/" },
  ];

  return (
    <>
      <JsonLd data={breadcrumbSchema(breadcrumbs)} />

      <PageHero
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Work" }]}
        eyebrow="Work / 05"
        facts={[
          { label: "Client case studies", value: "In preparation" },
          { label: "Published with", value: "Each client's written approval" },
          { label: "Every project", value: "Labelled by type" },
          { label: "First step", value: "Free discovery call" },
        ]}
        lede="Xiomics Systems is a new company. Client case studies will appear here only with each client's approval. Until then, this page shows technical work by our founder, with its type and its relationship to the company stated plainly."
        title="Proof of work, labelled honestly."
      />

      <section aria-labelledby="projects-title" className="inner-section">
        <div className="shell">
          <div className="inner-head">
            <div>
              <p className="section-label">01 / Projects</p>
              <h2 className="inner-head-title mt-4" id="projects-title">
                What has been built so far.
              </h2>
            </div>
            <p className="inner-head-copy">
              Each entry links to evidence you can check.
              {hasClientWork ? null : " None of these are client engagements."}
            </p>
          </div>
          <div className="project-list">
            {publishedProjects.map((project) => (
              <Reveal key={project.slug}>
                <ProjectEntry project={project} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="project-types-title" className="inner-section">
        <div className="shell">
          <div className="inner-head">
            <div>
              <p className="section-label">02 / How work is labelled</p>
              <h2 className="inner-head-title mt-4" id="project-types-title">
                Every project says what it is.
              </h2>
            </div>
            <p className="inner-head-copy">
              Work only appears here when there is evidence to support it and
              permission to publish it.
            </p>
          </div>
          <div className="detail-grid">
            {categoryOrder.map((category, index) => (
              <Reveal className="detail-panel" delay={index * 50} key={category}>
                <span className="content-card-label">{categoryLabels[category]}</span>
                <p className="mt-3 text-[15px] leading-relaxed text-[var(--text)]">
                  {categoryDescriptions[category]}
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <PageCta
        copy="Book a free discovery call to talk through the system you need, the tools it has to work with and the most practical first step."
        title="Have a system worth building properly?"
      />
    </>
  );
}
