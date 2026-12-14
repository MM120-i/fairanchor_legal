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

test("all draft pages render with unique metadata", async ({ page }) => {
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

    await expect(page.locator("form")).toHaveCount(
      route == "/contact/" ? 1 : 0,
    );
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

  await page.screenshot({
    path: "test-results/home-mobile.png",
    fullPage: true,
  });

  await page.keyboard.press("Tab");

  await expect(
    page.getByText("Skip to content", { exact: true }),
  ).toBeFocused();

  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();

  const navigation = page.getByRole("navigation", { name: "Main navigation" });
  const links = navigation.getByRole("link");
  await expect(links).toHaveCount(6);

  for (const link of await links.all()) {
    await expect(link).toBeVisible();
    const bounds = await link.boundingBox();
    expect(bounds?.height).toBeGreaterThanOrEqual(44);
  }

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

test("pages fit narrow phones and tablets", async ({ page }) => {
  for (const width of [320, 768]) {
    await page.setViewportSize({ width, height: 900 });

    for (const route of [
      "/",
      "/about/",
      "/services/",
      "/contact/",
      "/services/provincial-offences/",
    ]) {
      await page.goto(route);

      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
        `${route} should fit at ${width}px`,
      ).toBe(true);
    }
  }
});

test("confirmed contact options are available alongside the preview form", async ({
  page,
}) => {
  await page.goto("/contact/");
  const main = page.locator("main");

  for (const email of ["info@fairanchor.ca", "kemsali@outlook.com"]) {
    await expect(main.getByRole("link", { name: email })).toHaveAttribute(
      "href",
      `mailto:${email}`,
    );
  }

  await expect(
    main.getByRole("link", { name: "+1 647-343-7382" }),
  ).toHaveAttribute("href", "tel:+16473437382");

  await expect(main.getByRole("link", { name: "Send a text" })).toHaveAttribute(
    "href",
    "sms:+16473437382",
  );

  await expect(main.locator('[lang="bn"]')).toContainText("আমরা বাংলা");
  await expect(main).toContainText("Monday–Sunday");
  await expect(page.getByRole("textbox")).toHaveCount(4);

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

    await page
      .locator("main")
      .getByRole("link", { name: /Speeding tickets/ })
      .click();

    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Speeding tickets",
    );

    await page
      .locator("main")
      .getByRole("link", { name: "Contact FairAnchor", exact: true })
      .click();

    await expect(
      page.getByRole("heading", { name: "Email FairAnchor" }),
    ).toBeVisible();
  } finally {
    await context.close();
  }
});

test("navigation identifies the current page and service section", async ({
  page,
}) => {
  await page.goto("/");
  const navigation = page.getByRole("navigation", { name: "Main navigation" });

  await expect(
    navigation.getByRole("link", { name: "Home", exact: true }),
  ).toHaveAttribute("aria-current", "page");

  await navigation.getByRole("link", { name: "Services", exact: true }).click();
  await expect(page).toHaveURL(/\/services\/$/);

  await expect(
    navigation.getByRole("link", { name: "Services", exact: true }),
  ).toHaveAttribute("aria-current", "page");

  await expect(
    navigation.getByRole("link", { name: "Home", exact: true }),
  ).not.toHaveAttribute("aria-current");

  await page
    .locator("main")
    .getByRole("link", { name: /Speeding tickets/ })
    .click();

  await expect(
    navigation.getByRole("link", { name: "Services", exact: true }),
  ).toHaveAttribute("aria-current", "true");

  const breadcrumbs = page.getByRole("navigation", {
    name: "Breadcrumb",
    exact: true,
  });

  await expect(
    breadcrumbs.getByRole("link", { name: "Home", exact: true }),
  ).toHaveAttribute("href", "/");

  await expect(
    breadcrumbs.getByRole("link", { name: "Services", exact: true }),
  ).toHaveAttribute("href", /\/services\/?$/);

  await expect(breadcrumbs.locator('[aria-current="page"]')).toHaveText(
    "Speeding tickets",
  );

  await navigation
    .getByRole("link", { name: "Contact us", exact: true })
    .click();

  await expect(
    page.getByRole("heading", { name: "Email FairAnchor" }),
  ).toBeVisible();
});

test("home and about layouts stay readable on desktop", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });

  for (const [route, name] of [
    ["/", "home"],
    ["/about/", "about"],
  ]) {
    await page.goto(route);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);

    await page.screenshot({
      path: `test-results/${name}-desktop.png`,
      fullPage: true,
    });
  }
});

test("no inquiry endpoint is exported and unknown services return 404", async ({
  request,
}) => {
  expect((await request.get("/api/inquiry/")).status()).toBe(404);
  expect((await request.get("/services/does-not-exist/")).status()).toBe(404);
});

test("contact preview validates entries and never transmits them", async ({
  page,
}) => {
  const submissions: string[] = [];

  page.on("request", (request) => {
    if (request.method() === "POST") {
      submissions.push(request.url());
    }
  });

  await page.goto("/contact/");
  await page.getByRole("button", { name: "Check inquiry (preview)" }).click();
  await expect(page.getByRole("status")).toBeFocused();
  await expect(page.getByRole("status")).toContainText("Select a service.");

  await expect(page.getByLabel("Name", { exact: true })).toHaveAttribute(
    "aria-invalid",
    "true",
  );

  await page.getByLabel("Name", { exact: true }).fill("Fictional Example");

  await page
    .getByLabel("Email", { exact: true })
    .fill("fictional@example.invalid");

  await page
    .getByLabel("Service", { exact: true })
    .selectOption("speeding-tickets");

  await page
    .getByLabel("Subject / topic", { exact: true })
    .fill("Fictional development test");

  await page
    .getByLabel("Your inquiry", { exact: true })
    .fill("This is a fictional inquiry to test the development form.");

  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Check inquiry (preview)" }).click();

  await expect(page.getByRole("status")).toContainText(
    "Validation passed. Nothing has been sent.",
  );

  expect(submissions).toEqual([]);
  expect(page.url()).not.toContain("fictional");

  expect(
    await page.evaluate(() => localStorage.length + sessionStorage.length),
  ).toBe(0);
});

test("contact preview cannot submit without JavaScript", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });

  try {
    const page = await context.newPage();
    await page.goto("http://127.0.0.1:3100/contact/");

    await expect(
      page.getByRole("button", { name: "Check inquiry (preview)" }),
    ).toBeDisabled();

    await expect(
      page.getByText("JavaScript is needed to test this preview form.", {
        exact: false,
      }),
    ).toBeVisible();
  } finally {
    await context.close();
  }
});
