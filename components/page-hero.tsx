import type { ReactNode } from "react";
import Link from "next/link";

type Breadcrumb = {
  label: string;
  href?: string;
};

type PageHeroProps = {
  eyebrow: string;
  title: ReactNode;
  lede: string;
  breadcrumbs?: readonly Breadcrumb[];
  asideTitle?: string;
  facts?: readonly { label: string; value: string }[];
  aside?: ReactNode;
};

export function PageHero({
  eyebrow,
  title,
  lede,
  breadcrumbs,
  asideTitle,
  facts,
  aside,
}: PageHeroProps) {
  return (
    <section className="page-hero">
      <div className="shell">
        {breadcrumbs?.length ? (
          <nav aria-label="Breadcrumb" className="breadcrumbs">
            {breadcrumbs.map((crumb, index) => (
              <span key={`${crumb.label}-${index}`}>
                {crumb.href ? (
                  <Link href={crumb.href}>{crumb.label}</Link>
                ) : (
                  <span aria-current="page">{crumb.label}</span>
                )}
                {index < breadcrumbs.length - 1 ? (
                  <span aria-hidden="true"> / </span>
                ) : null}
              </span>
            ))}
          </nav>
        ) : null}

        <div className="page-hero-grid">
          <div>
            <p className="eyebrow">{eyebrow}</p>
            <h1 className="page-hero-title">{title}</h1>
            <p className="page-hero-lede">{lede}</p>
          </div>

          {aside ? (
            aside
          ) : facts?.length ? (
            <div className="page-hero-aside">
              <p className="page-hero-aside-title">{asideTitle ?? "At a glance"}</p>
              <dl className="page-hero-facts">
                {facts.map((fact) => (
                  <div className="page-hero-fact" key={fact.label}>
                    <dt>{fact.label}</dt>
                    <dd>{fact.value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
