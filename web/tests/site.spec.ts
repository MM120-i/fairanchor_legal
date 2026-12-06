import { test, expect } from "@playwright/test";
import { services } from "../src/lib/services";
const routes = [
  "/",
  "/about",
  "/services",
  "/how-it-works",
  "/fees",
  "/contact",
  "/faqs",
  "/privacy",
  "/terms",
  ...services.map((s) => `/services/${s.slug}`),
];
test("all pages render and stay unindexed", async ({ page }) => {
  for (const route of routes) {
    const response = await page.goto(route);
    expect(response?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      /noindex/,
    );
  }
});
test("mobile layout and keyboard skip link", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(
    page.getByText("Skip to content", { exact: true }),
  ).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({
    path: "test-results/home-mobile.png",
    fullPage: true,
  });
});
test("real browser submission reaches Python", async ({ page }) => {
  await page.goto("/contact");
  await page.getByRole("checkbox").check();
  const received = page.waitForResponse("**/api/inquiry");
  await page.getByRole("button", { name: "Send test inquiry" }).click();
  const response = await received;
  expect(response.status(), await response.text()).toBe(202);
  await expect(page.getByRole("status")).toContainText("Test inquiry saved.");
  await expect(
    page.getByRole("button", { name: "Test inquiry saved", exact: true }),
  ).toBeDisabled();
});
test("uncertain response retries the same submission ID", async ({ page }) => {
  let firstKey = "";
  let calls = 0;
  await page.route("**/api/inquiry", async (route) => {
    calls++;
    const key = route.request().headers()["idempotency-key"];
    if (calls === 1) {
      firstKey = key;
      await route.fulfill({ status: 503, json: { error: "unavailable" } });
    } else {
      expect(key).toBe(firstKey);
      await route.continue();
    }
  });
  await page.goto("/contact");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Send test inquiry" }).click();
  await expect(page.getByRole("status")).toContainText(
    "Receipt could not be confirmed",
  );
  await page.getByRole("button", { name: "Retry same inquiry" }).click();
  await expect(page.getByRole("status")).toContainText("Test inquiry saved.");
});
test("missing origin is rejected", async ({ request }) => {
  const result = await request.post("/api/inquiry", { data: {} });
  expect(result.status()).toBe(403);
});
test("unknown service returns 404", async ({ page }) => {
  expect((await page.goto("/services/does-not-exist"))?.status()).toBe(404);
});
