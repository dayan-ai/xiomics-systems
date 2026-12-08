// Relay tests with mocked Turnstile and Apps Script (no network). Run: npm run test:relay
// These prove the relay's logic only; the real services are verified in the owner-run integration checklist.
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { createRateLimiter, handleLeadConfig, handleLeadPost, interpretUpstream, methodNotAllowed } from "./lead-relay.mjs";

const ORIGIN = "https://www.xiomics.systems";
const EXEC = "https://script.google.com/macros/s/AKfycbTESTONLY123/exec";
const ENV = {
  TURNSTILE_SITE_KEY: "1x00000000000000000000AA", // Cloudflare's documented always-pass test site key
  TURNSTILE_SECRET_KEY: "test-turnstile-secret",
  APPS_SCRIPT_URL: EXEC,
  RELAY_SHARED_SECRET: "test-relay-shared-secret-000000000000000",
  ALLOWED_ORIGINS: `${ORIGIN}, https://xiomics.pages.dev`,
};
const SECRETS = [ENV.TURNSTILE_SECRET_KEY, ENV.RELAY_SHARED_SECRET, EXEC];

const form = (overrides = {}) => ({
  name: "Alex Morgan",
  email: "alex@example.com",
  company: "Morgan Plumbing",
  inquiryType: "AI Integration & API Engineering",
  message: "We need our booking tool to sync with our CRM reliably.",
  website: "",
  filledInMs: 20000,
  submissionId: randomUUID(),
  turnstileToken: "XXXX.DUMMY.TOKEN.XXXX",
  ...overrides,
});

function request(body, { origin = ORIGIN, contentType = "application/json", headers = {} } = {}) {
  const init = { method: "POST", headers: { "cf-connecting-ip": "203.0.113.7", ...headers } };
  if (origin) init.headers.origin = origin;
  if (contentType) init.headers["content-type"] = contentType;
  init.body = typeof body === "string" ? body : JSON.stringify(body);
  return new Request(`${ORIGIN}/api/lead`, init);
}

const jsonResponse = (data, status = 200, headers = {}) =>
  new Response(typeof data === "string" ? data : JSON.stringify(data), { status, headers: { "content-type": "application/json", ...headers } });

/** A scripted fetch: records calls; Turnstile and Apps Script answers are configurable per test. */
function mockFetch({ turnstile = { success: true, hostname: "www.xiomics.systems" }, upstream = { ok: true, id: "XS-00042", notification: "sent" }, redirect = true } = {}) {
  const calls = [];
  const fetchImpl = async (url, init = {}) => {
    calls.push({ url: String(url), init });
    if (String(url).startsWith("https://challenges.cloudflare.com/")) {
      if (typeof turnstile === "function") return turnstile(init);
      return jsonResponse(turnstile);
    }
    if (url === EXEC) {
      if (typeof upstream === "function") return upstream(init);
      if (!redirect) return jsonResponse(upstream);
      return new Response(null, { status: 302, headers: { location: "https://script.googleusercontent.com/macros/echo?user_content_key=abc" } });
    }
    if (String(url).startsWith("https://script.googleusercontent.com/")) {
      return typeof upstream === "string" ? new Response(upstream, { status: 200 }) : jsonResponse(upstream);
    }
    throw new Error(`unexpected fetch ${url}`);
  };
  return { fetchImpl, calls };
}

const allow = () => true;
async function post(body, { env = ENV, fetch = mockFetch(), limiter = allow, timeouts, ...options } = {}) {
  const response = await handleLeadPost(request(body, options), env, { fetchImpl: fetch.fetchImpl, limiter, timeouts });
  const text = await response.text();
  for (const secret of SECRETS) assert.ok(!text.includes(secret), "a secret must never appear in a response");
  return { status: response.status, body: JSON.parse(text), headers: response.headers, calls: fetch.calls };
}

describe("configuration endpoint and methods", () => {
  test("GET reports configured with only the public site key, or not configured", async () => {
    const configured = await handleLeadConfig(ENV).json();
    assert.deepEqual(configured, { configured: true, siteKey: ENV.TURNSTILE_SITE_KEY });
    assert.deepEqual(await handleLeadConfig({}).json(), { configured: false });
  });

  test("other methods get 405 with an Allow header", async () => {
    const response = methodNotAllowed();
    assert.equal(response.status, 405);
    assert.equal(response.headers.get("allow"), "GET, POST");
  });

  test("each missing or malformed setting means not_configured, without calling anything", async () => {
    const broken = [
      { TURNSTILE_SITE_KEY: "" },
      { TURNSTILE_SECRET_KEY: "" },
      { APPS_SCRIPT_URL: "" },
      { APPS_SCRIPT_URL: "https://evil.example/macros/s/x/exec" },
      { RELAY_SHARED_SECRET: "too-short" },
      { ALLOWED_ORIGINS: "" },
      { ALLOWED_ORIGINS: "www.xiomics.systems" },
    ];
    for (const patch of broken) {
      const fetch = mockFetch();
      const result = await post(form(), { env: { ...ENV, ...patch }, fetch });
      assert.equal(result.status, 503, JSON.stringify(patch));
      assert.deepEqual(result.body, { ok: false, error: "not_configured" });
      assert.equal(fetch.calls.length, 0);
    }
  });
});

