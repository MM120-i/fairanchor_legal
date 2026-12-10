import { test, expect } from "@playwright/test";
import { services } from "../src/lib/services";

const routes = [
  "/",
  "/about/",
  "/services/",
  "/how-it-works/",
  "/fees/",
  "/contact/",
  "/faqs/",
  "/privacy/",
  "/terms/",
  ...services.map((service) => `/services/${service.slug}/`),
];

test("all draft pages render with unique metadata and no form", async ({
  page,
}) => {
  const titles = new Set<string>();

  for (const route of routes) {
    const response = await page.goto(route);
    expect(response?.status()).toBe(200);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      /noindex/,
    );
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      /\S+/,
    );
    await expect(page.locator("form")).toHaveCount(0);
    await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);
    await expect(
      page.locator('script[type="application/ld+json"]'),
    ).toHaveCount(0);
    titles.add(await page.title());
  }

  expect(titles.size).toBe(routes.length);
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

  for (const route of ["/", "/contact/", "/services/"]) {
    await page.goto(route);
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
  }

  await page.screenshot({
    path: "test-results/services-mobile.png",
    fullPage: true,
  });
});

test("email section honestly shows missing contact information", async ({
  page,
}) => {
  await page.goto("/contact/");
  await expect(
    page.getByRole("heading", { name: "Email FairAnchor" }),
  ).toBeVisible();
  await expect(page.locator("main")).toContainText(
    "[Business email pending confirmation]",
  );
  await expect(page.locator('a[href^="mailto:"]')).toHaveCount(0);
  await expect(page.getByRole("textbox")).toHaveCount(0);
  await page.screenshot({
    path: "test-results/contact-desktop.png",
    fullPage: true,
  });
});

test("draft discovery files do not advertise unapproved content", async ({
  request,
}) => {
  const robots = await request.get("/robots.txt");
  expect(robots.status()).toBe(200);
  expect(await robots.text()).toContain("Disallow: /");

  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.status()).toBe(200);
  expect(await sitemap.text()).not.toContain("<loc>");
});

test("content and navigation work without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();

  try {
    await page.goto("http://127.0.0.1:3100/services/");
    await page.getByRole("link", { name: /Speeding tickets/ }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Speeding tickets",
    );
    await page
      .getByRole("link", { name: "Contact FairAnchor", exact: true })
      .click();
    await expect(
      page.getByRole("heading", { name: "Email FairAnchor" }),
    ).toBeVisible();
  } finally {
    await context.close();
  }
});

test("no inquiry endpoint is exported and unknown services return 404", async ({
  request,
}) => {
  expect((await request.get("/api/inquiry/")).status()).toBe(404);
  expect((await request.get("/services/does-not-exist/")).status()).toBe(404);
});
