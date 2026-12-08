// Contact-form relay for Cloudflare Pages Functions (`functions/api/lead.js` wires it to /api/lead).
//
// Browser (same origin) -> this relay -> Cloudflare Turnstile siteverify -> Google Apps Script web app.
// The browser never sees the Apps Script URL, the Turnstile secret or the relay key. Success is returned ONLY
// when Apps Script confirms the lead was stored and returns a valid XS- reference. Everything else is an error
// the page must show as "not confirmed". No visitor data is ever logged.
//
// Kept free of framework imports so it runs unchanged in Workers and in Node's test runner.

export const MAX_BODY_BYTES = 16 * 1024;
export const DEFAULT_TIMEOUTS = { turnstileMs: 8000, upstreamMs: 20000 };
export const SITEVERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
export const INQUIRY_TYPES = [
  "General enquiry",
  "AI Voice Agents",
  "AI & Business Workflow Automation",
  "Custom AI Agents & Assistants",
  "Small Business Digital Transformation",
  "Data Analytics & Business Intelligence",
  "AI Integration & API Engineering",
  "Other",
];

const LEAD_ID = /^XS-\d{5,}$/;
const SUBMISSION_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const EMAIL = /^[^\s@]{1,64}@[^\s@]+\.[A-Za-z]{2,}$/;
const APPS_SCRIPT = /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/;
const REDIRECT_HOST = "script.googleusercontent.com";
const MIN_SECRET_LENGTH = 32;

// Upstream (Apps Script) error codes and the status the relay answers with. Configuration problems upstream are
// reported as not_configured without detail, so callers learn nothing about the backend.
const UPSTREAM_ERRORS = {
  invalid_input: 400,
  too_fast: 422,
  form_expired: 422,
  sensitive_data: 422,
  spam_suspected: 422,
  rate_limited: 429,
  capacity_reached: 429,
  busy: 503,
  too_large: 413,
  bad_request: 502,
  unauthorized: 503,
  not_configured: 503,
  server_error: 502,
};
const MASKED = { unauthorized: "not_configured", bad_request: "upstream_error", server_error: "upstream_error" };
const FORM_FIELDS = ["name", "email", "company", "inquiryType", "message", "submissionId", "filledInMs", "turnstileToken"];

const SECURITY_HEADERS = {
  "content-type": "application/json; charset=utf-8",
  "cache-control": "no-store",
  "x-content-type-options": "nosniff",
  "referrer-policy": "no-referrer",
  "x-frame-options": "DENY",
};

/** @param {number} status @param {Record<string, unknown>} body @param {Record<string, string>} [extra] */
function json(status, body, extra = {}) {
  return new Response(JSON.stringify(body), { status, headers: { ...SECURITY_HEADERS, ...extra } });
}

const fail = (status, error, extra) => json(status, { ok: false, error, ...extra });