describe("request screening before any external call", () => {
  test("foreign or missing Origin is forbidden", async () => {
    assert.equal((await post(form(), { origin: "https://evil.example" })).body.error, "forbidden_origin");
    assert.equal((await post(form(), { origin: null })).body.error, "forbidden_origin");
  });

  test("non-JSON content type, oversized and malformed bodies are refused", async () => {
    assert.equal((await post(form(), { contentType: "text/plain" })).status, 415);
    assert.equal((await post(form({ message: "x".repeat(17000) }))).body.error, "too_large");
    assert.equal((await post(form(), { headers: { "content-length": "999999" } })).body.error, "too_large");
    assert.equal((await post("{not json")).body.error, "bad_request");
    assert.equal((await post("[1,2]")).body.error, "bad_request");
  });

  test("invalid input names only the fields, mirroring the backend rules", async () => {
    const result = await post(form({ email: "nope", inquiryType: "Time travel", submissionId: "123", message: "short", filledInMs: "20" }));
    assert.equal(result.status, 400);
    assert.equal(result.body.error, "invalid_input");
    assert.deepEqual([...result.body.fields].sort(), ["email", "filledInMs", "inquiryType", "message", "submissionId"]);
    assert.equal(result.calls.length, 0);
  });

  test("a filled honeypot is refused without spending a Turnstile check or a backend call", async () => {
    const result = await post(form({ website: "https://spam.example" }));
    assert.deepEqual(result.body, { ok: false, error: "spam_suspected" });
    assert.equal(result.calls.length, 0);
  });

  test("the per-isolate limiter answers rate_limited after the burst limit", async () => {
    let clock = 0;
    const limiter = createRateLimiter({ limit: 2, windowMs: 1000, now: () => clock });
    assert.equal(limiter("ip"), true);
    assert.equal(limiter("ip"), true);
    assert.equal(limiter("ip"), false);
    clock = 2000;
    assert.equal(limiter("ip"), true);
    const denied = await post(form(), { limiter: () => false });
    assert.deepEqual(denied.body, { ok: false, error: "rate_limited" });
  });
});

describe("Turnstile verification", () => {
  test("sends the secret, token and visitor IP server-side, with an idempotency key", async () => {
    const result = await post(form());
    const verify = result.calls[0];
    assert.equal(verify.url, "https://challenges.cloudflare.com/turnstile/v0/siteverify");
    const params = new URLSearchParams(verify.init.body);
    assert.equal(params.get("secret"), ENV.TURNSTILE_SECRET_KEY);
    assert.equal(params.get("response"), "XXXX.DUMMY.TOKEN.XXXX");
    assert.equal(params.get("remoteip"), "203.0.113.7");
    assert.match(params.get("idempotency_key"), /^[0-9a-f-]{36}$/);
  });

  test("a failed challenge never reaches the backend", async () => {
    const fetch = mockFetch({ turnstile: { success: false, "error-codes": ["invalid-input-response"] } });
    const result = await post(form(), { fetch });
    assert.deepEqual(result.body, { ok: false, error: "verification_failed" });
    assert.equal(fetch.calls.filter((c) => c.url === EXEC).length, 0);
  });

  test("an unexpected hostname fails when expected hostnames are configured", async () => {
    const env = { ...ENV, TURNSTILE_EXPECTED_HOSTNAMES: "www.xiomics.systems" };
    const fetch = mockFetch({ turnstile: { success: true, hostname: "evil.example" } });
    assert.equal((await post(form(), { env, fetch })).body.error, "verification_failed");
  });

  test("Turnstile outage: one retry with the same idempotency key, then verification_unavailable", async () => {
    const keys = [];
    const fetch = mockFetch({
      turnstile: (init) => {
        keys.push(new URLSearchParams(init.body).get("idempotency_key"));
        return jsonResponse({}, 503);
      },
    });
    const result = await post(form(), { fetch });
    assert.equal(result.status, 503);
    assert.equal(result.body.error, "verification_unavailable");
    assert.equal(keys.length, 2);
    assert.equal(keys[0], keys[1]);
  });
});

