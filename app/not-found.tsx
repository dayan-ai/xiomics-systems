import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CTA } from "@/components/ui/cta";

// Next.js injects `<meta name="robots" content="noindex">` on not-found pages itself. Declaring robots
// here shipped a second, conflicting tag; omitting it inherited the root layout's "index, follow".
// `null` clears the inherited value so the framework's noindex tag is the only one.
export const metadata: Metadata = {
  title: "Page not found",
  description: "The page you requested could not be found.",
  robots: null,
};

export default function NotFound() {
  return (
    <div className="not-found">
      <div className="shell">
        <div className="not-found-panel">
          <p className="not-found-code">404 / Not found</p>
          <h1 className="not-found-title">
            That page is not here.
          </h1>
          <p className="not-found-copy">
            The address may have changed, or the page may not exist yet. Start
            with the services overview or book a free discovery call.
          </p>
          <div className="not-found-actions">
            <CTA href="/services/" size="lg">
              Explore services
            </CTA>
            <CTA href="/contact/" size="lg" variant="secondary">
              Contact us
            </CTA>
          </div>
          <p className="mt-8 text-sm text-[var(--text-3)]">
            Looking for something specific?{" "}
            <Link className="section-link" href="/">
              Return home
              <ArrowUpRight aria-hidden="true" size={15} strokeWidth={1.8} />
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
