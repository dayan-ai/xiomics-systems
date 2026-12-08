"use client";

import { useEffect, useState } from "react";
import { CTA } from "@/components/ui/cta";
import { BOOKING_URL } from "@/lib/content";
import { cn } from "@/lib/utils";

export function MobileBookingBar() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const footer = document.querySelector(".site-footer");
      const footerTop = footer?.getBoundingClientRect().top ?? Infinity;
      const nearFooter = footerTop < window.innerHeight * 0.92;
      setVisible(window.scrollY > 560 && !nearFooter);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return (
    <div
      aria-hidden={!visible}
      className={cn("mobile-booking", visible && "is-visible")}
    >
      <div className="mobile-booking-inner">
        <p className="mobile-booking-copy">Free discovery call</p>
        <CTA
          className="mobile-booking-cta"
          href={BOOKING_URL}
          size="sm"
          tabIndex={visible ? 0 : -1}
        >
          Book a call
        </CTA>
      </div>
    </div>
  );
}
