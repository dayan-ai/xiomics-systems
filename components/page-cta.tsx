import Link from "next/link";
import { CTA } from "@/components/ui/cta";
import { BOOKING_URL } from "@/lib/content";

type PageCtaProps = {
  title?: string;
  copy?: string;
  contactLabel?: string;
};

export function PageCta({
  title = "Have a workflow worth improving?",
  copy = "Book a free discovery call. We will talk through the current process, the tools you use and the most practical first step.",
  contactLabel = "Contact Xiomics Systems",
}: PageCtaProps) {
  return (
    <section className="inner-section inner-section-tight">
      <div className="shell">
        <div className="callout">
          <div>
            <h2 className="inner-head-title">{title}</h2>
            <p className="mt-3 max-w-2xl">{copy}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <CTA href={BOOKING_URL} size="lg">
              Book a Free Discovery Call
            </CTA>
            <Link className="cta cta-secondary cta-lg" href="/contact/">
              <span>{contactLabel}</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
