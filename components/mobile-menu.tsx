"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { CTA } from "@/components/ui/cta";
import { BOOKING_URL, CONTACT_EMAIL, navLinks } from "@/lib/content";

type MobileMenuProps = {
  open: boolean;
  onClose: () => void;
};

export function MobileMenu({ open, onClose }: MobileMenuProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (!open) return;

    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const getFocusable = () => {
      const panel = panelRef.current;
      if (!panel) return [] as HTMLElement[];
      return Array.from(
        panel.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.offsetParent !== null);
    };

    const first = getFocusable()[0];
    first?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== "Tab") return;

      const items = getFocusable();
      if (!items.length) return;

      const firstItem = items[0];
      const lastItem = items[items.length - 1];

      if (event.shiftKey && document.activeElement === firstItem) {
        event.preventDefault();
        lastItem.focus();
      } else if (!event.shiftKey && document.activeElement === lastItem) {
        event.preventDefault();
        firstItem.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      previousFocus?.focus();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      aria-label="Site menu"
      aria-modal="true"
      className="menu-overlay"
      id="mobile-menu"
      ref={panelRef}
      role="dialog"
    >
      <div className="menu-top">
        <Link className="brand" href="/" onClick={onClose} aria-label="Xiomics Systems home">
          <Image
            alt=""
            className="brand-mark"
            height={36}
            src="/brand/logo-mark.png"
            width={56}
          />
          <span className="brand-word">
            XIOMICS <span>SYSTEMS</span>
          </span>
        </Link>
        <div className="menu-tools">
          <ThemeToggle className="menu-theme" />
          <button
            aria-label="Close menu"
            className="menu-close"
            onClick={onClose}
            type="button"
          >
            <X aria-hidden="true" size={20} strokeWidth={1.8} />
          </button>
        </div>
      </div>

      <div className="menu-body">
        <nav aria-label="Mobile">
          <ul className="menu-nav">
            {navLinks.map((link, index) => {
              const active =
                pathname === link.href || pathname.startsWith(link.href);
              return (
                <li key={link.href}>
                  <Link
                    aria-current={active ? "page" : undefined}
                    className="menu-link"
                    href={link.href}
                    onClick={onClose}
                  >
                    <span aria-hidden="true">0{index + 1}</span>
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="menu-meta">
          <CTA href={BOOKING_URL} size="lg">
            Book a Free Discovery Call
          </CTA>
          <p>
            Prefer email?{" "}
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
            <br />
            Free discovery call. No obligation. Remote-first, working with
            businesses internationally.
          </p>
        </div>
      </div>
    </div>
  );
}
