import assert from "node:assert/strict";
import { readFile, realpath, stat } from "node:fs/promises";
import { dirname, extname, isAbsolute, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { expect } from "@playwright/test";

// Unreviewed legal drafts: noindex and deliberately absent from the sitemap.
export const noIndexRoutes = ["/privacy/", "/terms/"];
// Owner-confirmed contact routes. Every booking and email link on the site must match exactly.
export const BOOKING_URL = "https://topmate.io/muhammad_dayan/2397800";
export const CONTACT_MAILTO = "mailto:contact@xiomics.systems";
export const missingRoute = "/__qa-missing-route__/";
export const widths = [360, 390, 768, 1024, 1440];
const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const mimeTypes = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8", ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8", ".xml": "application/xml; charset=utf-8",
  ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".ico": "image/x-icon",
  ".svg": "image/svg+xml", ".woff": "font/woff", ".woff2": "font/woff2",
  ".webmanifest": "application/manifest+json; charset=utf-8",
};

// Requests each page has started but not yet finished or failed.
const inflight = new WeakMap();
// While visit() navigates a page, the URL of the document it is leaving.
const departures = new WeakMap();

// Wait for a page's requests to complete. Navigating while link prefetches are still loading makes the
// browser cancel them (net::ERR_ABORTED), which hides whether they would have succeeded. Settling first
// means every request is actually checked by the diagnostics, instead of ignoring aborted ones.
export async function settle(page, timeout = 10_000) {
  const pending = inflight.get(page);
  if (!pending || page.isClosed()) return;
  const deadline = Date.now() + timeout;
  while (pending.size && Date.now() < deadline) await new Promise((done) => setTimeout(done, 50));
  assert.equal(pending.size, 0, `Requests still in flight after ${timeout} ms: ${[...pending].map((request) => request.url()).join(", ")}`);
}

function inside(root, candidate) {
  const path = relative(root, candidate);
  return path !== ".." && !path.startsWith(`..\\`) && !path.startsWith("../") && !isAbsolute(path);
}

// Opt-in browser transport for sandboxes that deny even loopback sockets. It uses the
// actual export bytes, not mocked application responses. It does not verify an HTTP host.
async function artifactTransport(directory) {
  const root = await realpath(resolve(projectRoot, directory));
  assert.ok(root !== projectRoot && inside(projectRoot, root), "QA_STATIC_DIR must be a directory inside this prototype.");
  assert.ok((await stat(resolve(root, "index.html"))).isFile(), "QA_STATIC_DIR must contain a built index.html.");
  assert.ok((await stat(resolve(root, "_next"))).isDirectory(), "QA_STATIC_DIR must contain the exported _next assets.");
  return async (route, url) => {
    if (!["GET", "HEAD"].includes(route.request().method())) {
      await route.fulfill({ status: 405, body: "Method not allowed" });
      return;
    }
    let pathname;
    try { pathname = decodeURIComponent(url.pathname); } catch {
      await route.fulfill({ status: 400, body: "Bad request" });
      return;
    }
    const candidate = resolve(root, `.${pathname}`);
    if (!inside(root, candidate)) {
      await route.fulfill({ status: 403, body: "Forbidden" });
      return;
    }
    const candidates = [candidate, resolve(candidate, "index.html")];
    if (!extname(candidate)) candidates.push(`${candidate}.html`);
    let file;
    for (const item of candidates) {
      const physical = await realpath(item).catch(() => null);
      if (physical && inside(root, physical) && (await stat(physical)).isFile()) { file = physical; break; }
    }
    const status = file ? 200 : 404;
    if (!file) {
      file = await realpath(resolve(root, "404.html")).catch(() => null);
      assert.ok(file && inside(root, file), "Static export needs a confined 404.html.");
    }
    await route.fulfill({
      status, contentType: mimeTypes[extname(file)] ?? "application/octet-stream",
      body: route.request().method() === "HEAD" ? "" : await readFile(file),
    });
  };
}

