"use client";

import { useEffect, useId, useRef, useState } from "react";
import {
  ArrowUpRight,
  Pause,
  Play,
  RotateCcw,
  Square,
} from "lucide-react";
import {
  BOOKING_URL,
  destinationLabels,
  services,
  sourceLabels,
} from "@/lib/content";
import { cn } from "@/lib/utils";

export function SystemMap() {
  const rawId = useId();
  const baseId = `system-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const gradientId = `${baseId}-gradient`;
  const gridId = `${baseId}-grid`;
  const [active, setActive] = useState(0);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [completed, setCompleted] = useState(false);
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const service = services[active];
  const steps = service.demoSteps;
  const currentStep = steps[completed ? steps.length - 1 : step];
  const panelId = `${baseId}-panel`;
  const labelId = `${baseId}-label`;

  useEffect(() => {
    if (!playing) return;

    if (step >= steps.length - 1) {
      const finish = window.setTimeout(() => {
        setPlaying(false);
        setCompleted(true);
      }, 1750);
      return () => window.clearTimeout(finish);
    }

    const timer = window.setTimeout(() => setStep((value) => value + 1), 1750);
    return () => window.clearTimeout(timer);
  }, [playing, step, steps.length]);

  const resetDemo = () => {
    setStep(0);
    setPlaying(false);
    setCompleted(false);
  };

  const selectTab = (index: number, moveFocus: boolean) => {
    setActive(index);
    resetDemo();
    if (moveFocus) {
      tabRefs.current[index]?.focus();
    }
  };

  const onTabKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    let next: number | null = null;

    if (event.key === "ArrowRight") next = (index + 1) % services.length;
    if (event.key === "ArrowLeft") next = (index + services.length - 1) % services.length;
    if (event.key === "Home") next = 0;
    if (event.key === "End") next = services.length - 1;

    if (next === null) return;
    event.preventDefault();
    selectTab(next, true);
  };

  return (
    <figure className="system-panel" aria-labelledby={labelId} data-glow>
      <div className="system-bar">
        <span className="system-label" id={labelId}>
          System map
        </span>
        <span className="system-tag">Simulated</span>
      </div>

      <div
        aria-label="Choose a service to preview"
        className="system-tabs"
        role="tablist"
      >
        {services.map((item, index) => (
          <button
            aria-controls={panelId}
            aria-selected={index === active}
            className="system-tab"
            data-cursor="DISCOVER"
            id={`${baseId}-tab-${item.id}`}
            key={item.id}
            onClick={() => selectTab(index, false)}
            onKeyDown={(event) => onTabKeyDown(event, index)}
            ref={(node) => {
              tabRefs.current[index] = node;
            }}
            role="tab"
            tabIndex={index === active ? 0 : -1}
            type="button"
          >
            {item.tabLabel}
          </button>
        ))}
      </div>

      <div className="system-controls">
        <div aria-label="System map demo controls" className="demo-controls" role="group">
          <button
            className="demo-button"
            data-cursor="PLAY"
            onClick={() => {
              if (playing) {
                setPlaying(false);
                return;
              }
              if (completed) {
                setStep(0);
                setCompleted(false);
              }
              setPlaying(true);
            }}
            type="button"
          >
            {playing ? (
              <Pause aria-hidden="true" size={13} strokeWidth={2} />
            ) : (
              <Play aria-hidden="true" size={13} strokeWidth={2} />
            )}
            {playing ? "Pause" : "Play"}
          </button>
          <button
            className="demo-button"
            data-cursor="PLAY"
            onClick={() => {
              setStep(0);
              setCompleted(false);
              setPlaying(true);
            }}
            type="button"
          >
            <RotateCcw aria-hidden="true" size={13} strokeWidth={2} />
            Replay
          </button>
          <button
            className="demo-button"
            data-cursor="VIEW"
            onClick={resetDemo}
            type="button"
          >
            <Square aria-hidden="true" size={11} strokeWidth={2} />
            Reset
          </button>
        </div>
        <span className="system-step-count">
          {completed ? "Complete" : `${step + 1} / ${steps.length}`}
        </span>
      </div>

      <div
        aria-label={`${service.title} simulation progress`}
        aria-valuemax={100}
        aria-valuemin={0}
        aria-valuenow={completed ? 100 : Math.round(((step + 1) / steps.length) * 100)}
        aria-valuetext={completed ? "Complete" : `Step ${step + 1} of ${steps.length}`}
        className="demo-progress"
        role="progressbar"
      >
        <span style={{ width: `${completed ? 100 : ((step + 1) / steps.length) * 100}%` }} />
      </div>

      <div className="system-canvas">
        <SystemDiagramDesktop
          activeDestinations={currentStep.destinations ?? []}
          activeSources={currentStep.sources ?? []}
          gradientId={gradientId}
          gridId={gridId}
        />
        <SystemDiagramMobile
          activeDestinations={currentStep.destinations ?? []}
          activeSources={currentStep.sources ?? []}
          gradientId={`${gradientId}-mobile`}
          gridId={`${gridId}-mobile`}
        />
      </div>

      <div
        aria-labelledby={`${baseId}-tab-${service.id}`}
        aria-live="polite"
        className="system-detail"
        id={panelId}
        role="tabpanel"
      >
        <p className="system-detail-title">{service.title}</p>
        <p className="system-step-title">
          {completed ? "Sequence complete" : currentStep.title}
        </p>
        <p className="system-detail-copy">
          {completed
            ? "The final state is recorded so the team has a clear next action."
            : currentStep.detail}
        </p>
        <ul className="chips">
          {service.highlights.map((highlight) => (
            <li className="chip" key={highlight}>
              {highlight}
            </li>
          ))}
        </ul>
        <a
          className="system-link"
          data-cursor="BOOK"
          href={BOOKING_URL}
          rel="noopener noreferrer"
          target="_blank"
        >
          Discuss this on a free call
          <ArrowUpRight aria-hidden="true" size={14} strokeWidth={1.8} />
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </div>

      <figcaption className="system-foot">
        An illustrative simulation of how these services can fit together. It is
        not a live customer integration.
      </figcaption>
    </figure>
  );
}

type DiagramProps = {
  activeSources: readonly number[];
  activeDestinations: readonly number[];
  gradientId: string;
  gridId: string;
};

function DiagramDefs({ gradientId, gridId }: { gradientId: string; gridId: string }) {
  return (
    <defs>
      <linearGradient id={gradientId} x1="0" x2="1" y1="0" y2="1">
        <stop offset="0" stopColor="#00F0D0" />
        <stop offset="0.55" stopColor="#00C0F0" />
        <stop offset="1" stopColor="#00A0F0" />
      </linearGradient>
      <pattern height="32" id={gridId} patternUnits="userSpaceOnUse" width="32">
        <path
          className="sys-grid"
          d="M32 0H0V32"
          fill="none"
          stroke="rgba(255,255,255,0.045)"
          strokeWidth="1"
        />
      </pattern>
    </defs>
  );
}

function SystemDiagramDesktop({
  activeSources,
  activeDestinations,
  gradientId,
  gridId,
}: DiagramProps) {
  return (
    <svg
      aria-hidden="true"
      className="system-svg hidden md:block"
      viewBox="0 0 640 360"
    >
      <DiagramDefs gradientId={gradientId} gridId={gridId} />
      <rect fill={`url(#${gridId})`} height="360" opacity="0.65" width="640" />
      <text className="sys-label" x="8" y="18">
        Inputs
      </text>
      <text className="sys-label" x="482" y="18">
        Outcomes
      </text>

      {sourceLabels.map((label, index) => {
        const isActive = activeSources.includes(index);
        const y = 30 + index * 70;
        return (
          <g className={cn("sys-node", isActive && "is-active")} key={label}>
            <rect height="46" rx="10" width="150" x="8" y={y} />
            <text textAnchor="middle" x="83" y={y + 27}>
              {label}
            </text>
          </g>
        );
      })}

      {sourceLabels.map((label, index) => {
        const isActive = activeSources.includes(index);
        const y = 53 + index * 70;
        return (
          <path
            className={cn("sys-edge", isActive && "is-active")}
            d={`M158 ${y} C205 ${y} 200 180 245 180`}
            key={`${label}-in`}
            style={isActive ? { stroke: `url(#${gradientId})` } : undefined}
          />
        );
      })}

      {destinationLabels.map((label, index) => {
        const isActive = activeDestinations.includes(index);
        const y = 30 + index * 70;
        return (
          <g className={cn("sys-node", isActive && "is-active")} key={label}>
            <rect height="46" rx="10" width="150" x="482" y={y} />
            <text textAnchor="middle" x="557" y={y + 27}>
              {label}
            </text>
          </g>
        );
      })}

      {destinationLabels.map((label, index) => {
        const isActive = activeDestinations.includes(index);
        const y = 53 + index * 70;
        return (
          <path
            className={cn("sys-edge", isActive && "is-active")}
            d={`M395 180 C440 180 435 ${y} 482 ${y}`}
            key={`${label}-out`}
            style={isActive ? { stroke: `url(#${gradientId})` } : undefined}
          />
        );
      })}

      <g className="sys-core">
        <rect
          height="120"
          rx="24"
          stroke={`url(#${gradientId})`}
          width="150"
          x="245"
          y="120"
        />
        <image
          height="26"
          href="/brand/logo-mark.png"
          width="40"
          x="300"
          y="138"
        />
        <text textAnchor="middle" x="320" y="212">
          AI layer
        </text>
      </g>
    </svg>
  );
}

