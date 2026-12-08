import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CTA } from "@/components/ui/cta";
import { Reveal } from "@/components/ui/reveal";
import { BOOKING_URL } from "@/lib/content";

export function About() {
  return (
    <section aria-labelledby="about-title" className="section" id="about">
      <div className="shell">
        <div className="about-grid">
          <Reveal>
            <div className="about-copy">
              <p className="section-label">03 / About</p>
              <h2 className="section-title mt-4" id="about-title">
                AI and digital systems, built around{" "}
                <span className="statement-muted">your business.</span>
              </h2>
              <p>
                Xiomics Systems is a remote-first company registered in Texas,
                USA, working with businesses internationally. We build AI
                automation, agentic AI systems, data intelligence and software
                integrations for small businesses and growing teams.
              </p>
              <p>
                From AI voice agents and workflow automation to custom AI
                agents, business websites, dashboards and API integrations,
                every solution is designed around your existing tools,
                processes and goals.
              </p>
              <CTA href={BOOKING_URL} size="lg">
                Book a Free Discovery Call
              </CTA>
            </div>
          </Reveal>

          <Reveal delay={120}>
            <div className="about-proof">
              <div>
                <div className="proof-top">
                  <span>Case studies</span>
                  <span>In preparation</span>
                </div>
                <Image
                  alt=""
                  className="proof-mark"
                  height={28}
                  src="/brand/logo-mark.png"
                  width={44}
                />
                <h3 className="proof-title">Case studies are in preparation</h3>
                <p className="proof-copy">
                  We will publish case studies here once they are ready. Each
                  will set out the business problem, what was built and what
                  changed. Until then, a free discovery call is the best way to
                  see how we would approach your situation.
                </p>
                <Link className="section-link mt-4" href="/work/">
                  See founder projects, clearly labelled
                  <ArrowUpRight aria-hidden="true" size={16} strokeWidth={1.8} />
                </Link>
                <div aria-hidden="true" className="proof-lines">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
              <p className="proof-note">
                No client results or testimonials are claimed here. When the
                work is ready, it will be published.
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