// Routes come from the built sitemap, so new pages are covered without editing a list here.
// The sitemap itself is checked: core routes present, no duplicates, no noindex drafts.
export async function loadRoutes(baseURL) {
  let xml;
  if (process.env.QA_STATIC_DIR) {
    xml = await readFile(resolve(projectRoot, process.env.QA_STATIC_DIR, "sitemap.xml"), "utf8");
  } else {
    const response = await fetch(`${baseURL}/sitemap.xml`);
    assert.equal(response.status, 200, "sitemap.xml must be served");
    xml = await response.text();
  }
  const sitemapRoutes = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, loc]) => new URL(loc).pathname);
  assert.ok(sitemapRoutes.includes("/") && sitemapRoutes.includes("/services/"), "Sitemap is missing core routes");
  assert.equal(new Set(sitemapRoutes).size, sitemapRoutes.length, "Sitemap lists a route twice");
  for (const path of noIndexRoutes) assert.ok(!sitemapRoutes.includes(path), `${path} is a noindex draft but is in the sitemap`);
  return { sitemapRoutes, routes: [...sitemapRoutes, ...noIndexRoutes] };
}

// Validate before launching Chrome. BASE_URL cannot turn local QA into a production probe.
export function localBaseURL(value = process.env.BASE_URL ?? "http://127.0.0.1:3001") {
  const url = new URL(value);
  assert.ok(url.protocol === "http:" && ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname),
    "BASE_URL must be an HTTP loopback address (localhost, 127.0.0.1 or [::1]).");
  assert.ok(!url.username && !url.password && !url.search && !url.hash && url.pathname === "/",
    "BASE_URL must contain only the local origin, with no credentials, path, query or fragment.");
  return url.origin;
}

