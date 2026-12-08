"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/utils";

type RevealProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
};

export function Reveal({ children, className, delay = 0 }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  // Keep the exported HTML readable even if application scripts never hydrate.
  const [visible, setVisible] = useState(true);
  // Once revealed, a block is never hidden again (by the observer or otherwise).
  const revealed = useRef(false);

  const reveal = useCallback(() => {
    revealed.current = true;
    setVisible(true);
  }, []);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (!("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (revealed.current) {
            observer.unobserve(entry.target);
            return;
          }
          // Only hide content below the viewport after observation is working.
          // Content already visible (or scrolled past) must never flash away.
          if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
            reveal();
            observer.unobserve(entry.target);
          } else {
            setVisible(false);
          }
        });
      },
      // No negative bottom rootMargin: a short block scrolled only to the bottom edge of the viewport
      // (for example by keyboard focus) sat inside the excluded strip and stayed invisible.
      { threshold: 0 },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [reveal]);

  return (
    <div
      ref={ref}
      className={cn("reveal", className)}
      data-visible={visible ? "true" : "false"}
      // A focused control must never sit inside an invisible block.
      onFocus={reveal}
      style={{ "--reveal-delay": `${delay}ms` } as CSSProperties}
    >
      {children}
    </div>
  );
}
