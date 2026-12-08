"use client";

import { useEffect, useState } from "react";
import { Pause, Play, RotateCcw, Square } from "lucide-react";
import { ServiceVisual } from "@/components/service-visuals";
import type { DemoStep, ServiceVisualId } from "@/lib/content";
import { cn } from "@/lib/utils";

type DemoPlayerProps = {
  visualId: ServiceVisualId;
  steps: readonly DemoStep[];
  label?: string;
  note?: string;
  className?: string;
};

export function DemoPlayer({
  visualId,
  steps,
  label = "Interactive workflow demo",
  note = "Simulated demonstration. Not a live customer integration.",
  className,
}: DemoPlayerProps) {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [completed, setCompleted] = useState(false);
  const current = steps[step];
  const progress = completed ? 100 : ((step + 1) / steps.length) * 100;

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

  const play = () => {
    if (completed) {
      setStep(0);
      setCompleted(false);
    }
    setPlaying(true);
  };

  const replay = () => {
    setStep(0);
    setCompleted(false);
    setPlaying(true);
  };

  const reset = () => {
    setStep(0);
    setCompleted(false);
    setPlaying(false);
  };

  return (
    <div className={cn("demo", className)}>
      <div className="demo-bar">
        <span className="demo-label">{label}</span>
        <div aria-label="Demo controls" className="demo-controls" role="group">
          <button
            className="demo-button"
            data-cursor="PLAY"
            onClick={() => (playing ? setPlaying(false) : play())}
            type="button"
          >
            {playing ? (
              <Pause aria-hidden="true" size={14} strokeWidth={2} />
            ) : (
              <Play aria-hidden="true" size={14} strokeWidth={2} />
            )}
            {playing ? "Pause" : completed ? "Play again" : "Play"}
          </button>
          <button
            className="demo-button"
            data-cursor="PLAY"
            onClick={replay}
            type="button"
          >
            <RotateCcw aria-hidden="true" size={14} strokeWidth={2} />
            Replay
          </button>
          <button
            className="demo-button"
            data-cursor="VIEW"
            onClick={reset}
            type="button"
          >
            <Square aria-hidden="true" size={12} strokeWidth={2} />
            Reset
          </button>
        </div>
      </div>

      <div
        aria-label={`${label} progress`}
        aria-valuemax={100}
        aria-valuemin={0}
        aria-valuenow={Math.round(progress)}
        aria-valuetext={completed ? "Complete" : `Step ${step + 1} of ${steps.length}`}
        className="demo-progress"
        role="progressbar"
      >
        <span style={{ width: `${progress}%` }} />
      </div>

      <div className="demo-stage">
        <ServiceVisual
          completed={completed}
          id={visualId}
          playing={playing}
          step={step}
          steps={steps}
        />
      </div>

      <div aria-live="polite" className="demo-detail">
        <p className="demo-step-count">
          {completed ? "Sequence complete" : `Step ${step + 1} of ${steps.length}`}
        </p>
        <p className="demo-step-title">
          {completed ? "The handoff is complete" : current.title}
        </p>
        <p className="demo-step-copy">
          {completed
            ? "The final state is recorded so the team has a clear next action."
            : current.detail}
        </p>
      </div>

      <ol className="demo-step-list">
        {steps.map((item, index) => (
          <li key={item.title}>
            <button
              aria-current={index === step ? "true" : undefined}
              className="demo-step-button"
              data-complete={index < step ? "true" : undefined}
              data-cursor="VIEW"
              onClick={() => {
                setStep(index);
                setPlaying(false);
                setCompleted(false);
              }}
              type="button"
            >
              <span className="demo-step-index">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span>{item.title}</span>
              <span className="demo-step-status">
                {index === step ? (playing ? "Running" : "Current") : index < step ? "Done" : ""}
              </span>
            </button>
          </li>
        ))}
      </ol>

      <p className="demo-note">{note}</p>
    </div>
  );
}
