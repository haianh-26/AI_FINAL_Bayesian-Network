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
  await expect(page.getByText("Ready to use")).toBeVisible();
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
  await expect(page.getByText("You don't need to mark symptoms you don't have.")).toBeVisible();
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
  await expect(page.getByRole("heading", { name: "Health conditions" })).toBeVisible();
  await expect(page.locator('a[href^="/health-info/"]')).toHaveCount(41);
  await page.getByRole("link", { name: /^Malaria/ }).click();
  await expect(page.getByRole("heading", { name: "Malaria", level: 1 })).toBeVisible();
  await expect(page.getByText("Warning signs")).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("05-health-info.png"), fullPage: true });

  await page.goto("/about");
  await expect(page.getByRole("heading", { name: "How to use HealthCheck" })).toBeVisible();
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

test("complete workflow in Vietnamese with the EN | VI switcher", async ({ page, request }, testInfo) => {
  const consoleErrors: string[] = [];
  page.on("console", (m) => m.type() === "error" && !m.text().startsWith("Failed to load resource") && consoleErrors.push(m.text()));

  // English is the default; switching is instant and survives a reload.
  await page.goto("/");
  await expect(page.getByText("Ready to use")).toBeVisible();
  const switcher = page.getByRole("group", { name: "Language" });
  await expect(switcher).toBeVisible();
  await switcher.getByRole("button", { name: "VI" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Tìm hiểu mối liên hệ");
  await expect(page.getByText("Sẵn sàng sử dụng")).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "vi");
  await page.reload();
  await expect(page.getByText("Sẵn sàng sử dụng")).toBeVisible();
  await expect(page.getByRole("group", { name: "Ngôn ngữ" }).getByRole("button", { name: "VI" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.screenshot({ path: testInfo.outputPath("vi-01-home.png"), fullPage: true });

  // Symptom checker: Vietnamese labels for the real symptom list.
  await page.getByRole("link", { name: /Bắt đầu kiểm tra triệu chứng/ }).click();
  await expect(page.getByText("Đang hiển thị 131 / 131 triệu chứng")).toBeVisible();
  const search = page.getByLabel("Tìm triệu chứng");
  for (const [term, id, label] of [
    ["ngứa", "itching", "Ngứa"],
    ["phát ban", "skin_rash", "Phát ban da"],
    ["nốt sần", "nodal_skin_eruptions", "Nổi nốt sần trên da"],
  ]) {
    await search.fill(term);
    const item = page.locator(`[data-symptom="${id}"]`);
    await expect(item).toHaveText(label);
    await item.click();
    await expect(item).toHaveAttribute("aria-pressed", "true");
  }
  await search.fill("");
  await page.screenshot({ path: testInfo.outputPath("vi-02-checker.png"), fullPage: true });

  await page.getByRole("button", { name: /Xem lại triệu chứng/ }).click();
  await expect(page.getByRole("heading", { name: "Xem lại triệu chứng" })).toBeVisible();
  await expect(page.getByText("Đã chọn 3 triệu chứng")).toBeVisible();

  const responsePromise = page.waitForResponse((r) => r.url().endsWith("/api/predict") && r.request().method() === "POST");
  await page.getByRole("button", { name: /Xác nhận và xem kết quả/ }).click();
  const response = await responsePromise;
  // The request still uses the model's symptom ids.
  expect(response.request().postDataJSON()).toEqual({ symptoms: ["itching", "skin_rash", "nodal_skin_eruptions"] });
  const uiBody = await response.json();

  // Results: same predictions and values as the API, shown in Vietnamese.
  await expect(page.getByRole("heading", { name: "Kết quả đánh giá của bạn" })).toBeVisible();
  const direct = await (
    await request.post("http://localhost:8000/api/predict", {
      data: { symptoms: ["itching", "skin_rash", "nodal_skin_eruptions"] },
    })
  ).json();
  expect(uiBody.predictions).toEqual(direct.predictions);
  for (const p of direct.predictions as { rank: number; probability: number }[]) {
    await expect(page.getByTestId(`prediction-${p.rank}`)).toContainText(
      `${(p.probability * 100).toFixed(1).replace(".", ",")}%`,
    );
  }
  await expect(page.getByTestId("prediction-1")).toContainText("Nhiễm nấm da"); // Fungal infection
  await expect(page.getByText(/Lưu ý y khoa/).first()).toBeVisible();
  await page.getByText(/Thông tin y khoa chung về Nhiễm nấm da/).click();
  await expect(page.getByText("Dấu hiệu cảnh báo").first()).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("vi-03-results.png"), fullPage: true });

  // Switching back to English re-renders the same result instantly.
  await page.getByRole("group", { name: "Ngôn ngữ" }).getByRole("button", { name: "EN" }).click();
  await expect(page.getByRole("heading", { name: "Your assessment results" })).toBeVisible();
  await expect(page.getByTestId("prediction-1")).toContainText("Fungal Skin Infection");
  await page.getByRole("group", { name: "Language" }).getByRole("button", { name: "VI" }).click();

  // Health information and About pages.
  await page.goto("/health-info");
  await expect(page.getByRole("heading", { name: "Các bệnh" })).toBeVisible();
  await expect(page.locator('a[href^="/health-info/"]')).toHaveCount(41);
  await page.getByRole("link", { name: /^Sốt rét/ }).click();
  await expect(page.getByRole("heading", { name: "Sốt rét", level: 1 })).toBeVisible();
  await expect(page.getByText("Khi nào cần đi khám")).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("vi-04-health-info.png"), fullPage: true });
  await page.goto("/about");
  await expect(page.getByRole("heading", { name: "Cách sử dụng HealthCheck" })).toBeVisible();
  await page.screenshot({ path: testInfo.outputPath("vi-05-about.png"), fullPage: true });

  // Longer Vietnamese text must not break the layout (including a tablet width).
  for (const width of [page.viewportSize()!.width, 768]) {
    await page.setViewportSize({ width, height: 900 });
    for (const path of ["/", "/check", "/review", "/results", "/health-info", "/about"]) {
      await page.goto(path);
      await page.waitForLoadState("networkidle");
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, `horizontal overflow on ${path} at ${width}px (vi)`).toBeLessThanOrEqual(0);
    }
  }
  expect(consoleErrors).toEqual([]);
});
