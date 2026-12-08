import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import { assertImagesLoad, assertPageBasics, assertTheme, localBaseURL, localContext, revealPage, visit, widths } from "./qa-helpers.mjs";

const baseURL = localBaseURL();
const outputDir = "screenshots";
await mkdir(outputDir, { recursive: true });
const browser = await chromium.launch({ channel: "chrome", headless: true });
const results = [];
try {
  for (const theme of ["dark", "light"]) {
    for (const width of widths) {
      const session = await localContext(browser, baseURL, {
        theme, viewport: { width, height: width < 768 ? 844 : 1000 },
        deviceScaleFactor: 1, hasTouch: width < 1024, isMobile: width < 768,
      });
      try {
        const page = await session.context.newPage();
        await visit(page, baseURL);
        await assertTheme(page, theme);
        await revealPage(page);
        await assertImagesLoad(page);
        const metrics = await assertPageBasics(page, "/", width);
        const path = `${outputDir}/${theme}-home-${width}.png`;
        await page.screenshot({ path, fullPage: true });
        if (width === 390) {
          await page.getByRole("button", { name: "Open menu", exact: true }).click();
          await page.getByRole("dialog", { name: "Site menu" }).waitFor();
          // The overlay fades in (menu-in, 0.28s); capturing mid-fade shows the page through the menu.
          await page.locator(".menu-overlay").evaluate((node) => Promise.all(node.getAnimations().map((animation) => animation.finished)));
          await page.screenshot({ path: `${outputDir}/${theme}-mobile-menu.png` });
          await page.keyboard.press("Escape");
        }
        await session.settle();
        session.assertClean(`${theme} ${width}px capture`);
        results.push({ ...metrics, theme, path, transport: session.transport });
      } finally {
        await session.close();
      }
    }
  }
  console.log(JSON.stringify(results, null, 2));
} finally {
  await browser.close();
}
