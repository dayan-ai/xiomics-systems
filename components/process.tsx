import { SectionHeader } from "@/components/section-header";
import { CTA } from "@/components/ui/cta";
import { Reveal } from "@/components/ui/reveal";
import { BOOKING_URL, processSteps } from "@/lib/content";

export function Process() {
  return (
    <section
      aria-labelledby="process-title"
      className="section"
      id="process"
    >
      <div className="shell">
        <SectionHeader
          id="process-title"
          index="02"
          intro="No bloated discovery phase. We start with the problem, agree the scope, and build the smallest useful system first."
          label="How we work"
          title={
            <>
              A clear path from first call to{" "}
              <span className="statement-muted">launch.</span>
            </>
          }
        />

        <div className="process-grid">
          {processSteps.map((step, index) => (
            <Reveal
              className="process-step"
              delay={index * 70}
              key={step.number}
            >
              <p className="process-number">{step.number}</p>
              <h3 className="process-title">{step.title}</h3>
              <p className="process-copy">{step.description}</p>
            </Reveal>
          ))}
        </div>

        <Reveal>
          <div className="process-cta">
            <p>Not sure what your first deployment should be?</p>
            <CTA href={BOOKING_URL} size="lg">
              Book a Free Discovery Call
            </CTA>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
