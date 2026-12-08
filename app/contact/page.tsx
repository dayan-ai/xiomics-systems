import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import { BookingCard } from "@/components/booking-card";
import { ContactForm } from "@/components/contact-form";
import { CopyEmail } from "@/components/copy-email";
import { JsonLd } from "@/components/json-ld";
import { PageHero } from "@/components/page-hero";
import { Reveal } from "@/components/ui/reveal";
import {
  BOOKING_URL,
  CONTACT_EMAIL,
  contactPoints,
  contactPreparation,
  DELIVERY_SUMMARY,
  REGISTERED_JURISDICTION,
  socialLinks,
} from "@/lib/content";
import { breadcrumbSchema, organizationSchema } from "@/lib/schema";
import { createMetadata } from "@/lib/seo";

export const metadata: Metadata = createMetadata({
  title: "Contact",
  description:
    "Book a free discovery call with Xiomics Systems or email contact@xiomics.systems to discuss AI automation and digital transformation.",
  path: "/contact/",
});

export default function ContactPage() {
  return (
    <>
      <JsonLd data={organizationSchema()} />
      <JsonLd
        data={breadcrumbSchema([
          { label: "Home", href: "/" },
          { label: "Contact", href: "/contact/" },
        ])}
      />

      <PageHero
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Contact" },
        ]}
        eyebrow="Contact / 04"
        facts={[
          { label: "Email", value: CONTACT_EMAIL },
          { label: "Booking", value: "Free discovery call" },
          { label: "Registered", value: REGISTERED_JURISDICTION },
          { label: "Delivery", value: DELIVERY_SUMMARY },
        ]}
        lede="Tell us what is taking time, where enquiries get stuck or which tools your team uses. The first call is a practical conversation, not a sales script."
        title={
          <>
            Let&apos;s talk about{" "}
            <span className="statement-muted">your business.</span>
          </>
        }
      />

      <section aria-labelledby="contact-page-title" className="inner-section">
        <div className="shell">
          <div className="contact-page-grid">
            <Reveal>
              <div>
                <p className="section-label">01 / Start here</p>
                <h2 className="inner-head-title mt-4" id="contact-page-title">
                  A free discovery call.
                </h2>
                <p className="inner-head-copy mt-4">
                  We will talk through your goals, your current tools and where
                  AI automation or digital tools could help. There is no
                  obligation, and you do not need a finished brief.
                </p>

                <p className="section-label mt-10">What we&apos;ll talk about</p>
                <ul className="content-list">
                  {contactPoints.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>

                <p className="section-label mt-10">Helpful to bring</p>
                <ul className="content-list">
                  {contactPreparation.map((point) => (
                    <li key={point}>
                      <Check aria-hidden="true" size={13} strokeWidth={2.2} />
                      {point}
                    </li>
                  ))}
                </ul>

                <div className="contact-actions">
                  <a
                    className="copy-email"
                    data-cursor="VIEW"
                    href={`mailto:${CONTACT_EMAIL}`}
                  >
                    Email {CONTACT_EMAIL}
                  </a>
                  <CopyEmail />
                </div>

                <p className="inner-head-copy mt-6">
                  Prefer to book directly? Use the scheduling card. The booking
                  page opens in a new tab.
                </p>
              </div>
            </Reveal>

            <Reveal delay={100}>
              <div className="contact-page-aside">
                <BookingCard />
                <div className="content-card">
                  <p className="content-card-label">Connect</p>
                  <ul className="content-list">
                    <li>
                      <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
                    </li>
                    <li>
                      <a
                        href={BOOKING_URL}
                        rel="noopener noreferrer"
                        target="_blank"
                      >
                        Book a Free Discovery Call
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    </li>
                    {socialLinks.map((link) => (
                      <li key={link.label}>
                        <a
                          href={link.href}
                          rel="noopener noreferrer"
                          target="_blank"
                        >
                          {link.label}
                          <span className="sr-only"> (opens in a new tab)</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                  <Link className="section-link mt-4" href="/services/">
                    Explore services
                    <ArrowUpRight
                      aria-hidden="true"
                      size={16}
                      strokeWidth={1.8}
                    />
                  </Link>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <section aria-labelledby="contact-form-title" className="inner-section scroll-mt-28" id="message">
        <div className="shell">
          <div className="content-grid">
            <Reveal>
              <div>
                <p className="section-label">02 / Send a message</p>
                <h2 className="inner-head-title mt-4" id="contact-form-title">
                  Prefer to write it down?
                </h2>
                <p className="inner-head-copy mt-4">
                  Describe the system you need and the tools it has to work
                  with. We will reply by email.
                </p>
                <ul className="content-list">
                  <li>You receive a reference number as soon as your message is stored.</li>
                  <li>If we cannot confirm that it was stored, we tell you, so you can email us instead.</li>
                  <li>Prefer to talk it through? Book a free discovery call.</li>
                </ul>
              </div>
            </Reveal>
            <Reveal delay={100}>
              <ContactForm />
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
