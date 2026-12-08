import assert from "node:assert/strict";
import { chromium, expect } from "@playwright/test";
import {
  assertImagesLoad, assertPageBasics, assertTheme, CONTACT_MAILTO as CONTACT, localBaseURL, localContext, missingRoute,
  loadRoutes, revealPage, visit, widths,
} from "./qa-helpers.mjs";

const baseURL = localBaseURL();
const { routes, sitemapRoutes } = await loadRoutes(baseURL);
const servicePaths = sitemapRoutes.filter((path) => /^\/services\/[^/]+\/$/.test(path));

async function jsonLd(page) {
  return page.locator('script[type="application/ld+json"]').evaluateAll((nodes) =>
    nodes.map((node) => JSON.parse(node.textContent)));
}
const browser = await chromium.launch({ channel: "chrome", headless: true });
const results = {
  transport: process.env.QA_STATIC_DIR ? "static-artifact; HTTP hosting NOT tested" : "localhost HTTP",
  matrix: [], checks: [],
  // Departing-document requests Chrome cancelled during a harness navigation (see qa-helpers.mjs).
  cancelledByNavigation: [],
};

async function scenario(name, options, run) {
  console.log(`QA: ${name}`);
  const session = await localContext(browser, baseURL, options);
  try {
    const page = await session.context.newPage();
    await run(page, session);
    await session.settle();
    session.assertClean(name);
    results.checks.push(name);
    results.cancelledByNavigation.push(...session.cancelledByNavigation.map((entry) => `${name}: ${entry}`));
  } finally {
    await session.close();
  }
}

async function activeNavigation(page, path) {
  const expected = path.startsWith("/services/") ? "/services/"
    : ["/how-we-work/", "/about/", "/contact/"].includes(path) ? path : null;
  const active = page.getByRole("navigation", { name: "Primary", exact: true, includeHidden: true }).locator('[aria-current="page"]');
  await expect(active).toHaveCount(expected ? 1 : 0);
  if (expected) await expect(active).toHaveAttribute("href", expected);
}

async function pressButton(page, button, key = "Enter") {
  await button.focus();
  await page.keyboard.press(key);
}

