"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { CTA } from "@/components/ui/cta";
import { BOOKING_URL, CONTACT_EMAIL, services } from "@/lib/content";

// Same-origin relay (Cloudflare Pages Function). GET says whether the form is configured; POST submits.
const ENDPOINT = "/api/lead";
const TURNSTILE_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
const CONFIG_TIMEOUT_MS = 8000;
const SUBMIT_TIMEOUT_MS = 25000;
const LEAD_ID = /^XS-\d{5,}$/;
const EMAIL = /^[^\s@]{1,64}@[^\s@]+\.[A-Za-z]{2,}$/;

type TurnstileOptions = {
  sitekey: string;
  theme?: "light" | "dark" | "auto";
  size?: "normal" | "flexible" | "compact";
  callback?: (token: string) => void;
  "expired-callback"?: () => void;
  "error-callback"?: () => void;
};
type TurnstileApi = {
  render: (element: HTMLElement, options: TurnstileOptions) => string;
  reset: (widgetId?: string) => void;
  remove: (widgetId: string) => void;
};
declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

type Field = "name" | "email" | "company" | "inquiryType" | "message";
type Values = Record<Field, string>;
type Errors = Partial<Record<Field, string>>;
type Phase = "loading" | "ready" | "unavailable";
type Tone = "check" | "not_confirmed" | "use_email";
type Status =
  | { kind: "idle" }
  | { kind: "submitting" }
  | { kind: "success"; id: string; email: string }
  | { kind: "error"; tone: Tone; message: string };
type SendResult = { ok: true; id: string } | { ok: false; error: string; fields?: string[] };

const FIELD_ORDER: readonly Field[] = ["name", "email", "company", "inquiryType", "message"];
const EMPTY: Values = { name: "", email: "", company: "", inquiryType: "General enquiry", message: "" };
const FIELD_MESSAGES: Record<Field, string> = {
  name: "Please enter your name (2 to 100 characters).",
  email: "Please enter a valid email address.",
  company: "Please keep the company name under 150 characters.",
  inquiryType: "Please choose a service.",
  message: "Please describe what you need in 10 to 2,000 characters.",
};
const INQUIRY_OPTIONS = [
  { value: "General enquiry", label: "Not sure yet" },
  ...services.map((service) => ({ value: service.title, label: service.title })),
  { value: "Other", label: "Something else" },
];
const NOT_CONFIRMED = `We could not confirm that your message was received. Please try again in a moment, or email ${CONTACT_EMAIL} or book a call instead.`;

function newSubmissionId(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function validate(values: Values): Errors {
  const errors: Errors = {};
  const name = values.name.trim();
  const email = values.email.trim();
  const message = values.message.trim();
  if (name.length < 2 || name.length > 100) errors.name = FIELD_MESSAGES.name;
  if (!EMAIL.test(email) || email.length > 254) errors.email = FIELD_MESSAGES.email;
  if (values.company.trim().length > 150) errors.company = FIELD_MESSAGES.company;
  if (!INQUIRY_OPTIONS.some((option) => option.value === values.inquiryType)) errors.inquiryType = FIELD_MESSAGES.inquiryType;
  if (message.length < 10 || message.length > 2000) errors.message = FIELD_MESSAGES.message;
  return errors;
}

function describe(error: string): { tone: Tone; message: string } {
  switch (error) {
    case "invalid_input":
      return { tone: "check", message: "Please check the highlighted fields and send again." };
    case "verification_failed":
      return { tone: "check", message: "The security check did not complete. Please try again." };
    case "sensitive_data":
      return { tone: "check", message: "Please remove passwords, card numbers or similar details from your message, then send it again." };
    case "too_fast":
      return { tone: "check", message: "That was sent very quickly. Please check your details and send it again." };
    case "form_expired":
      return { tone: "check", message: "This page has been open for a long time. Please reload it and send your message again." };
    case "rate_limited":
    case "capacity_reached":
      return { tone: "use_email", message: `We are receiving a lot of messages right now. Please email ${CONTACT_EMAIL} or book a call instead.` };
    case "spam_suspected":
      return { tone: "use_email", message: `We could not accept this message automatically. Please email ${CONTACT_EMAIL} instead.` };
    default:
      // Network errors, timeouts, malformed or unreadable replies and server problems: never shown as received.
      return { tone: "not_confirmed", message: NOT_CONFIRMED };
  }
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

/** Success only for HTTP 200 with ok:true and a valid XS- reference. Anything else is not confirmed. */
async function sendLead(payload: Record<string, unknown>): Promise<SendResult> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), SUBMIT_TIMEOUT_MS);
  try {
    const response = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json" },
      body: JSON.stringify(payload),
      cache: "no-store",
      credentials: "same-origin",
      signal: controller.signal,
    });
    let data: unknown;
    try {
      data = await response.json();
    } catch {
      return { ok: false, error: "malformed_response" };
    }
    if (response.ok && isRecord(data) && data.ok === true && typeof data.id === "string" && LEAD_ID.test(data.id)) {
      return { ok: true, id: data.id };
    }
    if (isRecord(data) && data.ok === false && typeof data.error === "string") {
      const fields = Array.isArray(data.fields) ? data.fields.filter((f): f is string => typeof f === "string") : undefined;
      return { ok: false, error: data.error, fields };
    }
    return { ok: false, error: "malformed_response" };
  } catch (error) {
    return { ok: false, error: error instanceof DOMException && error.name === "AbortError" ? "timeout" : "network_error" };
  } finally {
    window.clearTimeout(timer);
  }
}

