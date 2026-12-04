import { expect, test } from "@playwright/test";

const API = "http://localhost:8000/api";

test("complete assessment workflow with real Bayesian inference", async ({ page, request }, testInfo) => {
  // The logo is optional (/assets/logo.png is added by the author later); every other request must succeed.
  const failedRequests: string[] = [];
  page.on("response", (r) => r.status() >= 400 && !r.url().endsWith("/assets/logo.png") && failedRequests.push(`${r.status()} ${r.url()}`));
  const consoleErrors: string[] = [];
  page.on("console", (m) => m.type() === "error" && !m.text().startsWith("Failed to load resource") && consoleErrors.push(m.text()));

  // 1. Home page
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Understand how your symptoms");
  await expect(page.getByText(/Bayesian Network v1\.0\.0 loaded/)).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("01-home.png"), fullPage: true });

  // 2. Symptom checker loads the real symptom list
  await page.getByRole("link", { name: /Start Symptom Assessment/ }).click();
  await expect(page.getByText("Showing 131 of 131 symptoms")).toBeVisible();

  // 3. Search + select several symptoms
  const search = page.getByLabel("Search symptoms");
  for (const [term, id] of [
    ["itch", "itching"],
    ["skin rash", "skin_rash"],
    ["nodular", "nodal_skin_eruptions"],
    ["discolo", "dischromic_patches"],
  ]) {
    await search.fill(term);
    await page.locator(`[data-symptom="${id}"]`).click();
    await expect(page.locator(`[data-symptom="${id}"]`)).toHaveAttribute("aria-pressed", "true");
  }
  await search.fill("");
  await expect(page.getByTestId("selected-count")).toHaveText("4");
  await page.screenshot({ path: testInfo.outputPath("02-checker.png"), fullPage: true });

  // 4. Review: remove one, confirm
  await page.getByRole("button", { name: /Review symptoms/ }).click();
  await expect(page.getByRole("heading", { name: "Review your symptoms" })).toBeVisible();
  await expect(page.getByText("Unselected symptoms = UNKNOWN.")).toBeVisible();
  await page.getByRole("button", { name: "Remove Discoloured skin patches" }).click();
  await expect(page.getByText("3 symptoms selected")).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("03-review.png"), fullPage: true });

  const responsePromise = page.waitForResponse((r) => r.url().endsWith("/api/predict") && r.request().method() === "POST");
  await page.getByRole("button", { name: /Confirm and get results/ }).click();
  const response = await responsePromise;
  expect(response.status()).toBe(200);
  const uiBody = await response.json();

  // 5. Results show the real API output
  await expect(page.getByRole("heading", { name: "Your assessment results" })).toBeVisible();
  const direct = await (
    await request.post(`${API}/predict`, { data: { symptoms: ["itching", "skin_rash", "nodal_skin_eruptions"] } })
  ).json();
  expect(uiBody.predictions.map((p: { disease: string }) => p.disease)).toEqual(
    direct.predictions.map((p: { disease: string }) => p.disease),
  );
  for (const p of direct.predictions as { rank: number; name: string; probability: number }[]) {
    const card = page.getByTestId(`prediction-${p.rank}`);
    await expect(card).toContainText(p.name);
    await expect(card).toContainText(`${(p.probability * 100).toFixed(1)}%`);
  }
  await expect(page.getByTestId("probability-chart").locator(".recharts-bar-rectangle")).toHaveCount(3);
  await expect(page.getByText(/not a medical diagnosis/i).first()).toBeVisible();

  // educational info expands
  await page.getByText(`General medical information about ${direct.predictions[0].name}`).click();
  await expect(page.getByRole("link", { name: /NHS|MedlinePlus|WHO/ }).first()).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("04-results.png"), fullPage: true });

  // 6. New assessment resets
  await page.getByRole("button", { name: /Start a new assessment/ }).click();
  await expect(page.getByTestId("selected-count")).toHaveText("0");

  expect(failedRequests).toEqual([]);
  expect(consoleErrors).toEqual([]);
});

test("health information and about pages render backend data", async ({ page }, testInfo) => {
  await page.goto("/health-info");
  await expect(page.getByRole("heading", { name: "Conditions covered by the model" })).toBeVisible();
  await expect(page.locator('a[href^="/health-info/"]')).toHaveCount(41);
  await page.getByRole("link", { name: /^Malaria/ }).click();
  await expect(page.getByRole("heading", { name: "Malaria", level: 1 })).toBeVisible();
  await expect(page.getByText("Warning signs")).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("05-health-info.png"), fullPage: true });

  await page.goto("/about");
  await expect(page.getByText("Independent Testing dataset")).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("06-about.png"), fullPage: true });
});

test("no horizontal overflow on any page", async ({ page }) => {
  for (const path of ["/", "/check", "/review", "/results", "/health-info", "/about"]) {
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, `horizontal overflow on ${path}`).toBeLessThanOrEqual(0);
  }
});
