import { Reveal } from "@/components/ui/reveal";
import { CTA } from "@/components/ui/cta";

export function Statement() {
  return (
    <section aria-labelledby="statement-title" className="section section-tight">
      <div className="shell">
        <Reveal>
          <div className="statement-grid">
            <div>
              <p className="section-label">Approach</p>
              <h2 className="statement-title mt-4" id="statement-title">
                AI should remove friction,{" "}
                <span className="statement-muted">not add complexity.</span>
              </h2>
            </div>
            <div className="statement-body">
              <p>
                Most businesses do not need more tools. They need systems that
                connect the work already happening — the enquiries, follow-ups,
                handoffs, and reports that quietly consume time.
              </p>
              <p>
                We design and build around your existing workflow, so the
                technology fits the business. Not the other way around.
              </p>
              <p>
                The goal is simple: <strong>less repetitive work</strong>,
                clearer operations, and more room to grow.
              </p>
              <CTA href="/how-we-work/" icon="down" variant="ghost">
                See how we work
              </CTA>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