export async function localContext(browser, baseURL, options = {}) {
  const serveArtifact = process.env.QA_STATIC_DIR ? await artifactTransport(process.env.QA_STATIC_DIR) : null;
  // apiLead: mock for the same-origin /api/lead relay (a Cloudflare Pages Function, absent from the static
  //   preview). Default: GET answers {configured:false}, as production does before configuration.
  // stubs: exact external URL prefixes served with a given response (e.g. a Turnstile test stub); every other
  //   external request is still blocked and recorded.
  // expectedFailures: URL patterns whose error statuses, failed requests and console errors a scenario expects.
  const {
    theme = "dark", blockHydration = false, apiLead = null, stubs = {}, expectedFailures = [], ...contextOptions
  } = options;
  const expected = (url) => expectedFailures.some((pattern) => pattern.test(url));
  const context = await browser.newContext({
    colorScheme: theme, serviceWorkers: "block",
    storageState: { cookies: [], origins: [{ origin: baseURL, localStorage: [{ name: "xiomics-theme", value: theme }] }] },
    ...contextOptions,
  });
  const diagnostics = { external: [], console: [], page: [], requests: [], responses: [] };
  // Requests the departing document started during a visit() navigation, which Chrome then cancelled when
  // the new document committed. Next.js schedules link prefetches (HEAD + payload) about a second after load,
  // so they can begin after settle() and before the commit. Reported, not asserted: the harness caused them.
  const cancelledByNavigation = [];
  const departing = new WeakSet();
  const blockedScripts = new Set();
  const expected404 = `${baseURL}${missingRoute}`;

  await context.route("**/*", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.origin === baseURL && url.pathname === "/api/lead") {
      if (apiLead) await apiLead(route, request);
      else if (request.method() === "GET") await route.fulfill({ status: 200, contentType: "application/json", body: '{"configured":false}' });
      else await route.fulfill({ status: 503, contentType: "application/json", body: '{"ok":false,"error":"not_configured"}' });
      return;
    }
    if (url.origin !== baseURL) {
      const stub = Object.entries(stubs).find(([prefix]) => request.url().startsWith(prefix));
      if (stub) {
        await route.fulfill(stub[1]);
        return;
      }
      diagnostics.external.push(request.url());
      await route.abort("blockedbyclient");
      return;
    }
    if (blockHydration && request.resourceType() === "script") {
      blockedScripts.add(request.url());
      await route.abort("blockedbyclient");
      return;
    }
    if (serveArtifact) await serveArtifact(route, url);
    else {
      // route.continue() can follow a redirect without invoking this firewall again.
      // Our preview serves trailing-slash routes directly, so reject redirects explicitly.
      const response = await route.fetch({ maxRedirects: 0 });
      if (response.status() >= 300 && response.status() < 400) {
        diagnostics.responses.push(`Unexpected redirect: ${response.status()} ${request.url()}`);
        await route.abort("blockedbyclient");
      } else await route.fulfill({ response });
    }
  });
  // Static exports need no sockets. Do not connect any intercepted socket to its server.
  await context.routeWebSocket("**/*", (socket) => {
    diagnostics.external.push(`Unexpected WebSocket: ${socket.url()}`);
    socket.close();
  });
  context.on("page", (page) => {
    const pending = new Set();
    inflight.set(page, pending);
    page.on("request", (request) => {
      pending.add(request);
      const leaving = departures.get(page);
      // Before commit the main frame still reports the old URL; the new document's requests start after it.
      if (leaving && request.resourceType() !== "document" && request.frame() === page.mainFrame()
        && request.frame().url() === leaving) departing.add(request);
    });
    page.on("requestfinished", (request) => pending.delete(request));
    page.on("requestfailed", (request) => pending.delete(request));
    page.on("console", (message) => {
      if (message.type() !== "error") return;
      const url = message.location().url;
      const expectedMissing = url === expected404 && /404/.test(message.text());
      const expectedScript = blockedScripts.has(url) && /ERR_BLOCKED_BY_CLIENT/.test(message.text());
      if (!expectedMissing && !expectedScript && !expected(url)) diagnostics.console.push(`${url}: ${message.text()}`);
    });
    page.on("pageerror", (error) => diagnostics.page.push(error.message));
    page.on("requestfailed", (request) => {
      if (blockedScripts.has(request.url()) || expected(request.url())) return;
      const error = request.failure()?.errorText;
      if (departing.has(request) && error === "net::ERR_ABORTED") cancelledByNavigation.push(`${request.method()} ${request.url()}`);
      else diagnostics.requests.push(`${request.url()}: ${error}`);
    });
    page.on("response", (response) => {
      if (response.status() >= 400 && !(response.url() === expected404 && response.status() === 404) && !expected(response.url())) {
        diagnostics.responses.push(`${response.status()} ${response.url()}`);
      }
    });
  });
  return {
    context, blockedScripts, cancelledByNavigation,
    transport: serveArtifact ? "static-artifact (HTTP host not tested)" : "localhost HTTP",
    // Closing a context disposes route.fetch() bodies. A link prefetch still in flight would then throw
    // "Fetch response has been disposed" from its handler as an unhandled rejection and kill the run.
    // Call this only after assertClean(); it ignores handler errors raised during teardown alone.
    async close() {
      await context.unrouteAll({ behavior: "ignoreErrors" });
      await context.close();
    },
    // Call before assertClean() so late requests are judged too.
    async settle() {
      for (const page of context.pages()) await settle(page);
    },
    assertClean(label) {
      for (const [kind, entries] of Object.entries(diagnostics)) {
        assert.deepEqual(entries, [], `${label}: unexpected ${kind}`);
      }
    },
  };
}

export async function visit(page, baseURL, path = "/") {
  await settle(page);
  const target = `${baseURL}${path}`;
  const leaving = page.url();
  // Only a real departure is classified; same-URL reloads stay strict.
  if (leaving !== "about:blank" && leaving !== target) departures.set(page, leaving);
  let response;
  try {
    response = await page.goto(target, { waitUntil: "load" });
  } finally {
    departures.delete(page);
  }
  assert.equal(response?.status(), path === missingRoute ? 404 : 200, `HTTP status for ${path}`);
  await expect(page.locator("main h1")).toHaveCount(1);
  await page.evaluate(() => document.fonts.ready);
}

export async function assertTheme(page, theme) {
  await expect(page.locator("html")).toHaveAttribute("data-theme", theme);
  await expect(page.locator('meta[name="theme-color"]')).toHaveCount(1);
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute("content", theme === "light" ? "#F4F7F9" : "#010C2D");
}

