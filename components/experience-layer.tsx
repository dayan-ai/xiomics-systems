"use client";

import { useEffect, useRef } from "react";

export function ExperienceLayer() {
  const cursorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const finePointer = window.matchMedia("(pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    if (!finePointer.matches || reducedMotion.matches) return;

    const cursor = cursorRef.current;
    // Targets are looked up when they are needed, not once at mount. This layout (and so this effect) stays
    // mounted across client-side navigation while each page's own elements are replaced, so a list taken at
    // mount would go stale after the first navigation.
    const magneticNodes = () =>
      document.querySelectorAll<HTMLElement>("[data-magnetic]");
    const glowNodes = () => document.querySelectorAll<HTMLElement>("[data-glow]");
    const backdropNode = () =>
      document.querySelector<HTMLElement>(".hero-backdrop");
    let frame = 0;
    let lastEvent: PointerEvent | null = null;

    const reset = () => {
      magneticNodes().forEach((node) => {
        node.style.removeProperty("--mx");
        node.style.removeProperty("--my");
      });
      if (cursor) cursor.dataset.visible = "false";
    };

    const update = () => {
      frame = 0;
      if (!lastEvent) return;
      const { clientX: x, clientY: y, target } = lastEvent;

      if (cursor) {
        const labelled =
          target instanceof Element
            ? target.closest<HTMLElement>("[data-cursor]")
            : null;
        const label = labelled?.dataset.cursor;

        if (label) {
          cursor.textContent = label;
          cursor.dataset.visible = "true";
          cursor.style.transform = `translate3d(${x + 18}px, ${y + 18}px, 0)`;
        } else {
          cursor.dataset.visible = "false";
        }
      }

      magneticNodes().forEach((node) => {
        const rect = node.getBoundingClientRect();
        const near =
          x >= rect.left - 36 &&
          x <= rect.right + 36 &&
          y >= rect.top - 36 &&
          y <= rect.bottom + 36;

        if (!near) {
          node.style.removeProperty("--mx");
          node.style.removeProperty("--my");
          return;
        }

        const strength = 0.08;
        const moveX = Math.max(-6, Math.min(6, (x - (rect.left + rect.width / 2)) * strength));
        const moveY = Math.max(-4, Math.min(4, (y - (rect.top + rect.height / 2)) * strength));
        node.style.setProperty("--mx", `${moveX}px`);
        node.style.setProperty("--my", `${moveY}px`);
      });

      glowNodes().forEach((node) => {
        const rect = node.getBoundingClientRect();
        if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) return;
        node.style.setProperty("--glow-x", `${((x - rect.left) / rect.width) * 100}%`);
        node.style.setProperty("--glow-y", `${((y - rect.top) / rect.height) * 100}%`);
      });

      const backdrop = backdropNode();
      if (backdrop) {
        const parallaxX = (x / window.innerWidth - 0.5) * 14;
        const parallaxY = (y / window.innerHeight - 0.5) * 9;
        backdrop.style.setProperty("--parallax-x", `${parallaxX}px`);
        backdrop.style.setProperty("--parallax-y", `${parallaxY}px`);
      }
    };

    const onMove = (event: PointerEvent) => {
      lastEvent = event;
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    const onLeave = () => {
      reset();
      const backdrop = backdropNode();
      if (backdrop) {
        backdrop.style.removeProperty("--parallax-x");
        backdrop.style.removeProperty("--parallax-y");
      }
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.documentElement.addEventListener("pointerleave", onLeave);

    return () => {
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      if (frame) window.cancelAnimationFrame(frame);
      reset();
    };
  }, []);

  return <div aria-hidden="true" className="cursor-label" ref={cursorRef} />;
}
