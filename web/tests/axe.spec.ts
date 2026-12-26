import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { sitePaths } from "../src/lib/seo";

const testingForm = process.env.CONTACT_MODE === "test";

async function checkAccessibility(page: Page) {
  await page.evaluate(() => document.fonts.ready);

  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();

  const issues = violations.flatMap((rule) =>
    rule.nodes.map(
      (node) => `${rule.id} ${node.target.join(" ")}: ${node.failureSummary}`,
    ),
  );

  expect(issues, page.url()).toEqual([]);
}

test.use({ reducedMotion: "reduce" });

for (const language of ["en", "bn"]) {
  const width = language === "en" ? 1366 : 360;

  // The delivery build only changes Contact and the privacy notice.
  const routes = testingForm
    ? ["/contact/", "/privacy/"]
    : [...sitePaths, "/404.html"];

  for (const route of routes) {
    test(`WCAG A and AA · ${language} · ${route}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 820 });

      await page.route("https://www.google.com/maps/embed**", (req) =>
        req.fulfill({ contentType: "text/html", body: "<p>Map fixture</p>" }),
      );

      await page.route("https://challenges.cloudflare.com/**", (req) =>
        req.abort(),
      );

      await page.addInitScript((locale) => {
        localStorage.setItem("fairanchor.language", locale);
      }, language);

      const response = await page.goto(route);
      expect(response?.ok()).toBe(true);
      await expect(page.locator("header button.language-switch")).toBeVisible();
      await expect(page.locator("html")).toHaveAttribute("lang", language);
      await expect(page.locator("main h1")).toBeVisible();
      await checkAccessibility(page);

      if (testingForm && route === "/contact/") {
        await page.locator("form button[type=submit]").click();
        await expect(page.getByRole("status")).toBeFocused();
        await checkAccessibility(page);
      }
    });
  }
}
