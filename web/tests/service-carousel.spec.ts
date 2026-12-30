import { practiceAreas } from "../src/lib/services";
import { test, expect } from "@playwright/test";

test("service slideshow rotates, pauses and supports direct selection", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const start = new Date("2026-01-01T12:00:00Z");
  await page.clock.install({ time: start });
  await page.clock.pauseAt(new Date(start.getTime() + 1000));
  await page.goto("/");

  const carousel = page.getByRole("region", { name: "Featured services" });

  await expect(carousel).toHaveAttribute("data-enhanced", "true");
  const stage = carousel.locator(".carousel-stage");
  await carousel.scrollIntoViewIfNeeded();
  await page.mouse.move(0, 0);
  await expect(stage).toHaveAttribute("aria-live", "off");

  await expect(carousel.getByRole("heading", { level: 3 })).toHaveText(
    "Traffic tickets & provincial offences",
  );

  await page.clock.runFor(7100);

  await expect(carousel.getByRole("heading", { level: 3 })).toHaveText(
    "Small Claims Court",
  );

  await stage.hover();
  await expect(stage).toHaveAttribute("aria-live", "polite");
  await page.clock.runFor(8000);

  await expect(carousel.getByRole("heading", { level: 3 })).toHaveText(
    "Small Claims Court",
  );

  await carousel.getByRole("button", { name: "Next service" }).click();

  await expect(carousel.getByRole("heading", { level: 3 })).toHaveText(
    "Landlord & Tenant Board",
  );

  await page.mouse.move(0, 0);
  await expect(stage).toHaveAttribute("aria-live", "polite");
  await page.clock.runFor(8000);

  await expect(carousel.getByRole("heading", { level: 3 })).toHaveText(
    "Landlord & Tenant Board",
  );

  await carousel
    .getByRole("button", { name: "Traffic tickets & provincial offences" })
    .click();

  await expect(
    carousel.getByRole("link", {
      name: "Learn about traffic tickets and provincial offences",
    }),
  ).toHaveAttribute("href", "/services/provincial-offences/");

  await carousel.getByRole("button", { name: "Play slideshow" }).click();
  await page.mouse.move(0, 0);
  await expect(stage).toHaveAttribute("aria-live", "off");
  await page.clock.runFor(7100);

  await expect(carousel.getByRole("heading", { level: 3 })).toHaveText(
    "Small Claims Court",
  );

  await carousel
    .getByRole("link", { name: "Learn about Small Claims Court" })
    .focus();

  await expect(stage).toHaveAttribute("aria-live", "polite");
  await page.clock.runFor(8000);

  await expect(carousel.getByRole("heading", { level: 3 })).toHaveText(
    "Small Claims Court",
  );

  await carousel.screenshot({
    path: "test-results/service-carousel-desktop.png",
  });
});

test("reduced motion disables autoplay while manual controls and images work", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  const carousel = page.getByRole("region", { name: "Featured services" });
  await carousel.scrollIntoViewIfNeeded();

  await expect(
    carousel.getByRole("button", { name: "Automatic slides off" }),
  ).toBeDisabled();

  for (const name of [
    "Small Claims Court",
    "Landlord & Tenant Board",
    "Traffic tickets & provincial offences",
  ]) {
    await carousel.getByRole("button", { name, exact: true }).click();
    await expect(carousel.getByRole("heading", { level: 3 })).toHaveText(name);

    await expect
      .poll(() =>
        carousel
          .locator(".service-slide:not([hidden]) img")
          .evaluate(
            (img: HTMLImageElement) => img.complete && img.naturalWidth > 0,
          ),
      )
      .toBe(true);
  }

  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);

  await carousel.screenshot({
    path: "test-results/service-carousel-mobile.png",
  });
});

test("all service cards remain available without JavaScript", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });

  try {
    const page = await context.newPage();
    await page.goto("http://127.0.0.1:3100/");
    const carousel = page.getByRole("region", { name: "Featured services" });

    await expect(
      carousel.getByRole("link", { name: /^Learn about / }),
    ).toHaveCount(practiceAreas.length);

    for (const link of await carousel
      .getByRole("link", { name: /^Learn about / })
      .all()) {
      await expect(link).toBeVisible();
    }

    await expect(carousel.getByRole("button")).toHaveCount(0);
    await expect(carousel.getByRole("img")).toHaveCount(practiceAreas.length);

    for (const image of await carousel.getByRole("img").all()) {
      await image.scrollIntoViewIfNeeded();
      await expect
        .poll(() =>
          image.evaluate(
            (el: HTMLImageElement) => el.complete && el.naturalWidth > 0,
          ),
        )
        .toBe(true);
    }
  } finally {
    await context.close();
  }
});
