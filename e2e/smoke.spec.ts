import { expect, test, type Page } from "@playwright/test";

import { MOCK_EXPLANATION, anthropicSse } from "./fixtures/anthropic";

const NOTICE_KEY = "causechainlens.notice.v1";

/** Every provider endpoint is intercepted: tests must never reach a real AI service. */
async function mockProviders(page: Page) {
  const calls: string[] = [];
  await page.route(
    /https:\/\/(api\.anthropic\.com|api\.openai\.com|generativelanguage\.googleapis\.com|openrouter\.ai)\/.*/,
    async (route) => {
      calls.push(`${route.request().method()} ${route.request().url()}`);
      if (route.request().method() === "GET") {
        return route.fulfill({
          status: 200,
          contentType: "application/json",
          body: '{"id":"claude-opus-5-5"}',
        });
      }
      return route.fulfill({
        status: 200,
        headers: { "content-type": "text/event-stream" },
        body: anthropicSse(MOCK_EXPLANATION),
      });
    },
  );
  return calls;
}

/** Most tests start with the first-visit notice already acknowledged. */
async function skipNotice(page: Page) {
  await page.addInitScript((key) => localStorage.setItem(key, "dismissed"), NOTICE_KEY);
}

async function loadExample(page: Page, id = "cardiac-arrest") {
  await page.goto("/worksheet");
  await page.locator("#example").selectOption(id);
  await page.getByTestId("load-example").click();
}

test("home page renders the hero, support link and developer credit", async ({ page }) => {
  await skipNotice(page);
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("underlying cause");
  await expect(page.getByRole("link", { name: /Support/ }).first()).toBeVisible();
  await expect(page.getByText("Developed by")).toContainText("Dr. Nilesh Panchal");
  await expect(page.getByText(/not affiliated with/i).first()).toBeVisible();
});

test("first-visit notice appears once and can be dismissed", async ({ page }) => {
  await page.goto("/");
  const notice = page.getByTestId("first-visit-notice");
  await expect(notice).toBeVisible();
  await expect(notice).toContainText("legally responsible");
  await notice.getByRole("button", { name: "I understand" }).click();
  await expect(notice).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByTestId("first-visit-notice")).toHaveCount(0);
});

test("example to findings with citations, margin notes, and copy as worksheet text", async ({
  page,
  context,
}) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const calls = await mockProviders(page);
  await skipNotice(page);
  await loadExample(page);

  await expect(page.locator("#line-a-text")).toHaveValue("Cardiac arrest");
  await expect(page.getByTestId("line-a").getByTestId("underlying-badge")).toBeVisible();
  await expect(page.getByTestId("underlying-text")).toHaveText("Cardiac arrest");

  const finding = page.locator('[data-testid="finding"][data-rule="CC-MECHANISM-UNDERLYING"]');
  await expect(finding).toBeVisible();
  await expect(finding).toHaveAttribute("data-severity", "error");
  await expect(finding.getByTestId("citation")).toContainText("Physician's Handbook");
  await expect(finding.getByTestId("citation").getByRole("link").first()).toHaveAttribute(
    "href",
    /^https:\/\/www\.cdc\.gov\/nchs\//,
  );
  await expect(page.getByTestId("count-error")).not.toHaveText(/^0/);
  await expect(
    page
      .getByTestId("line-a")
      .locator('[data-testid="margin-note"][data-rule="CC-MECHANISM-UNDERLYING"]'),
  ).toBeVisible();
  await expect(page.getByTestId("verified-stamp")).toContainText("2026-12-05");

  await page.getByRole("button", { name: "Copy as worksheet text" }).click();
  await expect(page.getByTestId("outputs").getByText("Copied")).toBeVisible();
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(copied).toContain("a. Cardiac arrest");
  expect(copied).toContain("CC-MECHANISM-UNDERLYING");
  expect(copied).toContain("https://www.cdc.gov/nchs/");

  // Checking never touches the network.
  expect(calls).toEqual([]);
});

test("fixing the draft clears the error and moves the underlying cause", async ({ page }) => {
  await skipNotice(page);
  await loadExample(page);
  await page.locator("#line-a-text").fill("Acute myocardial infarction");
  await page.locator("#line-a-interval").fill("2 hours");
  await page.locator("#line-b-text").fill("Atherosclerotic coronary artery disease");
  await page.locator("#line-b-interval").fill("10 years");
  await expect(page.getByTestId("underlying-text")).toHaveText(
    "Atherosclerotic coronary artery disease",
  );
  await expect(page.getByTestId("count-error")).toHaveText(/^0/);
  await expect(page.getByTestId("line-b").getByTestId("underlying-badge")).toBeVisible();
});

