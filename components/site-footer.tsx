import Image from "next/image";
import Link from "next/link";
import { CopyEmail } from "@/components/copy-email";
import { FooterYear } from "@/components/footer-year";
import {
  BOOKING_URL,
  COMPANY_DESCRIPTION,
  CONTACT_EMAIL,
  LEGAL_NAME,
  LEGAL_NOTE,
  OPERATING_MODEL,
  footerExplore,
  legalLinks,
  services,
  socialLinks,
} from "@/lib/content";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="shell">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link className="brand" href="/" aria-label="Xiomics Systems home">
              <Image
                alt="Xiomics Systems"
                className="footer-lockup"
                height={99}
                src="/brand/logo-lockup.png"
                width={150}
              />
            </Link>
            <p className="footer-description">{COMPANY_DESCRIPTION}</p>
            <div className="footer-meta">
              <span>{OPERATING_MODEL}</span>
              <span>{LEGAL_NOTE}</span>
            </div>
            <p className="footer-legal">
              This site describes services and illustrative examples. It does not
              claim client results or testimonials.
            </p>
          </div>

          <nav aria-label="Footer services">
            <p className="footer-heading">Services</p>
            <ul className="footer-links">
              {services.map((service) => (
                <li key={service.id}>
                  <Link className="footer-link" href={service.href}>
                    {service.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Footer explore">
            <p className="footer-heading">Explore</p>
            <ul className="footer-links">
              {footerExplore.map((link) => (
                <li key={link.href}>
                  <Link className="footer-link" href={link.href}>
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <a
                  className="footer-link"
                  href={BOOKING_URL}
                  rel="noopener noreferrer"
                  target="_blank"
                >
                  Book a Free Discovery Call
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            </ul>
          </nav>

          <div>
            <p className="footer-heading">Connect</p>
            <ul className="footer-links">
              <li>
                <a className="footer-link" href={`mailto:${CONTACT_EMAIL}`}>
                  {CONTACT_EMAIL}
                </a>
              </li>
              <li>
                <CopyEmail
                  className="footer-copy-email"
                  display="label"
                  showStatus
                />
              </li>
              {socialLinks.map((link) => (
                <li key={link.label}>
                  <a
                    className="footer-link"
                    href={link.href}
                    rel="noopener noreferrer"
                    target="_blank"
                  >
                    {link.label}
                    <span className="sr-only"> (opens in a new tab)</span>
                  </a>
                </li>
              ))}
              {legalLinks.map((link) => (
                <li key={link.href}>
                  <Link className="footer-link" href={link.href}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <p>
            © <FooterYear /> {LEGAL_NAME}. All rights reserved.
          </p>
          <div className="footer-bottom-links">
            <Link href="/privacy/">Privacy</Link>
            <Link href="/terms/">Terms</Link>
            <a href={`mailto:${CONTACT_EMAIL}`}>Email</a>
          </div>
        </div>

        <p aria-hidden="true" className="footer-wordmark">
          XIOMICS
        </p>
      </div>
    </footer>
  );
}
