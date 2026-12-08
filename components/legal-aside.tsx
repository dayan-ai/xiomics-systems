import Link from "next/link";
import { legalLinks } from "@/lib/content";

export function LegalAside({ current }: { current: string }) {
  return (
    <aside className="legal-aside">
      <p className="section-label">Legal</p>
      <nav aria-label="Legal pages">
        {legalLinks.map((link) => (
          <Link
            aria-current={link.href === current ? "page" : undefined}
            href={link.href}
            key={link.href}
          >
            {link.label}
          </Link>
        ))}
      </nav>
      <p className="legal-meta">
        <span>Draft for review</span>
        <span>Last updated: November 10, 2026</span>
      </p>
    </aside>
  );
}
