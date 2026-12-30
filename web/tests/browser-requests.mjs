import assert from "node:assert/strict";
import { expect } from "@playwright/test";

// Observe browser requests from the export without sending visitors to providers.
// Provider-internal traffic and hosting-layer logging require a hosted review.
export async function auditBrowserRequests(
  page,
  paths,
  { map, live, analytics = false },
) {
  const local = "http://127.0.0.1:3100";
  const maps = "https://www.google.com/maps";
  const turnstile = "https://challenges.cloudflare.com/turnstile/v0/api.js";
  const tag = "https://www.googletagmanager.com/gtag/js";
  const requests = new Set();
  const fonts = new Set();

  await page.route("**/*", (route) => {
    const request = route.request();
    const url = new URL(request.url());

    if (request.resourceType() === "font") {
      fonts.add(url.origin);
    }

    if (url.origin === local && ["GET", "HEAD"].includes(request.method()))
      return route.continue();

    if (url.origin === local) {
      console.log(
        "Unexpected local request",
        request.method(),
        request.resourceType(),
        url.pathname,
      );
    }

    const endpoint = url.origin + url.pathname;
    requests.add(endpoint);

    if (endpoint === maps && map) {
      return route.fulfill({
        contentType: "text/html",
        body: "<p>Map fixture</p>",
      });
    }

    if ((endpoint === turnstile && live) || (endpoint === tag && analytics)) {
      return route.fulfill({
        contentType: "application/javascript",
        body: "/* fixture */",
      });
    }

    return route.abort();
  });

  for (const path of [...paths, "/404.html"]) {
    await page.goto(local + path);
    await expect(page.locator("header button.language-switch")).toBeVisible();
    await page.locator("footer").scrollIntoViewIfNeeded();

    if (map) {
      await page.locator(".office-map").scrollIntoViewIfNeeded();
      await expect(page.locator(".office-map iframe")).toHaveCount(1);
    }

    if (live && path === "/contact/") {
      assert.ok(
        !requests.has(turnstile),
        "Turnstile loaded before form interaction",
      );

      await page.locator("#contact-name").focus();
      await expect.poll(() => requests.has(turnstile)).toBe(true);
    }

    await page.evaluate(() => document.fonts.ready.then(() => true));

    assert.deepEqual(
      await page.evaluate(() => Object.keys(sessionStorage)),
      [],
    );
  }

  assert.deepEqual(await page.evaluate(() => Object.keys(localStorage)), []);
  await page.goto(local + "/fees/");
  await page.locator("header button.language-switch").click();
  await expect(page.locator("html")).toHaveAttribute("lang", "bn");
  const state = await page.context().storageState({ indexedDB: true });
  assert.deepEqual(state.cookies, []);

  assert.deepEqual(
    state.origins.flatMap((entry) => entry.localStorage),
    [],
  );

  assert.deepEqual(
    state.origins.flatMap((entry) => entry.indexedDB ?? []),
    [],
  );

  assert.deepEqual(
    requests,
    new Set([
      ...(map ? [maps] : []),
      ...(live ? [turnstile] : []),
      ...(analytics ? [tag] : []),
    ]),
  );

  assert.deepEqual(fonts, new Set([local]));

  console.log("Export audit", {
    pages: paths.length + 1,
    thirdParty: [...requests],
    fonts: [...fonts],
    cookies: state.cookies.length,
    storage: [],
  });
}