function list(value) {
  return String(value || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

/** Validated configuration, or null when anything required is missing or malformed. */
export function readConfig(env = {}) {
  const config = {
    siteKey: String(env.TURNSTILE_SITE_KEY || "").trim(),
    secret: String(env.TURNSTILE_SECRET_KEY || "").trim(),
    appsScriptUrl: String(env.APPS_SCRIPT_URL || "").trim(),
    relaySecret: String(env.RELAY_SHARED_SECRET || ""),
    origins: list(env.ALLOWED_ORIGINS),
    hostnames: list(env.TURNSTILE_EXPECTED_HOSTNAMES),
  };
  const ok =
    config.siteKey &&
    config.secret &&
    APPS_SCRIPT.test(config.appsScriptUrl) &&
    config.relaySecret.length >= MIN_SECRET_LENGTH &&
    config.origins.length > 0 &&
    config.origins.every((origin) => /^https?:\/\/[^/\s]+$/.test(origin));
  return ok ? config : null;
}

/** GET /api/lead: tells the page whether the online form can be used. Exposes only the public site key. */
export function handleLeadConfig(env) {
  const config = readConfig(env);
  return json(200, config ? { configured: true, siteKey: config.siteKey } : { configured: false });
}

export function methodNotAllowed() {
  return json(405, { ok: false, error: "method_not_allowed" }, { allow: "GET, POST" });
}

// Best-effort per-isolate limiter. Isolates are not shared, so this only slows bursts; Turnstile and the
// backend caps are the real controls. IPs are kept in memory only, never logged.
export function createRateLimiter({ limit = 5, windowMs = 10 * 60 * 1000, now = Date.now } = {}) {
  const hits = new Map();
  return (key) => {
    const time = now();
    const recent = (hits.get(key) || []).filter((t) => time - t < windowMs);
    recent.push(time);
    hits.set(key, recent);
    if (hits.size > 5000) hits.clear(); // bound memory under attack
    return recent.length <= limit;
  };
}
const defaultLimiter = createRateLimiter();

async function readLimited(request, maxBytes) {
  const declared = Number(request.headers.get("content-length") || "0");
  if (declared > maxBytes) return { tooLarge: true };
  if (!request.body) return { text: "" };
  const reader = request.body.getReader();
  const chunks = [];
  let size = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel();
      return { tooLarge: true };
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(size);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return { text: new TextDecoder().decode(bytes) };
}

/** Mirrors the backend rules so most mistakes are answered without spending a Turnstile check or a backend call. */
export function validateLead(body) {
  const bad = [];
  const text = (key, { min = 0, max, required = false }) => {
    const value = body[key];
    if (value === undefined || value === null || value === "") {
      if (required) bad.push(key);
      return "";
    }
    if (typeof value !== "string") {
      bad.push(key);
      return "";
    }
    const trimmed = value.trim();
    if (trimmed.length < min || trimmed.length > max || (required && !trimmed)) bad.push(key);
    return trimmed;
  };
  const lead = {
    name: text("name", { min: 2, max: 100, required: true }),
    email: text("email", { min: 5, max: 254, required: true }).toLowerCase(),
    company: text("company", { max: 150 }),
    inquiryType: text("inquiryType", { max: 80 }) || "General enquiry",
    message: text("message", { min: 10, max: 2000, required: true }),
    submissionId: text("submissionId", { max: 36, required: true }).toLowerCase(),
    turnstileToken: text("turnstileToken", { max: 2048, required: true }),
    filledInMs: body.filledInMs,
  };
  if (lead.email && !EMAIL.test(lead.email)) bad.push("email");
  if (!INQUIRY_TYPES.includes(lead.inquiryType)) bad.push("inquiryType");
  if (lead.submissionId && !SUBMISSION_ID.test(lead.submissionId)) bad.push("submissionId");
  if (typeof lead.filledInMs !== "number" || !Number.isFinite(lead.filledInMs) || lead.filledInMs < 0) bad.push("filledInMs");
  const fields = [...new Set(bad)];
  return fields.length ? { ok: false, fields } : { ok: true, lead };
}

async function fetchWithTimeout(fetchImpl, url, init, ms) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    return await fetchImpl(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function verifyTurnstile({ fetchImpl, config, token, ip, timeoutMs }) {
  const form = new URLSearchParams({ secret: config.secret, response: token, idempotency_key: crypto.randomUUID() });
  if (ip) form.set("remoteip", ip);
  // One retry on a network or 5xx failure, reusing the idempotency key so a retry is not counted as a replay.
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const response = await fetchWithTimeout(
        fetchImpl,
        SITEVERIFY_URL,
        { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: form.toString() },
        timeoutMs,
      );
      if (response.status >= 500) continue;
      const result = await response.json();
      if (result?.success !== true) return "failed";
      if (config.hostnames.length && !config.hostnames.includes(result.hostname)) return "failed";
      return "passed";
    } catch {
      // network error or timeout: retry once, then report unavailable
    }
  }
  return "unavailable";
}

/** Posts to Apps Script and follows only its documented one-time redirect to script.googleusercontent.com. */
async function callAppsScript({ fetchImpl, config, payload, timeoutMs }) {
  const deadline = Date.now() + timeoutMs;
  const remaining = () => Math.max(1, deadline - Date.now());
  let response = await fetchWithTimeout(
    fetchImpl,
    config.appsScriptUrl,
    { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload), redirect: "manual" },
    remaining(),
  );
  if ([301, 302, 303, 307, 308].includes(response.status)) {
    const location = response.headers.get("location") || "";
    let target;
    try {
      target = new URL(location);
    } catch {
      return { invalid: true };
    }
    if (target.protocol !== "https:" || target.hostname !== REDIRECT_HOST) return { invalid: true };
    response = await fetchWithTimeout(fetchImpl, target.toString(), { method: "GET", redirect: "manual" }, remaining());
  }
  if (response.status !== 200) return { invalid: true };
  const text = await response.text();
  if (text.length > MAX_BODY_BYTES) return { invalid: true };
  try {
    return { data: JSON.parse(text) };
  } catch {
    return { invalid: true };
  }
}

