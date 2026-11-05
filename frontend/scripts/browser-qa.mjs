import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";
import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../../", import.meta.url));
const browser = await chromium.launch({
  channel: process.env.PLAYWRIGHT_CHANNEL === "chromium" ? undefined : "chrome",
});
const context = await browser.newContext({
  viewport: { width: 1440, height: 1050 },
  deviceScaleFactor: 1,
});
const page = await context.newPage();
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
await mkdir(`${root}/docs/screenshots`, { recursive: true });
const results = [];
for (const theme of ["dark", "light"]) {
  await page.goto("http://127.0.0.1:5173/");
  await page.evaluate((theme) => {
    document.documentElement.dataset.theme = theme;
    const s = JSON.parse(localStorage.getItem("business-shield-v2"));
    s.theme = theme;
    localStorage.setItem("business-shield-v2", JSON.stringify(s));
  }, theme);
  await page.reload();
  await page.evaluate(() => document.fonts.ready);
  for (const route of [
    "/",
    "/story",
    "/app",
    "/app/intelligence",
    "/app/decisions",
    "/app/actions",
    "/app/reports",
  ]) {
    await page.goto("http://127.0.0.1:5173" + route);
    await page.waitForLoadState("networkidle");
    if (route === "/app/intelligence") {
      await page
        .getByRole("button", { name: "Run diagnostics", exact: true })
        .click();
      await page.getByText("Analysis complete", { exact: true }).waitFor();
    }
    const { violations } = await new AxeBuilder({ page })
      .withTags([
        "wcag2a",
        "wcag2aa",
        "wcag21a",
        "wcag21aa",
        "wcag22a",
        "wcag22aa",
      ])
      .analyze();
    results.push({
      route,
      theme,
      overflow: await page.evaluate(
        () => document.documentElement.scrollWidth > innerWidth,
      ),
      violations: violations.map((v) => ({
        id: v.id,
        impact: v.impact,
        description: v.description,
        nodes: v.nodes.map((n) => ({
          target: n.target,
          summary: n.failureSummary,
        })),
      })),
    });
    if (theme === "dark" && (route === "/" || route === "/app"))
      await page.screenshot({
        path: `${root}/docs/screenshots/${route === "/" ? "landing" : "workspace"}.png`,
        fullPage: true,
      });
    if (theme === "light" && route === "/app")
      await page.screenshot({
        path: `${root}/docs/screenshots/workspace-light.png`,
        fullPage: true,
      });
    if (theme === "dark" && route === "/app/reports") {
      await mkdir(`${root}/frontend/test-results`, { recursive: true });
      await page.pdf({
        path: `${root}/frontend/test-results/report-demo.pdf`,
        format: "A4",
        printBackground: true,
      });
    }
  }
}
await page.setViewportSize({ width: 390, height: 844 });
await page.goto("http://127.0.0.1:5173/app");
await page.waitForLoadState("networkidle");
await page.screenshot({
  path: `${root}/docs/screenshots/mobile.png`,
  fullPage: true,
});
await writeFile(
  `${root}/docs/browser-qa.json`,
  JSON.stringify({ errors, results }, null, 2),
);
console.log(
  JSON.stringify(
    {
      errors,
      violations: results.filter((r) => r.violations.length),
      checked: results.length,
    },
    null,
    2,
  ),
);
await browser.close();