// Exercise real scrolling and observers; never set data-visible or override reveal CSS.
export async function revealPage(page) {
  const blocks = page.locator(".reveal");
  for (let index = 0; index < await blocks.count(); index += 1) {
    const block = blocks.nth(index);
    if (!(await block.isVisible())) continue; // an intentionally hidden responsive branch
    await block.scrollIntoViewIfNeeded();
    await expect(block).toHaveCSS("opacity", "1", { timeout: 6000 });
  }
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
}

export async function assertImagesLoad(page) {
  const images = page.locator("img");
  for (let index = 0; index < await images.count(); index += 1) {
    const image = images.nth(index);
    if (!(await image.isVisible())) continue;
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate((node) => node.complete && node.naturalWidth > 0), {
      message: `Image failed to load: ${await image.getAttribute("src")}`,
    }).toBe(true);
  }
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
}

export async function assertPageBasics(page, path, width) {
  const basics = await page.evaluate(() => {
    const ids = Array.from(document.querySelectorAll("[id]"), (node) => node.id);
    return {
      lang: document.documentElement.lang,
      overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
      mainCount: document.querySelectorAll("main").length,
      h1Count: document.querySelectorAll("h1").length,
      title: document.title,
      description: document.querySelector('meta[name="description"]')?.getAttribute("content"),
      canonical: document.querySelector('link[rel="canonical"]')?.getAttribute("href"),
      duplicateIds: ids.filter((id, index) => ids.indexOf(id) !== index),
      brokenAnchors: Array.from(document.querySelectorAll('a[href^="#"]'), (link) => link.getAttribute("href"))
        .filter((href) => href && href !== "#" && !document.getElementById(decodeURIComponent(href.slice(1)))),
      unsafeLinks: Array.from(document.querySelectorAll('a[target="_blank"]')).filter((link) =>
        !link.relList.contains("noopener") || !link.relList.contains("noreferrer")).length,
      imagesMissingAlt: document.querySelectorAll("img:not([alt])").length,
      menuDisplay: getComputedStyle(document.querySelector("#menu-button")).display,
      // Includes JSON-LD and the RSC payload, not just visible text.
      mentionsHouston: /houston/i.test(document.documentElement.outerHTML),
      bookingLinks: Array.from(document.querySelectorAll('a[href*="topmate.io"]'), (link) => ({
        href: link.getAttribute("href"), target: link.getAttribute("target"),
      })),
      emailLinks: Array.from(document.querySelectorAll('a[href^="mailto:"]'), (link) => link.getAttribute("href")),
    };
  });
  assert.equal(basics.lang, "en");
  assert.equal(basics.mainCount, 1);
  assert.equal(basics.h1Count, 1);
  assert.ok(basics.title && basics.description);
  assert.equal(basics.overflow, false, `${path} overflows at ${width}px`);
  assert.deepEqual(basics.duplicateIds, [], `${path}: duplicate IDs`);
  assert.deepEqual(basics.brokenAnchors, [], `${path}: broken same-page anchors`);
  assert.equal(basics.unsafeLinks, 0);
  assert.equal(basics.imagesMissingAlt, 0);
  assert.equal(basics.menuDisplay === "none", width >= 1024);
  assert.equal(basics.mentionsHouston, false, `${path}: unconfirmed Houston location is present`);
  assert.ok(basics.bookingLinks.length > 0, `${path}: no booking link`);
  for (const link of basics.bookingLinks) {
    assert.equal(link.href, BOOKING_URL, `${path}: unexpected booking URL`);
    assert.equal(link.target, "_blank", `${path}: booking link should open in a new tab`);
  }
  for (const href of basics.emailLinks) assert.equal(href, CONTACT_MAILTO, `${path}: unexpected email link`);
  if (path !== missingRoute) assert.equal(basics.canonical, `https://www.xiomics.systems${path}`);
  const robots = page.locator('meta[name="robots"]');
  if (path === missingRoute || noIndexRoutes.includes(path)) await expect(robots).toHaveAttribute("content", /noindex/);
  else await expect(robots).toHaveAttribute("content", "index, follow");
  return { route: path, width, title: basics.title };
}
