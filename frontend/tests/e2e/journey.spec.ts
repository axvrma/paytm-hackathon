import { test, expect } from "@playwright/test";
test("merchant journey from landing to an exported decision brief", async ({
  page,
}) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: "Know tomorrow. Act today." }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Explore Live Demo" }).click();
  await page.getByLabel("Select merchant").selectOption("cafe");
  await expect(
    page.getByText("Third Place Café · Final 7 days", { exact: false }),
  ).toBeVisible();
  await page
    .getByRole("link", { name: "Run diagnostics", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Run diagnostics", exact: true })
    .click();
  await expect(
    page.getByText("Analysis complete", { exact: true }),
  ).toBeVisible();
  await expect(
    page
      .getByRole("heading", { name: "Master Synthesizer", exact: true })
      .first(),
  ).toBeVisible();
  await page.getByText("Inspect evidence & contingency").first().click();
  await expect(
    page.getByText("What could go wrong?", { exact: true }).first(),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Create action", exact: true })
    .first()
    .click();
  await page
    .getByRole("link", { name: "Model decision", exact: true })
    .first()
    .click();
  await page
    .getByLabel("Scenario name", { exact: true })
    .fill("Weekend buffer");
  await page.getByLabel("Promotional discount", { exact: true }).fill("10");
  await page.getByLabel("Estimated demand change", { exact: true }).fill("15");
  await page
    .getByRole("button", { name: "Save scenario", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Weekend buffer" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Create scenario action", exact: true })
    .click();
  await page.getByRole("link", { name: "Action Center", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Review scenario: Weekend buffer" }),
  ).toBeVisible();
  await page
    .getByLabel("Status for Review scenario: Weekend buffer", { exact: true })
    .selectOption("Completed");
  await page.reload();
  await expect(
    page.getByLabel("Status for Review scenario: Weekend buffer", {
      exact: true,
    }),
  ).toHaveValue("Completed");
  await page.getByRole("link", { name: "Reports", exact: true }).click();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export JSON", exact: true }).click();
  expect((await download).suggestedFilename()).toBe(
    "business-shield-report.json",
  );
  await expect(
    page.getByRole("heading", { name: "Provenance & model disclosure" }),
  ).toBeVisible();
});
test("scenario duplicate, rename, compare and delete", async ({ page }) => {
  await page.goto("/app/decisions");
  await page.getByLabel("Scenario name", { exact: true }).fill("First idea");
  await page
    .getByRole("button", { name: "Save scenario", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Duplicate First idea", exact: true })
    .click();
  await page.getByLabel("Compare", { exact: true }).first().check();
  await page.getByLabel("Compare", { exact: true }).last().check();
  await expect(
    page.getByRole("heading", { name: "Saved scenario comparison" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Open / rename", exact: true })
    .first()
    .click();
  await page.getByLabel("Scenario name", { exact: true }).fill("Second idea");
  await page
    .getByRole("button", { name: "Save scenario", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Second idea" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Delete Second idea", exact: true })
    .click();
  await expect(page.getByRole("heading", { name: "Second idea" })).toHaveCount(
    0,
  );
});
test("theme, settings, events, local privacy and reset", async ({
  page,
  context,
  baseURL,
}) => {
  await page.goto("/app");
  await page.getByRole("button", { name: "Toggle theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.getByRole("button", { name: "Settings", exact: true }).click();
  await page.getByLabel("Unit selling price (₹)", { exact: true }).fill("200");
  await page.getByRole("button", { name: "Save assumptions" }).click();
  if (process.env.E2E_API_BASE_URL)
    await expect(
      page.getByText("Isolated WebSocket stream", { exact: false }),
    ).toBeVisible();
  await page.getByLabel("Event to simulate").selectOption("1");
  await page.getByRole("button", { name: "Trigger event" }).click();
  await expect(
    page.getByRole("heading", { name: "Supplier price increase", exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Create review task" }).click();
  const other = await context.browser()!.newContext();
  const p = await other.newPage();
  await p.goto(`${baseURL}/app/actions`);
  await expect(
    p.getByText("Make room for the next right thing."),
  ).toBeVisible();
  await other.close();
  await page.getByRole("button", { name: "Reset Demo", exact: true }).click();
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Reset Demo", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Supplier price increase", exact: true }),
  ).toHaveCount(0);
});
for (const width of [360, 390, 768, 1024, 1440])
  test(`functional navigation and no page overflow at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: "Know tomorrow. Act today." }),
    ).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.goto("/app");
    if (width <= 768) {
      await page.getByRole("button", { name: "Open navigation" }).click();
    }
    await page
      .getByRole("link", { name: "Decision Lab", exact: false })
      .click();
    await expect(
      page.getByRole("heading", {
        name: "What if your next move was a better one?",
      }),
    ).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.getByLabel("Promotional discount", { exact: true }).fill("10");
    await page
      .getByRole("button", { name: "Save scenario", exact: true })
      .click();
    await expect(
      page.getByRole("heading", { name: "My next move", exact: true }),
    ).toBeVisible();
  });
test("manual actions support ownership, dates, category, notes and editing", async ({
  page,
}) => {
  await page.goto("/app/actions");
  await page.getByRole("button", { name: "New action", exact: true }).click();
  const dialog = page.getByRole("dialog");
  await dialog
    .getByLabel("Title", { exact: true })
    .fill("Review supplier quote");
  await dialog.getByLabel("Category", { exact: true }).fill("Supply chain");
  await dialog.getByLabel("Owner", { exact: true }).fill("Demo manager");
  await dialog.getByLabel("Target date", { exact: true }).fill("2026-11-09");
  await dialog
    .getByLabel("Notes", { exact: true })
    .fill("Compare two fictional quotes.");
  await dialog.getByRole("button", { name: "Save action" }).click();
  await expect(
    page.getByRole("heading", { name: "Review supplier quote" }),
  ).toBeVisible();
  await expect(page.getByText("Supply chain", { exact: true })).toBeVisible();
  await page
    .getByRole("button", { name: "Edit Review supplier quote", exact: true })
    .click();
  await page
    .getByRole("dialog")
    .getByRole("combobox", { name: "Status", exact: true })
    .selectOption("In Progress");
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Save action" })
    .click();
  await page
    .getByRole("combobox", { name: "Status", exact: true })
    .selectOption("In Progress");
  await page.getByText("Notes & history").click();
  await expect(page.getByText("Compare two fictional quotes.")).toBeVisible();
  await page
    .getByRole("button", { name: "Delete Review supplier quote", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Review supplier quote" }),
  ).toHaveCount(0);
});