test("examples gallery opens a draft in the worksheet", async ({ page }) => {
  await skipNotice(page);
  await page.goto("/examples");
  await expect(page.getByTestId("example-card")).toHaveCount(10);
  await page
    .locator("#fall")
    .getByRole("button", { name: /Open .before. in the worksheet/ })
    .click();
  await expect(page).toHaveURL(/\/worksheet/);
  await expect(page.locator("#line-a-text")).not.toHaveValue("");
  await expect(page.getByTestId("finding").first()).toBeVisible();
});

test("print view shows the certificate layout with findings", async ({ page }) => {
  await skipNotice(page);
  await loadExample(page);
  await page.getByRole("link", { name: "Print view" }).click();
  await expect(page).toHaveURL(/\/print/);
  const sheet = page.getByTestId("print-sheet");
  await expect(sheet).toContainText("Cardiac arrest");
  await expect(sheet).toContainText("Manner of death");
  await expect(sheet).toContainText("CC-MECHANISM-UNDERLYING");
});

test("settings model picker is a select with a custom option", async ({ page }) => {
  await skipNotice(page);
  await page.goto("/settings");
  const select = page.getByLabel("Model", { exact: true });
  await expect(select).toBeVisible();
  expect(await select.evaluate((el) => el.tagName)).toBe("SELECT");
  await expect(select.locator("option", { hasText: "Custom model…" })).toHaveCount(1);
  await select.selectOption({ label: "Custom model…" });
  const custom = page.getByLabel("Custom model ID");
  await expect(custom).toBeVisible();
  await custom.fill("my-local-model");
  await expect(custom).toHaveValue("my-local-model");
});

test("theme toggle switches between light and dark, and System is offered", async ({ page }) => {
  await skipNotice(page);
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  const html = page.locator("html");
  await expect(html).not.toHaveClass(/dark/);
  await page.getByRole("button", { name: "Switch to dark theme" }).click();
  await expect(html).toHaveClass(/dark/);
  await page.getByRole("button", { name: "Switch to light theme" }).click();
  await expect(html).not.toHaveClass(/dark/);

  await page.goto("/settings");
  await page.getByRole("radio", { name: "Dark" }).click();
  await expect(html).toHaveClass(/dark/);
  await page.getByRole("radio", { name: "System" }).click();
  await expect(html).not.toHaveClass(/dark/);
});

test("without a key, the AI explanation leads with adding one", async ({ page }) => {
  await skipNotice(page);
  await loadExample(page);
  await expect(page.getByTestId("key-needed")).toBeVisible();
  await expect(page.getByTestId("ai-run")).toBeDisabled();
});

test("a mocked AI explanation renders with the review notice", async ({ page }) => {
  const calls = await mockProviders(page);
  await skipNotice(page);
  await page.goto("/settings");
  await page.getByLabel(/Anthropic API key/).fill("sk-ant-e2e-not-a-real-key");
  await page.getByRole("button", { name: "Save key" }).click();
  await expect(page.getByText("saved, encrypted")).toBeVisible();

  await page.getByRole("link", { name: "Worksheet", exact: true }).first().click();
  await expect(page).toHaveURL(/\/worksheet/);
  await page.locator("#example").selectOption("cardiac-arrest");
  await page.getByTestId("load-example").click();
  await page.getByTestId("ai-run").click();
  const output = page.getByTestId("ai-output");
  await expect(output).toBeVisible();
  await expect(output).toContainText("Questions for you");
  await expect(output).toContainText("legally responsible");
  await expect(output).not.toContainText("##");
  expect(calls.some((c) => c.startsWith("POST https://api.anthropic.com/"))).toBe(true);
});

test("coverage page lists rule counts, sources and gaps", async ({ page }) => {
  await skipNotice(page);
  await page.goto("/coverage");
  await expect(page.getByTestId("coverage-count-structure")).toBeVisible();
  await expect(page.getByTestId("source").first()).toContainText("Physician's Handbook");
  await expect(page.getByRole("heading", { name: "Coverage gaps" })).toBeVisible();
  await expect(page.getByRole("link", { name: /icdcodefinder\.com/ })).toBeVisible();
});

test("unknown routes show the 404 page", async ({ page }) => {
  await skipNotice(page);
  const response = await page.goto("/no-such-page");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
});

for (const path of [
  "/",
  "/worksheet",
  "/examples",
  "/learn",
  "/coverage",
  "/print",
  "/settings",
  "/support",
]) {
  test(`no horizontal scroll at 320px: ${path}`, async ({ page }) => {
    await skipNotice(page);
    await page.setViewportSize({ width: 320, height: 720 });
    await page.goto(path);
    if (path === "/worksheet") {
      await page.locator("#example").selectOption("fall");
      await page.getByTestId("load-example").click();
      await expect(page.getByTestId("finding").first()).toBeVisible();
    }
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
}
