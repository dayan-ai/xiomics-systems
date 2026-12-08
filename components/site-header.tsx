"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { MobileMenu } from "@/components/mobile-menu";
import { ThemeToggle } from "@/components/theme-toggle";
import { CTA } from "@/components/ui/cta";
import { BOOKING_URL, navLinks } from "@/lib/content";

export function SiteHeader() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = useCallback(() => setMenuOpen(false), []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="site-header" data-scrolled={scrolled ? "true" : "false"}>
      <div className="shell">
        <div className="header-inner">
          <Link className="brand" href="/" aria-label="Xiomics Systems home" data-cursor="EXPLORE">
            <Image
              alt=""
              className="brand-mark"
              height={36}
              priority
              src="/brand/logo-mark.png"
              width={56}
            />
            <span className="brand-word">
              XIOMICS <span>SYSTEMS</span>
            </span>
          </Link>

          <nav aria-label="Primary" className="hidden lg:block">
            <ul className="nav-list">
              {navLinks.map((link) => {
                const active =
                  pathname === link.href || pathname.startsWith(link.href);
                return (
                  <li key={link.href}>
                    <Link
                      aria-current={active ? "page" : undefined}
                      className="nav-link"
                      data-cursor="EXPLORE"
                      href={link.href}
                    >
                      {link.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="header-actions">
            <ThemeToggle />
            <CTA className="header-cta" href={BOOKING_URL} size="sm">
              Book a call
            </CTA>
            <button
              aria-controls="mobile-menu"
              aria-expanded={menuOpen}
              aria-label="Open menu"
              className="menu-trigger lg:hidden"
              id="menu-button"
              onClick={() => setMenuOpen(true)}
              type="button"
            >
              <Menu aria-hidden="true" size={20} strokeWidth={1.8} />
            </button>
          </div>
        </div>
      </div>

      <MobileMenu onClose={closeMenu} open={menuOpen} />
    </header>
  );
}
