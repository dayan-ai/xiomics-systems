import { CopyEmail } from "@/components/copy-email";
import { CTA } from "@/components/ui/cta";
import { BOOKING_URL, CONTACT_EMAIL } from "@/lib/content";

export function BookingCard() {
  return (
    <div className="booking-card">
      <div className="booking-card-top">
        <span>Free discovery call</span>
        <span>Topmate</span>
      </div>
      <h3 className="booking-title">Pick a time that works for you.</h3>
      <p className="booking-copy">
        Scheduling is handled by Topmate. The booking page opens in a new tab.
      </p>
      <CTA href={BOOKING_URL} size="lg">
        Book a Free Discovery Call
      </CTA>
      <p className="booking-note">Free · No obligation</p>
      <dl className="booking-meta">
        <div className="booking-row">
          <dt className="booking-key">Prefer email?</dt>
          <dd className="booking-value">
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </dd>
        </div>
        <div className="booking-row">
          <dt className="booking-key">Next step</dt>
          <dd className="booking-value">
            Contact us to discuss your business requirements.
          </dd>
        </div>
        <div className="booking-row">
          <dt className="booking-key">Availability</dt>
          <dd className="booking-value">Global · Remote-first</dd>
        </div>
      </dl>
      <div className="contact-actions">
        <CopyEmail />
      </div>
    </div>
  );
}
