import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

type CTAProps = {
  href: string;
  children: ReactNode;
  variant?: "primary" | "secondary" | "ghost";
  size?: "sm" | "md" | "lg";
  className?: string;
  icon?: "arrow" | "down" | "none";
  external?: boolean;
  tabIndex?: number;
  cursor?: string;
};

export function CTA({
  href,
  children,
  variant = "primary",
  size = "md",
  className,
  icon = "arrow",
  external,
  tabIndex,
  cursor,
}: CTAProps) {
  const isExternal = external ?? /^https?:\/\//.test(href);
  const Icon = icon === "down" ? ArrowDown : ArrowUpRight;
  const classes = cn(
    "cta",
    variant === "primary" && "cta-primary",
    variant === "secondary" && "cta-secondary",
    variant === "ghost" && "cta-ghost",
    size === "sm" && "cta-sm",
    size === "lg" && "cta-lg",
    className,
  );
  const content = (
    <>
      <span>{children}</span>
      {icon !== "none" ? (
        <Icon aria-hidden="true" className="cta-arrow" size={16} strokeWidth={1.8} />
      ) : null}
      {isExternal ? <span className="sr-only"> (opens in a new tab)</span> : null}
    </>
  );

  if (isExternal) {
    return (
      <a
        className={classes}
        data-cursor={cursor ?? "BOOK"}
        data-magnetic={variant === "primary" ? "" : undefined}
        href={href}
        rel="noopener noreferrer"
        tabIndex={tabIndex}
        target="_blank"
      >
        {content}
      </a>
    );
  }

  return (
    <Link
      className={classes}
      data-cursor={cursor ?? "VIEW"}
      data-magnetic={variant === "primary" ? "" : undefined}
      href={href}
      tabIndex={tabIndex}
    >
      {content}
    </Link>
  );
}
