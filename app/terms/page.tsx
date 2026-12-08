import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { LegalAside } from "@/components/legal-aside";
import { CONTACT_EMAIL, LEGAL_NAME, LEGAL_NOTE } from "@/lib/content";
import { breadcrumbSchema } from "@/lib/schema";
import { createMetadata } from "@/lib/seo";

export const metadata: Metadata = createMetadata({
  title: "Terms of Service",
  description:
    "Draft terms for using the Xiomics Systems website and engaging Xiomics Systems for AI automation and digital transformation services.",
  path: "/terms/",
  // Draft pending legal review: keep it out of search results and the sitemap until approved.
  noIndex: true,
});

export default function TermsPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          { label: "Home", href: "/" },
          { label: "Terms of Service", href: "/terms/" },
        ])}
      />
      <div className="legal-page">
        <div className="shell">
          <div className="legal-layout">
            <LegalAside current="/terms/" />
            <article>
              <span className="legal-draft">Draft for review</span>
              <h1 className="inner-head-title mt-5">Terms of Service</h1>
              <p className="inner-head-copy mt-5">
                These terms describe the basis for using this website and
                engaging {LEGAL_NAME} for services. They are a draft and should
                be reviewed before publication.
              </p>

              <div className="prose mt-10">
                <h2>Using this website</h2>
                <p>
                  This website provides information about {LEGAL_NAME} and its
                  services. By using the site, you agree to use it lawfully and
                  not to interfere with its operation, security or availability.
                  The content is provided for general information and may change
                  without notice.
                </p>

                <h2>Services and proposals</h2>
                <p>
                  A discovery call is a conversation, not a binding engagement.
                  The scope, deliverables, timing and fees for any project are
                  agreed separately in a written proposal or statement of work.
                  If there is a conflict between these terms and a signed
                  proposal, the signed proposal controls for that project.
                </p>

                <h2>Fees and payment</h2>
                <p>
                  Fees are set out in the applicable proposal. Unless stated
                  otherwise, invoices are payable according to the terms in that
                  proposal. Work may be paused if invoices are overdue. Taxes, if
                  applicable, are the responsibility of the client.
                </p>

                <h2>Client responsibilities</h2>
                <ul>
                  <li>
                    Provide accurate information about the business, workflow
                    and tools involved.
                  </li>
                  <li>
                    Make the necessary people available for decisions, reviews
                    and approvals.
                  </li>
                  <li>
                    Ensure you have the rights and permissions needed to use
                    data, accounts and third-party tools in the project.
                  </li>
                  <li>
                    Review outputs before relying on them in customer-facing or
                    regulated contexts.
                  </li>
                </ul>

                <h2>Third-party tools</h2>
                <p>
                  Projects may use third-party platforms, APIs, models or
                  services. Those services are governed by their own terms and
                  may change, limit access or incur charges. We are not
                  responsible for third-party outages or changes, but we will
                  explain material dependencies where practical.
                </p>

                <h2>Intellectual property</h2>
                <p>
                  Unless a proposal says otherwise, each party keeps its
                  pre-existing intellectual property. Rights in project-specific
                  deliverables are set out in the applicable proposal and may be
                  conditional on payment. Third-party materials remain subject
                  to their own licences.
                </p>

                <h2>Confidentiality</h2>
                <p>
                  Each party should protect confidential information received
                  from the other and use it only for the project. This does not
                  apply to information that is public, independently developed,
                  or required to be disclosed by law.
                </p>

                <h2>No guarantee of results</h2>
                <p>
                  AI and automation projects depend on many factors, including
                  data quality, third-party systems and how a workflow is used.
                  We aim to deliver the agreed scope carefully, but we do not
                  guarantee a specific business outcome, revenue increase or
                  uninterrupted operation.
                </p>

                <h2>Limitation of liability</h2>
                <p>
                  To the extent permitted by law, {LEGAL_NAME} is not liable for
                  indirect, incidental or consequential loss, or for loss of
                  profit, data or business opportunity. Any liability is subject
                  to the limitations in the applicable proposal. Nothing in
                  these terms excludes liability that cannot lawfully be
                  excluded.
                </p>

                <h2>Termination</h2>
                <p>
                  Either party may end an engagement as set out in the applicable
                  proposal. Fees for work already performed and commitments
                  already made remain payable. Provisions that by their nature
                  should survive termination will continue to apply.
                </p>

                <h2>Governing law</h2>
                <p>
                  These terms are governed by the laws of the State of Texas,
                  United States, without regard to conflict-of-laws rules. This
                  clause should be reviewed as part of the final legal review.
                </p>

                <h2>Contact</h2>
                <p>
                  Questions about these terms can be sent to{" "}
                  <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. You
                  can also read our <Link href="/privacy/">Privacy Policy</Link>.
                </p>
              </div>

              <p className="prose-note">
                {LEGAL_NOTE} This page is a draft for review and is not legal
                advice. It should be checked against the final services,
                commercial terms and applicable law before publication.
              </p>
            </article>
          </div>
        </div>
      </div>
    </>
  );
}