/** Turns the Apps Script reply into the relay's answer. Never reports success without a valid reference. */
export function interpretUpstream(data) {
  if (!data || typeof data !== "object" || typeof data.ok !== "boolean") return fail(502, "upstream_invalid");
  if (data.ok) {
    if (typeof data.id !== "string" || !LEAD_ID.test(data.id)) return fail(502, "upstream_invalid");
    return json(200, data.duplicate === true ? { ok: true, id: data.id, duplicate: true } : { ok: true, id: data.id });
  }
  const status = UPSTREAM_ERRORS[data.error];
  if (!status) return fail(502, "upstream_invalid");
  const error = MASKED[data.error] || data.error;
  const fields = Array.isArray(data.fields) ? data.fields.filter((field) => FORM_FIELDS.includes(field)) : undefined;
  return fail(status, error, error === "invalid_input" && fields?.length ? { fields } : undefined);
}

/**
 * POST /api/lead.
 * @param {Request} request
 * @param {Record<string, string>} env
 * @param {{ fetchImpl?: typeof fetch, limiter?: (key: string) => boolean, timeouts?: typeof DEFAULT_TIMEOUTS }} [deps]
 */
export async function handleLeadPost(request, env, deps = {}) {
  const { fetchImpl = fetch, limiter = defaultLimiter, timeouts = DEFAULT_TIMEOUTS } = deps;
  const config = readConfig(env);
  if (!config) return fail(503, "not_configured");

  const origin = request.headers.get("origin");
  if (!origin || !config.origins.includes(origin)) return fail(403, "forbidden_origin");
  if (!(request.headers.get("content-type") || "").toLowerCase().startsWith("application/json")) {
    return fail(415, "unsupported_media_type");
  }

  const { text, tooLarge } = await readLimited(request, MAX_BODY_BYTES);
  if (tooLarge) return fail(413, "too_large");
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    return fail(400, "bad_request");
  }
  if (!body || typeof body !== "object" || Array.isArray(body)) return fail(400, "bad_request");

  // Honeypot first: no Turnstile check or backend call is spent on it.
  if (typeof body.website === "string" ? body.website.trim() : body.website) return fail(422, "spam_suspected");

  const checked = validateLead(body);
  if (!checked.ok) return fail(400, "invalid_input", { fields: checked.fields });
  const { lead } = checked;

  const ip = request.headers.get("cf-connecting-ip") || "";
  if (!limiter(ip || "unknown")) return fail(429, "rate_limited");

  const verdict = await verifyTurnstile({ fetchImpl, config, token: lead.turnstileToken, ip, timeoutMs: timeouts.turnstileMs });
  if (verdict === "unavailable") return fail(503, "verification_unavailable");
  if (verdict !== "passed") return fail(403, "verification_failed");

  // Only whitelisted fields are forwarded; the token is not, and the relay key is added here, never by the browser.
  const payload = {
    name: lead.name,
    email: lead.email,
    company: lead.company,
    inquiryType: lead.inquiryType,
    message: lead.message,
    source: "Contact Form",
    website: "",
    filledInMs: lead.filledInMs,
    submissionId: lead.submissionId,
    relayKey: config.relaySecret,
  };

  let upstream;
  try {
    upstream = await callAppsScript({ fetchImpl, config, payload, timeoutMs: timeouts.upstreamMs });
  } catch (error) {
    // A timeout may still have stored the lead: the page says "not confirmed", and a retry with the same
    // submissionId returns the original reference instead of a second row.
    return fail(error?.name === "AbortError" ? 504 : 502, error?.name === "AbortError" ? "upstream_timeout" : "upstream_unreachable");
  }
  if (upstream.invalid) return fail(502, "upstream_invalid");
  return interpretUpstream(upstream.data);
}
