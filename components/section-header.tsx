import type { ReactNode } from "react";
import { Reveal } from "@/components/ui/reveal";
import { cn } from "@/lib/utils";

type SectionHeaderProps = {
  id?: string;
  index: string;
  label: string;
  title: ReactNode;
  intro?: string;
  className?: string;
};

export function SectionHeader({
  id,
  index,
  label,
  title,
  intro,
  className,
}: SectionHeaderProps) {
  return (
    <Reveal>
      <div className={cn("section-head", className)}>
        <div>
          <p className="section-label">
            {index} / {label}
          </p>
          <h2 className="section-title mt-4" id={id}>
            {title}
          </h2>
        </div>
        {intro ? <p className="section-intro">{intro}</p> : null}
      </div>
    </Reveal>
  );
}
