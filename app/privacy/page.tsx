import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { LegalAside } from "@/components/legal-aside";
import { CONTACT_EMAIL, LEGAL_NAME } from "@/lib/content";
import { breadcrumbSchema } from "@/lib/schema";
import { createMetadata } from "@/lib/seo";

export const metadata: Metadata = createMetadata({
  title: "Privacy Policy",
  description:
    "How Xiomics Systems handles information when you visit this website, contact us or book a discovery call.",
  path: "/privacy/",
  // Draft pending legal review: keep it out of search results and the sitemap until approved.
  noIndex: true,
});

export default function PrivacyPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { label: "Home", href: "/" },
          { label: "Privacy Policy", href: "/privacy/" },
        ])}
      />
      <div className="legal-page">
        <div className="shell">
          <div className="legal-layout">
            <LegalAside current="/privacy/" />
            <article>
              <span className="legal-draft">Draft for review</span>
              <h1 className="inner-head-title mt-5">Privacy Policy</h1>
              <p className="inner-head-copy mt-5">
                This policy explains how {LEGAL_NAME} handles information when
                you visit this website, contact us by email or book a discovery
                call. It is a practical draft and should be reviewed before
                publication.
              </p>

              <div className="prose mt-10">
                <h2>Information you provide</h2>
                <p>
                  If you email us, use the contact form or book a call, you may
                  provide your name, email address, company name (optional), the
                  service you are interested in and a description of what you
                  want help with. We use that information to respond to your
                  enquiry, schedule a call and discuss the services you are
                  interested in. Please do not send passwords, payment details
                  or other sensitive information.
                </p>

                <h2>Contact form</h2>
                <p>
                  When you submit the contact form, it is sent to a small
                  function hosted by Cloudflare on this website&apos;s own
                  domain. Cloudflare Turnstile checks that the submission comes
                  from a person; to do this, Cloudflare processes technical
                  information from your browser and device under its own privacy
                  policy. The function then forwards your form details to a
                  private Google Apps Script and Google Sheets workspace
                  controlled by Xiomics Systems, where they are stored, and an
                  email notification is sent to {CONTACT_EMAIL}. We do not store
                  your IP address with your enquiry. You receive a reference
                  number when your message has been stored.
                </p>

                <h2>Booking and third-party services</h2>
                <p>
                  Discovery calls are scheduled through Topmate. When you use
                  the booking page, Topmate processes the information you submit
                  under its own privacy policy. Links to LinkedIn and Instagram
                  take you to third-party services with their own policies.
                </p>

                <h2>Technical information</h2>
                <p>
                  This website is a static site with a contact form. It has no
                  user accounts, analytics or advertising tracking. The hosting
                  provider (intended: Cloudflare) may process basic technical
                  information, such as request logs, to deliver and protect the
                  site. If analytics or other tools are added, this policy will
                  be updated first.
                </p>

                <h2>Cookies and local storage</h2>
                <p>
                  The site stores your theme preference in your browser using
                  local storage under the key <code>xiomics-theme</code>. This
                  is used to remember whether you selected the light or dark
                  theme. It is not used for advertising. You can clear it through
                  your browser settings.
                </p>

                <h2>How we use information</h2>
                <ul>
                  <li>To respond to enquiries and schedule discovery calls.</li>
                  <li>To discuss, scope and deliver services.</li>
                  <li>To maintain and improve the website and our services.</li>
                  <li>To meet legal, accounting or security obligations.</li>
                </ul>

                <h2>Sharing</h2>
                <p>
                  We do not sell personal information. We may share information
                  with service providers who help us operate the business, such
                  as Cloudflare (hosting and form security), Google (form
                  storage and email notification), Topmate (scheduling) or
                  professional advisers, where that is necessary and permitted. We may also disclose information if
                  required by law or to protect our rights.
                </p>

                <h2>Retention</h2>
                <p>
                  We keep information for as long as it is reasonably needed for
                  the purpose it was collected, including to respond to an
                  enquiry, maintain business records or meet legal obligations.
                  Retention periods depend on the context. A specific review
                  period for contact-form enquiries is being considered and will
                  be stated here once it has been decided.
                </p>

                <h2>Your choices</h2>
                <p>
                  You can contact us to ask about the information we hold about
                  you, or to request a correction or deletion. Your rights depend
                  on where you live. We will respond in line with applicable law.
                </p>

                <h2>Security</h2>
                <p>
                  We use reasonable measures to protect information, but no
                  method of transmission or storage is completely secure. Please
                  avoid sending sensitive information before we have agreed how
                  it should be handled.
                </p>

                <h2>International processing</h2>
                <p>
                  We work remotely with businesses internationally. Service
                  providers may process information in countries other than
                  yours. Where required, we take steps to support lawful
                  international transfers.
                </p>

                <h2>Children</h2>
                <p>
                  This website is intended for businesses and is not directed to
                  children. We do not knowingly collect personal information from
                  children.
                </p>

                <h2>Changes</h2>
                <p>
                  We may update this policy as the website or services change.
                  The updated date at the top of this page will reflect the
                  latest version.
                </p>

                <h2>Contact</h2>
                <p>
                  Questions about this policy can be sent to{" "}
                  <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. You
                  can also read our{" "}
                  <Link href="/terms/">Terms of Service</Link>.
                </p>
              </div>

              <p className="prose-note">
                This page is a draft for review and is not legal advice. It
                should be checked against the final business practices,
                third-party tools and applicable law before publication.
              </p>
            </article>
          </div>
        </div>
      </div>
    </>
  );
}