describe("forwarding to Apps Script and truthful replies", () => {
  test("success: follows only the googleusercontent redirect and returns the reference", async () => {
    const result = await post(form());
    assert.equal(result.status, 200);
    assert.deepEqual(result.body, { ok: true, id: "XS-00042" });
    assert.equal(result.headers.get("cache-control"), "no-store");
    assert.equal(result.headers.get("x-content-type-options"), "nosniff");
    const upstream = result.calls.find((c) => c.url === EXEC);
    assert.equal(upstream.init.redirect, "manual");
    const forwarded = JSON.parse(upstream.init.body);
    assert.equal(forwarded.relayKey, ENV.RELAY_SHARED_SECRET);
    assert.equal(forwarded.source, "Contact Form");
    assert.equal(forwarded.turnstileToken, undefined, "the token is not forwarded");
    assert.deepEqual(Object.keys(forwarded).sort(), ["company", "email", "filledInMs", "inquiryType", "message", "name", "relayKey", "source", "submissionId", "website"]);
  });

  test("a direct 200 JSON reply (no redirect) is also accepted", async () => {
    assert.deepEqual((await post(form(), { fetch: mockFetch({ redirect: false }) })).body, { ok: true, id: "XS-00042" });
  });

  test("a retry with the same submissionId passes it through and returns the original reference", async () => {
    const submissionId = randomUUID();
    const fetch = mockFetch({ upstream: { ok: true, id: "XS-00007", duplicate: true } });
    const result = await post(form({ submissionId }), { fetch });
    assert.deepEqual(result.body, { ok: true, id: "XS-00007", duplicate: true });
    assert.equal(JSON.parse(result.calls.find((c) => c.url === EXEC).init.body).submissionId, submissionId);
  });

  test("a stored lead whose notification email failed is still a success", async () => {
    const fetch = mockFetch({ upstream: { ok: true, id: "XS-00043", notification: "failed" } });
    assert.deepEqual((await post(form(), { fetch })).body, { ok: true, id: "XS-00043" });
  });

  test("never success without a valid reference: malformed, HTML, missing or bad id, unknown error", async () => {
    const bad = ["<html>Sign in</html>", { ok: true }, { ok: true, id: "12" }, { ok: "yes", id: "XS-00001" }, { ok: false, error: "weird" }, []];
    for (const upstream of bad) {
      const result = await post(form(), { fetch: mockFetch({ upstream }) });
      assert.equal(result.status, 502, JSON.stringify(upstream));
      assert.deepEqual(result.body, { ok: false, error: "upstream_invalid" });
    }
  });

  test("a redirect to any other host is refused", async () => {
    const fetch = mockFetch({ upstream: () => new Response(null, { status: 302, headers: { location: "https://evil.example/echo" } }) });
    assert.deepEqual((await post(form(), { fetch })).body, { ok: false, error: "upstream_invalid" });
  });

  test("backend timeout is 504 upstream_timeout (not confirmed), unreachable is 502", async () => {
    const hang = mockFetch({
      upstream: (init) => new Promise((_resolve, reject) => init.signal.addEventListener("abort", () => reject(Object.assign(new Error("aborted"), { name: "AbortError" })))),
    });
    const timedOut = await post(form(), { fetch: hang, timeouts: { turnstileMs: 1000, upstreamMs: 30 } });
    assert.deepEqual([timedOut.status, timedOut.body], [504, { ok: false, error: "upstream_timeout" }]);
    const down = mockFetch({ upstream: () => Promise.reject(new TypeError("fetch failed")) });
    assert.deepEqual((await post(form(), { fetch: down })).body, { ok: false, error: "upstream_unreachable" });
  });

  test("backend refusals map to clear statuses; configuration problems are masked", () => {
    const cases = [
      [{ ok: false, error: "invalid_input", fields: ["email", "relayKey"] }, 400, { ok: false, error: "invalid_input", fields: ["email"] }],
      [{ ok: false, error: "rate_limited" }, 429, { ok: false, error: "rate_limited" }],
      [{ ok: false, error: "capacity_reached" }, 429, { ok: false, error: "capacity_reached" }],
      [{ ok: false, error: "busy" }, 503, { ok: false, error: "busy" }],
      [{ ok: false, error: "spam_suspected" }, 422, { ok: false, error: "spam_suspected" }],
      [{ ok: false, error: "unauthorized" }, 503, { ok: false, error: "not_configured" }],
      [{ ok: false, error: "server_error" }, 502, { ok: false, error: "upstream_error" }],
    ];
    return Promise.all(
      cases.map(async ([data, status, body]) => {
        const response = interpretUpstream(data);
        assert.equal(response.status, status, JSON.stringify(data));
        assert.deepEqual(await response.json(), body);
      }),
    );
  });
});