let turnstileLoader: Promise<TurnstileApi> | null = null;
function loadTurnstile(): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (!turnstileLoader) {
    turnstileLoader = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = TURNSTILE_SRC;
      script.async = true;
      script.onload = () => (window.turnstile ? resolve(window.turnstile) : reject(new Error("turnstile_missing")));
      script.onerror = () => {
        turnstileLoader = null;
        reject(new Error("turnstile_failed"));
      };
      document.head.appendChild(script);
    });
  }
  return turnstileLoader;
}

function Fallback({ title, copy }: { title: string; copy: string }) {
  return (
    <div className="lead-form-card lead-form-fallback" data-form-state="unavailable">
      <p className="content-card-label">{title}</p>
      <p className="mt-3">{copy}</p>
      <div className="lead-form-fallback-actions">
        <a className="cta cta-secondary" href={`mailto:${CONTACT_EMAIL}`}>
          <span>Email {CONTACT_EMAIL}</span>
        </a>
        <CTA href={BOOKING_URL}>Book a Free Discovery Call</CTA>
      </div>
    </div>
  );
}

export function ContactForm() {
  const id = useId();
  const [phase, setPhase] = useState<Phase>("loading");
  const [siteKey, setSiteKey] = useState("");
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [token, setToken] = useState("");
  const [verification, setVerification] = useState<"pending" | "ready" | "failed">("pending");
  const submissionId = useRef("");
  const startedAt = useRef(0);
  const widgetBox = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const statusBox = useRef<HTMLDivElement>(null);
  const honeypot = useRef<HTMLInputElement>(null);
  const fields = useRef<Partial<Record<Field, HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | null>>>({});
  const showForm = status.kind !== "success";

  // One reference per form: retries reuse it, so a lead is never stored twice.
  useEffect(() => {
    submissionId.current = newSubmissionId();
    startedAt.current = Date.now();
    let active = true;
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), CONFIG_TIMEOUT_MS);
    fetch(ENDPOINT, { headers: { accept: "application/json" }, cache: "no-store", signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((data: unknown) => {
        if (!active) return;
        if (isRecord(data) && data.configured === true && typeof data.siteKey === "string" && data.siteKey) {
          setSiteKey(data.siteKey);
          setPhase("ready");
        } else {
          setPhase("unavailable");
        }
      })
      .catch(() => {
        if (active) setPhase("unavailable");
      })
      .finally(() => window.clearTimeout(timer));
    return () => {
      active = false;
      controller.abort();
      window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    if (phase !== "ready" || !showForm || !widgetBox.current) return;
    let active = true;
    loadTurnstile()
      .then((api) => {
        if (!active || !widgetBox.current) return;
        widgetId.current = api.render(widgetBox.current, {
          sitekey: siteKey,
          theme: document.documentElement.dataset.theme === "light" ? "light" : "dark",
          size: "flexible",
          callback: (value) => {
            setToken(value);
            setVerification("ready");
          },
          "expired-callback": () => {
            setToken("");
            setVerification("pending");
          },
          "error-callback": () => {
            setToken("");
            setVerification("failed");
          },
        });
      })
      .catch(() => {
        if (active) setVerification("failed");
      });
    return () => {
      active = false;
      if (widgetId.current && window.turnstile) window.turnstile.remove(widgetId.current);
      widgetId.current = null;
    };
  }, [phase, siteKey, showForm]);

  // Move focus to the outcome so screen-reader and keyboard users hear it.
  useEffect(() => {
    if (status.kind === "success" || status.kind === "error") statusBox.current?.focus();
  }, [status]);

  const resetVerification = () => {
    setToken("");
    setVerification("pending");
    if (widgetId.current && window.turnstile) window.turnstile.reset(widgetId.current);
  };

  const update = (field: Field, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    if (errors[field]) setErrors((current) => ({ ...current, [field]: undefined }));
  };

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status.kind === "submitting") return;
    const found = validate(values);
    setErrors(found);
    const firstInvalid = FIELD_ORDER.find((field) => found[field]);
    if (firstInvalid) {
      setStatus({ kind: "idle" });
      fields.current[firstInvalid]?.focus();
      return;
    }
    if (!token) {
      setStatus({
        kind: "error",
        tone: verification === "failed" ? "use_email" : "check",
        message:
          verification === "failed"
            ? `The security check could not load. Please email ${CONTACT_EMAIL} or book a call instead.`
            : "Please complete the security check above the button, then send again.",
      });
      return;
    }
    setStatus({ kind: "submitting" });
    const result = await sendLead({
      name: values.name.trim(),
      email: values.email.trim(),
      company: values.company.trim(),
      inquiryType: values.inquiryType,
      message: values.message.trim(),
      website: honeypot.current?.value ?? "",
      filledInMs: Date.now() - startedAt.current,
      submissionId: submissionId.current,
      turnstileToken: token,
    });
    if (result.ok) {
      setStatus({ kind: "success", id: result.id, email: values.email.trim() });
      return;
    }
    resetVerification(); // tokens are single-use; the same submissionId keeps a retry idempotent
    if (result.fields?.length) {
      const serverErrors: Errors = {};
      for (const field of result.fields) {
        if ((FIELD_ORDER as readonly string[]).includes(field)) serverErrors[field as Field] = FIELD_MESSAGES[field as Field];
      }
      setErrors(serverErrors);
    }
    setStatus({ kind: "error", ...describe(result.error) });
  }

  const startOver = () => {
    submissionId.current = newSubmissionId();
    startedAt.current = Date.now();
    setValues(EMPTY);
    setErrors({});
    setToken("");
    setVerification("pending");
    setStatus({ kind: "idle" });
  };

  if (phase === "unavailable") {
    return (
      <Fallback
        copy="Our online form is not available at the moment. Email your project requirements and we will reply by email, or book a free discovery call."
        title="Send your message by email"
      />
    );
  }

  if (phase === "loading") {
    return (
      <div aria-busy="true" className="lead-form-card" data-form-state="loading">
        <p className="content-card-label">Send a message</p>
        <p className="mt-3">Preparing the secure form…</p>
        <noscript>
          <p className="mt-3">
            The form needs JavaScript. Email <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> or{" "}
            <a href={BOOKING_URL} rel="noopener noreferrer" target="_blank">
              book a free discovery call
            </a>
            .
          </p>
        </noscript>
      </div>
    );
  }

  if (status.kind === "success") {
    return (
      <div className="lead-form-card lead-form-success" data-form-state="success">
        <div aria-live="polite" ref={statusBox} role="status" tabIndex={-1}>
          <p className="content-card-label">Message received</p>
          <h3 className="lead-form-title">Thank you. Your reference is {status.id}.</h3>
          <p className="mt-3">
            Your message is stored and we will reply by email to <strong>{status.email}</strong>. Please quote{" "}
            {status.id} if you contact us about it.
          </p>
        </div>
        <button className="cta cta-secondary mt-6" onClick={startOver} type="button">
          <span>Send another message</span>
        </button>
      </div>
    );
  }

  const described = (field: Field, hint?: string) =>
    [hint ? `${id}-${field}-hint` : "", errors[field] ? `${id}-${field}-error` : ""].filter(Boolean).join(" ") || undefined;
  const errorFor = (field: Field) =>
    errors[field] ? (
      <p className="lead-form-error" id={`${id}-${field}-error`}>
        {errors[field]}
      </p>
    ) : null;
  const submitting = status.kind === "submitting";

  return (
    <form
      aria-busy={submitting}
      aria-labelledby={`${id}-title`}
      className="lead-form-card lead-form"
      data-form-state={status.kind}
      noValidate
      onSubmit={onSubmit}
    >
      <p className="content-card-label" id={`${id}-title`}>
        Send a message
      </p>

      <div className="lead-form-grid">
        <div className="lead-form-field">
          <label htmlFor={`${id}-name`}>Name</label>
          <input
            aria-describedby={described("name")}
            aria-invalid={Boolean(errors.name)}
            aria-required="true"
            autoComplete="name"
            id={`${id}-name`}
            maxLength={100}
            name="name"
            onChange={(event) => update("name", event.target.value)}
            ref={(node) => {
              fields.current.name = node;
            }}
            type="text"
            value={values.name}
          />
          {errorFor("name")}
        </div>

        <div className="lead-form-field">
          <label htmlFor={`${id}-email`}>Email</label>
          <input
            aria-describedby={described("email")}
            aria-invalid={Boolean(errors.email)}
            aria-required="true"
            autoComplete="email"
            id={`${id}-email`}
            inputMode="email"
            maxLength={254}
            name="email"
            onChange={(event) => update("email", event.target.value)}
            ref={(node) => {
              fields.current.email = node;
            }}
            type="email"
            value={values.email}
          />
          {errorFor("email")}
        </div>

        <div className="lead-form-field">
          <label htmlFor={`${id}-company`}>
            Company <span className="lead-form-optional">(optional)</span>
          </label>
          <input
            aria-describedby={described("company")}
            aria-invalid={Boolean(errors.company)}
            autoComplete="organization"
            id={`${id}-company`}
            maxLength={150}
            name="company"
            onChange={(event) => update("company", event.target.value)}
            ref={(node) => {
              fields.current.company = node;
            }}
            type="text"
            value={values.company}
          />
          {errorFor("company")}
        </div>

        <div className="lead-form-field">
          <label htmlFor={`${id}-inquiryType`}>Service of interest</label>
          <select
            aria-describedby={described("inquiryType")}
            aria-invalid={Boolean(errors.inquiryType)}
            id={`${id}-inquiryType`}
            name="inquiryType"
            onChange={(event) => update("inquiryType", event.target.value)}
            ref={(node) => {
              fields.current.inquiryType = node;
            }}
            value={values.inquiryType}
          >
            {INQUIRY_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          {errorFor("inquiryType")}
        </div>

        <div className="lead-form-field lead-form-wide">
          <label htmlFor={`${id}-message`}>Project requirements</label>
          <p className="lead-form-hint" id={`${id}-message-hint`}>
            What should the system do, which tools do you use today, and what would a good outcome look like? 10 to
            2,000 characters. Please do not include passwords or payment details.
          </p>
          <textarea
            aria-describedby={described("message", "hint")}
            aria-invalid={Boolean(errors.message)}
            aria-required="true"
            id={`${id}-message`}
            maxLength={2000}
            name="message"
            onChange={(event) => update("message", event.target.value)}
            ref={(node) => {
              fields.current.message = node;
            }}
            rows={6}
            value={values.message}
          />
          {errorFor("message")}
        </div>
      </div>

      {/* Honeypot: hidden from people and assistive technology; bots fill it in. */}
      <div aria-hidden="true" className="lead-form-trap">
        <label htmlFor={`${id}-website`}>Leave this field empty</label>
        <input autoComplete="off" defaultValue="" id={`${id}-website`} name="website" ref={honeypot} tabIndex={-1} type="text" />
      </div>

      <p className="lead-form-privacy">
        We use these details only to reply to your enquiry. The form is protected by Cloudflare Turnstile, and your
        message is stored privately in our Google account. Read the <a href="/privacy/">privacy notice (draft)</a>.
      </p>

      <div className="lead-form-verify" data-verification={verification} ref={widgetBox} />

      <div className="lead-form-actions">
        <button className="cta cta-primary cta-lg" disabled={submitting} type="submit">
          <span>{submitting ? "Sending…" : "Send message"}</span>
        </button>
        <a className="section-link" href={`mailto:${CONTACT_EMAIL}`}>
          Or email {CONTACT_EMAIL}
        </a>
      </div>

      <div
        aria-live={status.kind === "error" ? "assertive" : "polite"}
        className="lead-form-status"
        data-tone={status.kind === "error" ? status.tone : undefined}
        ref={statusBox}
        role={status.kind === "error" ? "alert" : "status"}
        tabIndex={-1}
      >
        {submitting ? "Sending your message…" : null}
        {status.kind === "error" ? (
          <>
            <p>{status.message}</p>
            {status.tone !== "check" ? (
              <p className="lead-form-status-links">
                <a href={`mailto:${CONTACT_EMAIL}`}>Email {CONTACT_EMAIL}</a>
                <a href={BOOKING_URL} rel="noopener noreferrer" target="_blank">
                  Book a Free Discovery Call<span className="sr-only"> (opens in a new tab)</span>
                </a>
              </p>
            ) : null}
          </>
        ) : null}
      </div>
    </form>
  );
}
