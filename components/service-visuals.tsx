import type { DemoStep, ServiceVisualId } from "@/lib/content";

const waveHeights = [
  18, 30, 46, 62, 38, 74, 92, 58, 42, 76, 96, 66, 48, 82, 102, 72, 52, 88,
  64, 44, 78, 98, 68, 50, 84, 56, 36, 70, 90, 60, 40, 74, 94, 54, 34, 64,
];

const chartHeights = [42, 58, 50, 72, 64, 86, 78, 100, 92, 112, 104, 124];

type ServiceVisualProps = {
  id: ServiceVisualId;
  step?: number;
  steps?: readonly DemoStep[];
  playing?: boolean;
  completed?: boolean;
};

function stateFor(step: number | undefined, index: number) {
  if (step === undefined) return { active: false, complete: false };
  return { active: step === index, complete: step > index };
}

export function ServiceVisual({
  id,
  step,
  steps,
  playing = true,
  completed = false,
}: ServiceVisualProps) {
  const activeStep = step ?? 0;
  const currentLabel = steps?.[activeStep]?.title;

  if (id === "voice") {
    return (
      <div
        aria-label="Illustrative voice agent waveform with call-handling labels"
        className="visual-frame"
        data-playing={playing && !completed ? "true" : "false"}
        role="img"
      >
        <span className="visual-tag">Illustrative</span>
        <div className="voice-visual">
          <div className="voice-rings">
            <span className="voice-ring" />
            <span className="voice-ring" />
            <span className="voice-ring" />
          </div>
          <div className="wave-bars">
            {waveHeights.map((height, index) => (
              <span
                className="wave-bar"
                key={`${height}-${index}`}
                style={{
                  animationDelay: `${(index % 12) * 0.08}s`,
                  height: `${height}px`,
                }}
              />
            ))}
          </div>
          <div className="voice-labels">
            {["Answer", "Qualify", "Route"].map((label, index) => (
              <span
                data-active={step !== undefined && activeStep >= index + 1 ? "true" : "false"}
                key={label}
              >
                {label}
              </span>
            ))}
          </div>
          {currentLabel ? (
            <span className="visual-current">{currentLabel}</span>
          ) : null}
        </div>
      </div>
    );
  }

  if (id === "workflow") {
    const nodes = [
      { label: "Enquiry", index: 0 },
      { label: "AI triage", index: 1 },
      { label: "CRM update", index: 2 },
      { label: "Team alert", index: 3 },
      { label: "Follow-up", index: 4 },
      { label: "Booked", index: 5 },
    ];

    return (
      <div
        aria-label="Illustrative automated workflow connecting an enquiry to triage, CRM, team alerts, follow-up and booking"
        className="visual-frame"
        data-playing={playing && !completed ? "true" : "false"}
        role="img"
      >
        <span className="visual-tag">Illustrative</span>
        <div className="workflow-visual">
          <div className="workflow-row">
            <WorkflowNode node={nodes[0]} step={step} />
            <span className="workflow-link" />
            <WorkflowNode accent node={nodes[1]} step={step} />
          </div>
          <div className="workflow-branch">
            <WorkflowNode node={nodes[2]} step={step} />
            <WorkflowNode node={nodes[3]} step={step} />
          </div>
          <div className="workflow-row">
            <WorkflowNode node={nodes[4]} step={step} />
            <span className="workflow-link" />
            <WorkflowNode node={nodes[5]} step={step} />
          </div>
        </div>
        {currentLabel ? <span className="visual-current">{currentLabel}</span> : null}
      </div>
    );
  }

  if (id === "agents") {
    return (
      <div
        aria-label="Illustrative AI assistant answering a question from a stack of source documents"
        className="visual-frame"
        data-playing={playing && !completed ? "true" : "false"}
        role="img"
      >
        <span className="visual-tag">Illustrative</span>
        <div className="agents-visual">
          <div className="doc-stack">
            {[0, 1, 2].map((index) => {
              const state = stateFor(step, index + 1);
              return (
                <div
                  className="doc-card"
                  data-active={state.active ? "true" : "false"}
                  data-complete={state.complete ? "true" : "false"}
                  key={index}
                >
                  <span className="mono">DOC {index + 1}</span>
                  <span className="doc-line" />
                  <span className="doc-line short" />
                  <span className="doc-line" />
                  <span className="doc-line accent" />
                  <span className="doc-line short" />
                </div>
              );
            })}
          </div>
          <div
            className="chat-bubble"
            data-active={step !== undefined && activeStep >= 3 ? "true" : "false"}
          >
            “What is our refund window?”
            <span>
              {step !== undefined && activeStep >= 4
                ? "Answer + source"
                : "Searching sources"}
            </span>
          </div>
        </div>
        {currentLabel ? <span className="visual-current">{currentLabel}</span> : null}
      </div>
    );
  }

  if (id === "small-business") {
    return (
      <div
        aria-label="Illustrative small business booking page"
        className="visual-frame"
        data-playing={playing && !completed ? "true" : "false"}
        role="img"
      >
        <span className="visual-tag">Illustrative</span>
        <div className="smallbiz-visual">
          <div className="browser-card">
            <div className="browser-bar">
              <span className="browser-dot" />
              <span className="browser-dot" />
              <span className="browser-dot" />
              <span className="browser-url">yourbusiness.com</span>
            </div>
            <div className="browser-body">
              <span className="mono">Book a discovery call</span>
              <p className="browser-heading">A clearer path from visit to enquiry.</p>
              <div
                className="booking-pill"
                data-active={step !== undefined && activeStep >= 2 ? "true" : "false"}
              >
                <span>30 min · Free</span>
                <span>{step !== undefined && activeStep >= 3 ? "Booked" : "Book"}</span>
              </div>
            </div>
          </div>
        </div>
        {currentLabel ? <span className="visual-current">{currentLabel}</span> : null}
      </div>
    );
  }

  if (id === "integration") {
    // One row per demo step. Static thumbnails (no steps) are shorter, so they show the summary rows only.
    const calls = [
      { method: "POST", target: "/webhooks/order", result: "202", summary: true },
      { method: "CHECK", target: "payload schema", result: "valid", summary: false },
      { method: "AUTH", target: "server credentials", result: "ok", summary: true },
      { method: "LLM", target: "classify request", result: "200", summary: true },
      { method: "SYNC", target: "CRM record", result: "retry", summary: false },
      { method: "LOG", target: "2 systems updated", result: "done", summary: true },
    ].map((call, index) => ({ ...call, index }));
    const rows = steps ? calls : calls.filter((call) => call.summary);

    return (
      <div
        aria-label="Illustrative integration log: a webhook is validated, authorized, classified by an AI model, synchronized with a retry and logged"
        className="visual-frame"
        data-playing={playing && !completed ? "true" : "false"}
        role="img"
      >
        <span className="visual-tag">Illustrative</span>
        <div className="integration-visual">
          {rows.map((call) => {
            const state = stateFor(step, call.index);
            return (
              <div
                className="api-row"
                data-active={state.active ? "true" : "false"}
                data-complete={state.complete ? "true" : "false"}
                key={call.method}
              >
                <span className="api-method">{call.method}</span>
                <span className="api-target">{call.target}</span>
                <span className="api-result">{call.result}</span>
              </div>
            );
          })}
        </div>
        {currentLabel ? <span className="visual-current">{currentLabel}</span> : null}
      </div>
    );
  }

  return (
    <div
      aria-label="Illustrative analytics chart with bars and a trend line"
      className="visual-frame"
      data-playing={playing && !completed ? "true" : "false"}
      role="img"
    >
      <span className="visual-tag">Illustrative</span>
      <div className="data-visual">
        <div className="chart-grid" />
        <div className="chart-bars">
          {chartHeights.map((height, index) => (
            <span
              className="chart-bar"
              data-active={step !== undefined && activeStep >= 2 && index % 2 === 0 ? "true" : "false"}
              key={`${height}-${index}`}
              style={{
                animationDelay: `${index * 0.06}s`,
                height: `${height}px`,
              }}
            />
          ))}
        </div>
        <svg
          aria-hidden="true"
          className="chart-line"
          preserveAspectRatio="none"
          viewBox="0 0 480 200"
        >
          <path d="M26 150C80 140 110 120 160 126S240 80 300 92S390 50 454 42" />
        </svg>
        <span className="chart-chip">
          {step !== undefined && activeStep >= 3 ? "Updated view" : "Sample data"}
        </span>
      </div>
      {currentLabel ? <span className="visual-current">{currentLabel}</span> : null}
    </div>
  );
}

function WorkflowNode({
  node,
  step,
  accent = false,
}: {
  node: { label: string; index: number };
  step?: number;
  accent?: boolean;
}) {
  const state = stateFor(step, node.index);
  return (
    <div
      className={`workflow-node${accent ? " is-accent" : ""}`}
      data-active={state.active ? "true" : "false"}
      data-complete={state.complete ? "true" : "false"}
    >
      {node.label}
    </div>
  );
}
