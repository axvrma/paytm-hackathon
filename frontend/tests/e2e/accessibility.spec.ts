import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
for (const theme of ["dark", "light"])
  test(`critical pages meet automated WCAG checks in ${theme} theme`, async ({
    page,
  }) => {
    await page.goto("/app");
    if (theme === "light")
      await page.getByRole("button", { name: "Toggle theme" }).click();
    for (const route of [
      "/",
      "/story",
      "/app",
      "/app/intelligence",
      "/app/decisions",
      "/app/actions",
      "/app/reports",
    ]) {
      await page.goto(route);
      await expect(page.locator("main").first()).toBeVisible();
      if (route === "/app/intelligence") {
        await page
          .getByRole("button", { name: "Run diagnostics", exact: true })
          .click();
        await page.getByText("Analysis complete", { exact: true }).waitFor();
      }
      const result = await new AxeBuilder({ page })
        .withTags([
          "wcag2a",
          "wcag2aa",
          "wcag21a",
          "wcag21aa",
          "wcag22a",
          "wcag22aa",
        ])
        .analyze();
      expect(
        result.violations,
        `${route}: ${JSON.stringify(result.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target) })))}`,
      ).toEqual([]);
    }
  });
test("keyboard-accessible modal returns focus to its trigger", async ({
  page,
}) => {
  await page.goto("/app");
  const trigger = page.getByRole("button", { name: "Settings", exact: true });
  await trigger.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(trigger).toBeFocused();
});
