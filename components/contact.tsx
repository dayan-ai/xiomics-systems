import { Check } from "lucide-react";
import { BookingCard } from "@/components/booking-card";
import { Reveal } from "@/components/ui/reveal";
import { contactPoints } from "@/lib/content";

export function Contact() {
  return (
    <section
      aria-labelledby="contact-title"
      className="section"
      id="contact"
    >
      <div className="shell">
        <Reveal>
          <div className="contact-panel" data-glow>
            <div className="contact-copy">
              <p className="section-label">04 / Contact</p>
              <h2 className="section-title mt-4" id="contact-title">
                Let&apos;s talk about{" "}
                <span className="statement-muted">your business.</span>
              </h2>
              <p className="lead">
                Book a free discovery call to talk through your goals, your
                current tools and where AI automation or digital tools could
                help — no obligation.
              </p>
              <p className="section-label mt-8">What we&apos;ll talk about</p>
              <ul className="contact-list">
                {contactPoints.map((point) => (
                  <li key={point}>
                    <span className="contact-check">
                      <Check aria-hidden="true" size={12} strokeWidth={2.4} />
                    </span>
                    {point}
                  </li>
                ))}
              </ul>
            </div>

            <BookingCard />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
