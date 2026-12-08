import { SystemMap } from "@/components/system-map";
import { CTA } from "@/components/ui/cta";
import { BOOKING_URL, heroFacts } from "@/lib/content";

export function Hero() {
  return (
    <section
      aria-labelledby="hero-title"
      className="hero"
      id="top"
    >
      <div aria-hidden="true" className="hero-backdrop">
        <div className="hero-grid-lines" />
        <div className="hero-glow" />
        <svg
          fill="none"
          preserveAspectRatio="xMidYMid slice"
          viewBox="0 0 1440 900"
        >
          <defs>
            <linearGradient id="hero-trace" x1="0" x2="1" y1="0" y2="1">
              <stop offset="0" stopColor="#00F0D0" stopOpacity="0.6" />
              <stop offset="0.55" stopColor="#00C0F0" stopOpacity="0.35" />
              <stop offset="1" stopColor="#00A0F0" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path
            d="M-120 690C180 690 220 260 520 260C760 260 790 620 1080 620C1270 620 1340 430 1560 430"
            stroke="url(#hero-trace)"
            strokeWidth="1"
          />
          <path
            d="M-80 800C260 800 320 360 610 360C850 360 930 720 1180 720C1340 720 1410 560 1560 560"
            stroke="url(#hero-trace)"
            strokeOpacity="0.55"
            strokeWidth="1"
          />
          <path
            d="M120 960C300 700 390 470 610 470C860 470 980 820 1240 820"
            stroke="rgba(0,192,240,0.12)"
            strokeWidth="1"
          />
          <rect fill="#00F0D0" height="5" opacity="0.55" width="5" x="518" y="258" />
          <rect fill="#00C0F0" height="5" opacity="0.45" width="5" x="1078" y="618" />
          <rect fill="#00A0F0" height="5" opacity="0.35" width="5" x="610" y="468" />
        </svg>
      </div>

      <div className="shell">
        <div className="hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">AI automation &amp; digital transformation</p>
            <h1 className="hero-title" id="hero-title">
              <span>AI automation,</span>
              <span>built around</span>
              <span className="accent">your business.</span>
            </h1>
            <p className="hero-lede">
              We design and build AI agents, automated workflows, system
              integrations and data dashboards that reduce repetitive work and
              connect the tools your business already uses.
            </p>
            <p className="hero-audience">
              Built for small businesses and growing teams across different
              industries.
            </p>
            <div className="hero-actions">
              <CTA href={BOOKING_URL} size="lg">
                Book a Free Discovery Call
              </CTA>
              <CTA href="/services/" icon="down" size="lg" variant="secondary">
                Explore services
              </CTA>
            </div>
            <p className="hero-micro">
              Free · No obligation · Opens in a new tab
            </p>
          </div>

          <div className="hero-panel-wrap">
            <SystemMap />
          </div>
        </div>

        <div className="hero-rail">
          {heroFacts.map((fact) => (
            <div className="rail-item" key={fact.label}>
              <p className="rail-label">{fact.label}</p>
              <p className="rail-value">{fact.value}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
