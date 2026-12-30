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
    : language === "bn"
      ? sitePaths
      : [...sitePaths, "/404.html"];

  for (const route of routes) {
    test(`WCAG A and AA · ${language} · ${route}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 820 });

      await page.route("https://www.google.com/maps?**", (req) =>
        req.fulfill({ contentType: "text/html", body: "<p>Map fixture</p>" }),
      );

      await page.route("https://challenges.cloudflare.com/**", (req) =>
        req.abort(),
      );

      const response = await page.goto(
        language === "bn" ? "/bengali" + route : route,
      );

      expect(response?.ok()).toBe(true);
      await expect(page.locator("header button.language-switch")).toBeVisible();
      await expect(page.locator("html")).toHaveAttribute("lang", language);
      await expect(page.locator("main h1")).toBeVisible();
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("footer :is(h1,h2)")).toHaveCount(0);

      await expect(
        page.getByRole("link", { name: /^learn more\s*→?$/i }),
      ).toHaveCount(0);

      if (
        ["/", "/contact/", "/services/", "/services/stunt-driving/"].includes(
          route,
        )
      ) {
        const outline = await new AxeBuilder({ page })
          .withRules(["heading-order", "link-name", "color-contrast"])
          .analyze();
        expect(outline.violations).toEqual([]);
      }

      await checkAccessibility(page);

      if (testingForm && route === "/contact/") {
        await page.locator("form button[type=submit]").click();
        await expect(page.getByRole("status")).toBeFocused();
        await checkAccessibility(page);
      }
    });
  }
}