function SystemDiagramMobile({
  activeSources,
  activeDestinations,
  gradientId,
  gridId,
}: DiagramProps) {
  const sourcePositions = [
    { x: 8, y: 30 },
    { x: 174, y: 30 },
    { x: 8, y: 82 },
    { x: 174, y: 82 },
  ];
  const destinationPositions = [
    { x: 8, y: 300 },
    { x: 174, y: 300 },
    { x: 8, y: 352 },
    { x: 174, y: 352 },
  ];

  return (
    <svg
      aria-hidden="true"
      className="system-svg md:hidden"
      viewBox="0 0 340 430"
    >
      <DiagramDefs gradientId={gradientId} gridId={gridId} />
      <rect fill={`url(#${gridId})`} height="430" opacity="0.65" width="340" />
      <text className="sys-label" x="8" y="18">
        Inputs
      </text>
      <text className="sys-label" x="8" y="288">
        Outcomes
      </text>

      {sourceLabels.map((label, index) => {
        const isActive = activeSources.includes(index);
        const position = sourcePositions[index];
        return (
          <g className={cn("sys-node", isActive && "is-active")} key={label}>
            <rect height="40" rx="9" width="158" x={position.x} y={position.y} />
            <text textAnchor="middle" x={position.x + 79} y={position.y + 24}>
              {label}
            </text>
          </g>
        );
      })}

      {sourceLabels.map((label, index) => {
        const isActive = activeSources.includes(index);
        const position = sourcePositions[index];
        const startX = position.x + 79;
        const startY = position.y + 40;
        return (
          <path
            className={cn("sys-edge", isActive && "is-active")}
            d={`M${startX} ${startY} C${startX} 142 170 144 170 160`}
            key={`${label}-in`}
            style={isActive ? { stroke: `url(#${gradientId})` } : undefined}
          />
        );
      })}

      {destinationLabels.map((label, index) => {
        const isActive = activeDestinations.includes(index);
        const position = destinationPositions[index];
        return (
          <g className={cn("sys-node", isActive && "is-active")} key={label}>
            <rect height="40" rx="9" width="158" x={position.x} y={position.y} />
            <text textAnchor="middle" x={position.x + 79} y={position.y + 24}>
              {label}
            </text>
          </g>
        );
      })}

      {destinationLabels.map((label, index) => {
        const isActive = activeDestinations.includes(index);
        const position = destinationPositions[index];
        const endX = position.x + 79;
        const endY = position.y;
        return (
          <path
            className={cn("sys-edge", isActive && "is-active")}
            d={`M170 260 C170 284 ${endX} 282 ${endX} ${endY}`}
            key={`${label}-out`}
            style={isActive ? { stroke: `url(#${gradientId})` } : undefined}
          />
        );
      })}

      <g className="sys-core">
        <rect
          height="100"
          rx="22"
          stroke={`url(#${gradientId})`}
          width="200"
          x="70"
          y="160"
        />
        <image
          height="26"
          href="/brand/logo-mark.png"
          width="40"
          x="150"
          y="176"
        />
        <text textAnchor="middle" x="170" y="244">
          AI layer
        </text>
      </g>
    </svg>
  );
}