try {
  for (const theme of ["dark", "light"]) {
    for (const width of widths) {
      await scenario(`routes: ${theme}, ${width}px`, {
        theme, viewport: { width, height: width < 768 ? 844 : 1000 },
        isMobile: width < 768, hasTouch: width < 1024,
      }, async (page) => {
        for (const path of [...routes, missingRoute]) {
          await visit(page, baseURL, path);
          await assertTheme(page, theme);
          results.matrix.push({ ...(await assertPageBasics(page, path, width)), theme });
          await activeNavigation(page, path);
        }
      });
    }
  }

  await scenario("client navigation, history and RSC payloads", { viewport: { width: 1440, height: 1000 } }, async (page) => {
    const documentRequests = [];
    const payloadResponses = [];
    // Include viewport prefetches on the first page: these can finish before the first click.
    page.on("response", (response) => {
      if (new URL(response.url()).pathname.includes("__next")) payloadResponses.push(response.status());
    });
    await visit(page, baseURL);
    await activeNavigation(page, "/");
    // This property survives client transitions but cannot survive an HTML reload.
    await page.evaluate(() => { window.__qaDocumentId = "client-navigation-proof"; });
    page.on("request", (request) => {
      if (request.resourceType() === "document") documentRequests.push(request.url());
    });
    for (const path of routes.slice(1)) {
      await page.locator(`a[href="${path}"]`).first().click();
      await expect(page).toHaveURL(`${baseURL}${path}`);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `https://www.xiomics.systems${path}`);
      await activeNavigation(page, path);
      await assertTheme(page, "dark");
      assert.equal(await page.evaluate(() => window.__qaDocumentId), "client-navigation-proof", `Client navigation reloaded at ${path}`);
    }
    // Back twice from the last route visited above lands on the two routes before it.
    for (const path of [routes.at(-2), routes.at(-3)]) {
      await page.goBack();
      await expect(page).toHaveURL(`${baseURL}${path}`);
      await activeNavigation(page, path);
      assert.equal(await page.evaluate(() => window.__qaDocumentId), "client-navigation-proof");
    }
    assert.deepEqual(documentRequests, [], "Next Link/history navigation fell back to document loads");
    assert.ok(payloadResponses.length > 0, "No RSC segment payload was exercised");
    assert.ok(payloadResponses.every((status) => status === 200));
    await page.getByRole("link", { name: "Xiomics Systems home", exact: true }).first().click();
    await expect(page).toHaveURL(`${baseURL}/`);
    await page.locator(".system-tab").first().focus();
    await page.keyboard.press("ArrowRight");
    await expect(page.locator('.system-tab[aria-selected="true"]')).toHaveText("Workflows");
    await expect(page.locator(".system-detail-title")).toHaveText("AI & Business Workflow Automation");
    await revealPage(page);
  });

  await scenario("service catalogue, identity and portfolio consistency", { viewport: { width: 1440, height: 1000 } }, async (page) => {
    // Every count below comes from the sitemap, so adding a service cannot leave a surface behind.
    assert.ok(servicePaths.length > 0, "Sitemap lists no service pages");
    const sorted = [...servicePaths].sort();
    await visit(page, baseURL, "/services/");
    const directory = await page.locator('main a[href^="/services/"]').evaluateAll((links) =>
      [...new Set(links.map((link) => link.getAttribute("href")))].filter((href) => href !== "/services/"));
    assert.deepEqual(directory.sort(), sorted, "Services directory and sitemap disagree");
    const footer = await page.getByRole("navigation", { name: "Footer services" }).locator("a")
      .evaluateAll((links) => links.map((link) => link.getAttribute("href")));
    assert.deepEqual(footer.sort(), sorted, "Footer services and sitemap disagree");

    await visit(page, baseURL, "/");
    await expect(page.locator(".service-tab")).toHaveCount(servicePaths.length);
    await expect(page.locator(".system-tab")).toHaveCount(servicePaths.length);
    const organization = (await jsonLd(page)).find((item) => item["@type"] === "Organization");
    assert.equal(organization?.legalName, "Xiomics Systems LLC");
    assert.deepEqual(organization.address, { "@type": "PostalAddress", addressRegion: "TX", addressCountry: "US" });
    assert.equal(organization.knowsAbout.length, servicePaths.length, "Organization knowsAbout and sitemap disagree");

    for (const path of servicePaths) {
      await visit(page, baseURL, path);
      const title = (await page.locator("main h1").textContent()).trim();
      const service = (await jsonLd(page)).find((item) => item["@type"] === "Service");
      assert.equal(service?.name, title, `${path}: Service schema name differs from the h1`);
      assert.ok(organization.knowsAbout.includes(title), `${path}: missing from Organization knowsAbout`);
      assert.ok(service.hasOfferCatalog.itemListElement.length > 0, `${path}: no capabilities in schema`);
      await expect(page.locator(".demo")).toHaveCount(1);
      await expect(page.locator(".faq-item")).not.toHaveCount(0);
    }

    // Only published, labelled entries with checkable evidence appear on the Work page.
    await visit(page, baseURL, "/work/");
    const entries = page.locator("[data-project-status]");
    assert.ok((await entries.count()) > 0, "Work page shows no projects");
    await expect(page.locator('[data-project-status]:not([data-project-status="published"])')).toHaveCount(0);
    for (let index = 0; index < (await entries.count()); index += 1) {
      await expect(entries.nth(index).locator(".project-tag")).not.toHaveText("");
      await expect(entries.nth(index).locator('a[target="_blank"]')).not.toHaveCount(0);
    }
  });

  // ---- Contact form: the relay (/api/lead) and Turnstile are mocked; real services are tested by the owner. ----
  const TURNSTILE = "https://challenges.cloudflare.com/turnstile/v0/api.js";
  const DUMMY_TOKEN = "XXXX.DUMMY.TOKEN.XXXX"; // Cloudflare's documented test token
  const turnstileStub = (mode) => ({
    [TURNSTILE]: {
      status: 200, contentType: "text/javascript",
      body: `window.turnstile={n:0,o:{},render(el,opt){const id="stub-"+(++this.n);this.o[id]=opt;el.setAttribute("data-turnstile-stub",id);el.textContent="Security check (test stub)";setTimeout(()=>${mode === "error" ? 'opt["error-callback"]&&opt["error-callback"]()' : `opt.callback&&opt.callback("${DUMMY_TOKEN}")`},0);return id;},reset(id){const opt=this.o[id];if(opt)setTimeout(()=>opt.callback&&opt.callback("${DUMMY_TOKEN}"),0);},remove(id){delete this.o[id];}};`,
    },
  });
  const json = (status, body) => ({ status, contentType: "application/json", body: JSON.stringify(body) });
  /** Mocks the relay: GET config; POSTs answered in order by `answers` (a response spec or "abort"). */
  function leadApi(answers, config = { configured: true, siteKey: "1x00000000000000000000AA" }) {
    const posts = [];
    const handler = async (route, request) => {
      if (request.method() === "GET") return config === 404 ? route.fulfill(json(404, {})) : route.fulfill(json(200, config));
      posts.push(JSON.parse(request.postData() || "null"));
      const answer = answers[Math.min(posts.length, answers.length) - 1];
      return answer === "abort" ? route.abort("failed") : route.fulfill(answer);
    };
    return { handler, posts };
  }
  const formOptions = (api, extra = {}) => ({
    apiLead: api.handler, stubs: turnstileStub(extra.turnstile), expectedFailures: [/\/api\/lead$/], ...extra.context,
  });
  async function fillForm(form) {
    await form.getByLabel("Name", { exact: true }).fill("Alex Morgan");
    await form.getByLabel("Email", { exact: true }).fill("alex@example.com");
    await form.getByLabel(/^Company/).fill("Morgan Plumbing");
    await form.getByLabel("Service of interest").selectOption("AI Integration & API Engineering");
    await form.getByLabel("Project requirements").fill("We need our booking tool to sync with our CRM reliably.");
  }
  async function submitAndWait(form, posts, count) {
    await expect(form.locator(".lead-form-verify")).toHaveAttribute("data-verification", "ready");
    await form.getByRole("button", { name: "Send message" }).click();
    await expect.poll(() => posts.length).toBe(count);
  }

  await scenario("contact form falls back to email and booking when the relay is unconfigured or absent", { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }, async (page) => {
    await visit(page, baseURL, "/contact/");
    const fallback = page.locator('[data-form-state="unavailable"]');
    await expect(fallback).toBeVisible();
    await expect(fallback.locator(`a[href="${CONTACT}"]`)).toHaveCount(1);
    await expect(fallback.locator('a[href^="https://topmate.io/"]')).toHaveAttribute("target", "_blank");
    await expect(page.locator("form.lead-form")).toHaveCount(0);
    // A separate session with the relay absent (404), as on a host without Functions.
    const absent = await localContext(browser, baseURL, { viewport: { width: 1440, height: 1000 }, ...formOptions(leadApi([], 404)) });
    try {
      const other = await absent.context.newPage();
      await visit(other, baseURL, "/contact/");
      await expect(other.locator('[data-form-state="unavailable"]')).toBeVisible();
      await absent.settle();
      absent.assertClean("relay absent");
    } finally {
      await absent.close();
    }
  });

  {
    const api = leadApi([json(504, { ok: false, error: "upstream_timeout" }), json(200, { ok: true, id: "XS-00042" })]);
    await scenario("contact form: validation, accessible states, timeout then idempotent retry (light, 390px)", { theme: "light", viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, ...formOptions(api) }, async (page) => {
      await visit(page, baseURL, "/contact/");
      const form = page.locator("form.lead-form");
      await expect(form).toBeVisible();
      await expect(form.locator(".lead-form-verify")).toHaveAttribute("data-verification", "ready");
      await form.getByRole("button", { name: "Send message" }).click();
      const name = form.getByLabel("Name", { exact: true });
      await expect(name).toBeFocused();
      await expect(name).toHaveAttribute("aria-invalid", "true");
      await expect(form.getByLabel("Project requirements")).toHaveAttribute("aria-invalid", "true");
      assert.equal(api.posts.length, 0, "invalid input must not be sent");
      await fillForm(form);
      await submitAndWait(form, api.posts, 1);
      const status = form.locator(".lead-form-status");
      await expect(status).toHaveAttribute("data-tone", "not_confirmed");
      await expect(status).toContainText("could not confirm");
      await expect(status).toBeFocused();
      await expect(status.locator(`a[href="${CONTACT}"]`)).toHaveCount(1);
      await expect(page.locator('[data-form-state="success"]')).toHaveCount(0);
      await submitAndWait(form, api.posts, 2);
      const success = page.locator('[data-form-state="success"]');
      await expect(success).toContainText("XS-00042");
      await expect(success.getByRole("status")).toBeFocused();
      const [first, retry] = api.posts;
      assert.match(first.submissionId, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
      assert.equal(retry.submissionId, first.submissionId, "a retry reuses the submission ID");
      assert.equal(first.turnstileToken, DUMMY_TOKEN);
      assert.deepEqual([first.website, first.inquiryType, typeof first.filledInMs], ["", "AI Integration & API Engineering", "number"]);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1), false, "no horizontal overflow");
      await success.getByRole("button", { name: "Send another message" }).click();
      await expect(form.getByLabel("Name", { exact: true })).toHaveValue("");
    });
  }

  {
    const notConfirmed = [
      { status: 200, contentType: "text/html", body: "<html>Sign in</html>" },
      json(200, { ok: true }),
      json(200, { ok: true, id: "12" }),
      json(502, { ok: false, error: "upstream_invalid" }),
      json(503, { ok: false, error: "not_configured" }),
      "abort",
    ];
    const outcomes = [
      [json(400, { ok: false, error: "invalid_input", fields: ["email"] }), "check"],
      [json(429, { ok: false, error: "capacity_reached" }), "use_email"],
      [json(422, { ok: false, error: "spam_suspected" }), "use_email"],
      [json(422, { ok: false, error: "sensitive_data" }), "check"],
    ];
    const api = leadApi([...notConfirmed, ...outcomes.map(([answer]) => answer), json(200, { ok: true, id: "XS-00007", duplicate: true })]);
    await scenario("contact form never shows success without a confirmed reference (dark, 1440px)", { viewport: { width: 1440, height: 1000 }, ...formOptions(api) }, async (page) => {
      await visit(page, baseURL, "/contact/");
      const form = page.locator("form.lead-form");
      await fillForm(form);
      const status = form.locator(".lead-form-status");
      for (let index = 0; index < notConfirmed.length; index += 1) {
        await submitAndWait(form, api.posts, index + 1);
        await expect(form).toHaveAttribute("data-form-state", "error");
        await expect(status).toHaveAttribute("data-tone", "not_confirmed");
        await expect(page.locator('[data-form-state="success"]')).toHaveCount(0);
      }
      for (let index = 0; index < outcomes.length; index += 1) {
        await submitAndWait(form, api.posts, notConfirmed.length + index + 1);
        await expect(status).toHaveAttribute("data-tone", outcomes[index][1]);
        if (index === 0) {
          await expect(form.getByLabel("Email", { exact: true })).toHaveAttribute("aria-invalid", "true");
          await form.getByLabel("Email", { exact: true }).fill("alex@example.com");
        }
      }
      assert.equal(new Set(api.posts.map((post) => post.submissionId)).size, 1, "every retry reuses one submission ID");
      await submitAndWait(form, api.posts, notConfirmed.length + outcomes.length + 1);
      await expect(page.locator('[data-form-state="success"]')).toContainText("XS-00007");
    });
  }

  {
    const api = leadApi([json(200, { ok: true, id: "XS-00001" })]);
    await scenario("contact form: a failed security check blocks sending and offers email", { viewport: { width: 1440, height: 1000 }, ...formOptions(api, { turnstile: "error" }) }, async (page) => {
      await visit(page, baseURL, "/contact/");
      const form = page.locator("form.lead-form");
      await fillForm(form);
      await expect(form.locator(".lead-form-verify")).toHaveAttribute("data-verification", "failed");
      await form.getByRole("button", { name: "Send message" }).click();
      await expect(form.locator(".lead-form-status")).toHaveAttribute("data-tone", "use_email");
      assert.equal(api.posts.length, 0);
    });
  }

  await scenario("normal-motion reveals and keyboard skip link", { viewport: { width: 1440, height: 1000 } }, async (page) => {
    await visit(page, baseURL);
    const belowFold = page.locator('.reveal[data-visible="false"]').last();
    await expect(belowFold).toHaveCount(1); // observer has hydrated and armed a below-fold reveal
    const belowFoldContent = await belowFold.textContent();
    await page.keyboard.press("Tab");
    await expect(page.locator(".skip-link")).toBeFocused();
    // The link slides into view (transition: top 0.16s); wait for it to settle on screen rather than racing it.
    await expect.poll(async () => (await page.locator(".skip-link").boundingBox()).y).toBeGreaterThanOrEqual(0);
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(`${baseURL}/#main`);
    await revealPage(page);
    assert.ok(belowFoldContent?.trim(), "Normal reveal fixture had no content");
    await assertImagesLoad(page);
    for (const path of ["/about/", "/services/ai-voice-agents/"]) {
      await visit(page, baseURL, path);
      await revealPage(page);
      await assertImagesLoad(page);
    }
  });

  for (const viewport of [{ width: 390, height: 844 }, { width: 667, height: 320 }, { width: 320, height: 256 }]) {
    // 320x256 CSS pixels is the reflow viewport of 1280x1024 at 400% zoom.
    await scenario(`mobile menu keyboard reachability ${viewport.width}x${viewport.height}`, { viewport, hasTouch: true }, async (page) => {
      await visit(page, baseURL, "/about/");
      const trigger = page.getByRole("button", { name: "Open menu", exact: true });
      await trigger.click();
      const menu = page.getByRole("dialog", { name: "Site menu" });
      await expect(menu).toBeVisible();
      await expect(trigger).toHaveAttribute("aria-expanded", "true");
      await expect(page.locator("body")).toHaveCSS("overflow", "hidden");
      await expect(menu.getByRole("link", { name: /About/ })).toHaveAttribute("aria-current", "page");
      const seen = new Set();
      const count = await menu.locator('a[href],button:not([disabled])').count();
      for (let index = 0; index < count + 2; index += 1) {
        const focused = await page.evaluate(() => {
          const node = document.activeElement;
          const rect = node.getBoundingClientRect();
          return {
            inside: Boolean(node.closest("#mobile-menu")),
            name: node.getAttribute("aria-label") || node.textContent.trim(),
            href: node.getAttribute("href"),
            onScreen: rect.top >= -1 && rect.left >= -1 && rect.bottom <= innerHeight + 1 && rect.right <= innerWidth + 1,
          };
        });
        assert.equal(focused.inside, true, "Tab escaped the modal");
        assert.equal(focused.onScreen, true, `Focused menu control is clipped: ${focused.name}`);
        seen.add(focused.href || focused.name);
        await page.keyboard.press("Tab");
      }
      assert.ok(seen.has("mailto:contact@xiomics.systems"), "Bottom email link was not keyboard reachable");
      assert.ok(seen.has("https://topmate.io/muhammad_dayan/2397800"), "Bottom booking link was not keyboard reachable");
      assert.ok(seen.has("Close menu"), "Close button was not keyboard reachable");
      await page.keyboard.press("Escape");
      await expect(menu).toHaveCount(0);
      await expect(trigger).toBeFocused();
      await expect(trigger).toHaveAttribute("aria-expanded", "false");
      await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
      await trigger.click();
      for (let index = 0; index < count && !(await menu.getByRole("button", { name: "Close menu" }).evaluate((node) => node === document.activeElement)); index += 1) {
        await page.keyboard.press("Tab");
      }
      await expect(menu.getByRole("button", { name: "Close menu" })).toBeFocused();
      await page.keyboard.press("Enter");
      await expect(menu).toHaveCount(0);
      await expect(trigger).toBeFocused();
      await trigger.click();
      await menu.getByRole("link", { name: /Contact/ }).click();
      await expect(page).toHaveURL(`${baseURL}/contact/`);
      await expect(menu).toHaveCount(0);
      await expect(page.locator("body")).not.toHaveCSS("overflow", "hidden");
    });
  }

  await scenario("theme synchronization across tabs and client navigation", { viewport: { width: 1440, height: 1000 } }, async (page, { context }) => {
    await visit(page, baseURL);
    const other = await context.newPage();
    await visit(other, baseURL, "/about/");
    await page.getByRole("button", { name: "Switch to light theme", exact: true }).click();
    await assertTheme(page, "light");
    await assertTheme(other, "light");
    await other.getByRole("navigation", { name: "Primary", exact: true }).getByRole("link", { name: "Contact", exact: true }).click();
    await expect(other).toHaveURL(`${baseURL}/contact/`);
    await assertTheme(other, "light");
    await other.getByRole("button", { name: "Switch to dark theme", exact: true }).click();
    await assertTheme(other, "dark");
    await assertTheme(page, "dark");
    await page.getByRole("button", { name: "Switch to light theme", exact: true }).click();
    await assertTheme(other, "light");
    await page.reload({ waitUntil: "load" });
    await assertTheme(page, "light");
  });

  await scenario("storage denied and clipboard refusal", { theme: "light", viewport: { width: 1440, height: 1000 } }, async (page, { context }) => {
    await context.addInitScript(() => {
      Object.defineProperty(window, "localStorage", { configurable: true, get() { throw new DOMException("Storage denied", "SecurityError"); } });
      Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: async () => { throw new DOMException("Clipboard denied", "NotAllowedError"); } } });
      document.execCommand = () => false;
    });
    await visit(page, baseURL, "/contact/");
    await assertTheme(page, "light");
    await page.getByRole("button", { name: "Switch to dark theme", exact: true }).click();
    await assertTheme(page, "dark");
    await page.getByRole("button", { name: "Copy email address", exact: true }).last().click();
    await expect(page.locator('.copy-email-status[data-state="error"]')).toContainText("Copy failed. Please copy it manually: contact@xiomics.systems");
    await expect(page.getByText("Email address copied.", { exact: true })).toHaveCount(0);
    await expect(page.locator("textarea")).toHaveCount(0);
  });

  await scenario("readable HTML when hydration scripts fail", { blockHydration: true, viewport: { width: 390, height: 844 } }, async (page, { blockedScripts }) => {
    for (const path of ["/", "/about/", "/services/ai-voice-agents/"]) {
      await visit(page, baseURL, path);
      assert.ok(blockedScripts.size > 0, "Hydration-failure scenario blocked no scripts");
      const invisible = await page.locator(".reveal").evaluateAll((nodes) => nodes
        .filter((node) => node.getClientRects().length && getComputedStyle(node).opacity !== "1")
        .map((node) => node.textContent.trim().slice(0, 100)));
      assert.deepEqual(invisible, [], `${path}: server-rendered content is hidden without hydration`);
      await expect(page.locator('a[href="mailto:contact@xiomics.systems"]').first()).toHaveAttribute("href", "mailto:contact@xiomics.systems");
    }
  });

  await scenario("system map and service tabs keyboard behavior", { viewport: { width: 1440, height: 1000 } }, async (page) => {
    await visit(page, baseURL);
    const tabs = page.locator(".system-tab");
    await tabs.first().focus();
    await page.keyboard.press("End");
    await expect(tabs.last()).toBeFocused();
    await expect(tabs.last()).toHaveAttribute("aria-selected", "true");
    await page.keyboard.press("ArrowRight");
    await expect(tabs.first()).toBeFocused();
    await page.keyboard.press("ArrowRight");
    await expect(page.locator(".system-detail-title")).toHaveText("AI & Business Workflow Automation");
    const selectedId = await page.locator('.system-tab[aria-selected="true"]').getAttribute("id");
    await expect(page.locator(".system-detail")).toHaveAttribute("aria-labelledby", selectedId);
    const controls = page.getByRole("group", { name: "System map demo controls" });
    await pressButton(page, controls.getByRole("button", { name: "Play", exact: true }));
    await expect(page.locator(".system-panel [role=progressbar]")).not.toHaveAttribute("aria-valuetext", "Step 1 of 6", { timeout: 4000 });
    await pressButton(page, controls.getByRole("button", { name: "Pause", exact: true }));
    const paused = await page.locator(".system-step-count").textContent();
    await page.waitForTimeout(1900); // longer than one simulation tick, proving pause
    await expect(page.locator(".system-step-count")).toHaveText(paused);
    await pressButton(page, controls.getByRole("button", { name: "Reset", exact: true }));
    await expect(page.locator(".system-panel [role=progressbar]")).toHaveAttribute("aria-valuetext", "Step 1 of 6");
    const serviceTabs = page.locator(".service-tab");
    await serviceTabs.first().focus();
    await page.keyboard.press("ArrowDown");
    await expect(serviceTabs.nth(1)).toHaveAttribute("aria-selected", "true");
    // Scope to the desktop tab panel: the mobile accordion renders every service title as well.
    await expect(page.locator('.service-stage[role="tabpanel"] .service-title')).toHaveText("AI & Business Workflow Automation");
    await page.keyboard.press("End");
    await expect(serviceTabs.last()).toBeFocused();
    await page.keyboard.press("Home");
    await expect(serviceTabs.first()).toBeFocused();
    const details = page.locator(".service-details").first();
    await pressButton(page, details.locator("summary"));
    await expect(details).toHaveAttribute("open", "");
    await page.keyboard.press("Enter");
    await expect(details).not.toHaveAttribute("open");
  });

  await scenario("service simulation keyboard and reduced motion", { viewport: { width: 1440, height: 1000 }, reducedMotion: "reduce" }, async (page) => {
    await visit(page, baseURL, "/services/ai-voice-agents/");
    await revealPage(page);
    await expect(page.locator("html")).toHaveCSS("scroll-behavior", "auto");
    const demo = page.locator(".demo").first();
    const steps = demo.locator(".demo-step-button");
    await pressButton(page, steps.nth(1), "Space");
    await expect(steps.nth(1)).toHaveAttribute("aria-current", "true");
    await expect(demo.getByRole("progressbar")).toHaveAttribute("aria-valuetext", "Step 2 of 6");
    await expect(demo.locator(".demo-step-title")).toHaveText("Agent answers");
    await pressButton(page, demo.getByRole("button", { name: "Play", exact: true }));
    await expect(demo.getByRole("progressbar")).not.toHaveAttribute("aria-valuetext", "Step 2 of 6", { timeout: 4000 });
    await pressButton(page, demo.getByRole("button", { name: "Pause", exact: true }));
    await pressButton(page, demo.getByRole("button", { name: "Reset", exact: true }));
    await expect(demo.getByRole("progressbar")).toHaveAttribute("aria-valuetext", "Step 1 of 6");
    await visit(page, baseURL);
    await expect(page.locator(".wave-bar").first()).toHaveCSS("animation-name", "none");
    await revealPage(page);
  });

  console.log(JSON.stringify(results, null, 2));
} finally {
  await browser.close();
}
