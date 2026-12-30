import { Webhook } from "svix";
import { auditBrowserRequests } from "./browser-requests.mjs";
import { handleDelivery } from "../netlify/functions/inquiry-delivery.mjs";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import AxeBuilder from "@axe-core/playwright";
import { chromium, expect } from "@playwright/test";
import { catalog } from "../src/lib/service-catalog.ts";
import { receive } from "../netlify/edge-functions/contact.ts";
import alerts from "../netlify/functions/inquiry-alert.mjs";

// The Python rehearsal supplies the same temporary config used by Next.
const site = JSON.parse(readFileSync(process.argv[2], "utf8"));
const local = "http://127.0.0.1:3100";
const origin = new URL(site.website_url).origin;

test("every sitemap URL serves its canonical HTML from the local export", async (t) => {
  const browser = await chromium.launch();
  t.after(() => browser.close());
  const page = await browser.newPage({ baseURL: local });
  const sitemap = await page.request.get("/sitemap.xml");
  assert.equal(sitemap.status(), 200);

  const urls = await page.evaluate(
    (xml) => {
      const doc = new DOMParser().parseFromString(xml, "application/xml");
      return Array.from(
        doc.querySelectorAll("url > loc"),
        (node) => node.textContent,
      );
    },
    await sitemap.text(),
  );

  assert.ok(urls.length > 0);
  assert.ok(urls.includes(origin + "/accessibility/"));

  await auditBrowserRequests(
    page,
    urls.map((url) => new URL(url).pathname),
    {
      map: site.receives_clients_in_person,
      live: true,
      analytics: Boolean(site.ga4_measurement_id),
    },
  );

  const topics = catalog.filter((service) => service.group === "traffic");
  assert.ok(topics.length >= 17);

  for (const service of catalog) {
    if (service.group === "notary" && !site.notary_enabled) {
      continue;
    }

    assert.ok(
      urls.includes(origin + "/services/" + service.slug + "/"),
      service.slug,
    );
  }

  for (const url of urls) {
    const { pathname } = new URL(url);
    assert.equal(url, origin + pathname);

    const response = await page.request.get(local + pathname, {
      maxRedirects: 0,
    });

    assert.equal(response.status(), 200, url);

    const canonical = await page.evaluate(
      (html) => {
        const doc = new DOMParser().parseFromString(html, "text/html");
        return doc.querySelector('link[rel="canonical"]')?.getAttribute("href");
      },
      await response.text(),
    );

    assert.equal(canonical, url);
    const topic = topics.find(({ slug }) =>
      pathname.endsWith("/services/" + slug + "/"),
    );

    if (topic) {
      const html = await response.text();
      assert.ok(html.includes('href="' + topic.review.source.url + '"'));
      assert.match(
        topic.review.source.url,
        /^https:\/\/www\.ontario\.ca\/laws\//,
      );

      assert.equal(
        html.includes("General information only — last reviewed"),
        Boolean(topic.review.last_reviewed),
      );
    }
  }
});

test("public contact form reaches the practice email in both languages", async (t) => {
  const browser = await chromium.launch();
  t.after(() => browser.close());

  const context = await browser.newContext({
    baseURL: local,
    serviceWorkers: "block",
  });

  const page = await context.newPage();

  page.setDefaultTimeout(10000);

  // No external browser requests. Only serve local files and the widget stub.
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());

    if (
      url.href.startsWith(
        "https://challenges.cloudflare.com/turnstile/v0/api.js?",
      )
    ) {
      return route.fulfill({
        contentType: "text/javascript",
        body: `window.turnstile = {
          render(target, options) {
            if (options.sitekey !== "0x" + "F".repeat(22) || options.action !== "inquiry") throw Error();
            options.callback("fictional-token");
            target.textContent = "Widget ready";
            return "fixture";
          },
          remove() {}
        };`,
      });
    }

    return url.origin === local && route.request().method() === "GET"
      ? route.continue()
      : route.abort();
  });

  await page.goto("/terms/");
  await expect(page.locator("#terms-details dd")).toHaveText([
    site.terms.effective_date,
    site.terms.version,
  ]);

  await page.goto("/accessibility/");
  await expect(page.locator('main a[href^="mailto:"]')).toHaveAttribute(
    "href",
    "mailto:" + site.business_email,
  );

  await page.goto("/privacy/");
  const policy = page.locator("main");
  await expect(policy).toContainText("clearance cookie");
  await expect(policy).toContainText("Google Analytics 4");
  await expect(policy).toContainText("Google Search Console");
  await expect(policy).not.toContainText(
    "does not set cookies or load advertising",
  );

  await expect(
    page.locator('meta[name="google-site-verification"]'),
  ).toHaveAttribute("content", site.search_console_verification);

  await expect(
    page.locator('script[src*="googletagmanager.com"]'),
  ).toHaveAttribute(
    "src",
    `https://www.googletagmanager.com/gtag/js?id=${site.ga4_measurement_id}`,
  );

  await expect
    .poll(() =>
      page.evaluate(() =>
        window.dataLayer?.some((item) => item[1] === "page_view"),
      ),
    )
    .toBe(true);

  if (site.receives_clients_in_person)
    await expect(policy).toContainText("Google may use cookies");

  const map = page.locator('#location a[href*="google.com/maps"]');
  await expect(map).toHaveCount(site.receives_clients_in_person ? 1 : 0);

  if (site.receives_clients_in_person) {
    await expect(page.locator("#location")).toContainText(
      site.address.streetAddress,
    );

    const address = site.address;
    const destination = `${address.streetAddress}, ${address.addressLocality}, ${address.addressRegion} ${address.postalCode}`;
    const fallback = await browser.newPage({
      baseURL: local,
      javaScriptEnabled: false,
    });

    await fallback.goto("/contact/");
    await expect(fallback.locator("#location address")).toHaveText(destination);
    const directions = fallback.locator(
      '#location a[href*="google.com/maps/dir/"]',
    );

    await expect(directions).toBeVisible();
    assert.equal(
      new URL(await directions.getAttribute("href")).searchParams.get(
        "destination",
      ),
      destination,
    );

    await expect(fallback.locator("#location iframe")).toHaveCount(0);
    await fallback.close();

    const frame = page.locator("#location iframe");
    await expect(frame).toHaveCount(0);
    await page.evaluate(() => document.fonts.ready.then(() => true));
    const measure = () =>
      page.evaluate(() => [
        document.querySelector(".office-map").offsetHeight,
        document.querySelector(".footer-grid").getBoundingClientRect().top +
          window.scrollY,
      ]);

    const before = await measure();
    assert.ok(before[0] > 0);
    await page.locator("#location").scrollIntoViewIfNeeded();
    await expect(frame).toBeVisible();
    assert.deepEqual(await measure(), before);
    const src = new URL(await frame.getAttribute("src"));
    assert.equal(src.searchParams.get("q"), destination);
    assert.equal(src.searchParams.get("output"), "embed");
    await expect(frame).toHaveAttribute("loading", "lazy");
    await expect(page.locator("#location iframe")).toHaveAttribute(
      "title",
      new RegExp(site.address.streetAddress),
    );
  }

  await expect(policy).not.toContainText(/proposed|not yet in effect/i);

  await expect(policy.locator("dt")).toHaveText([
    "Effective date",
    "Last updated",
  ]);

  await expect(policy.locator("time")).toHaveText([
    site.privacy_effective_date,
    site.privacy_last_updated,
  ]);

  for (const provider of [
    "Turnstile",
    "Netlify Forms",
    "Akismet",
    "Resend",
    "Zoho Mail",
  ]) {
    await expect(policy).toContainText(provider);
  }

  const languageSwitch = page.locator("header button.language-switch");
  await languageSwitch.click();
  await expect(policy.locator("dt")).toHaveText([
    "কার্যকর হওয়ার তারিখ",
    "সর্বশেষ হালনাগাদ",
  ]);

  await expect(policy).not.toContainText("প্রস্তাবিত নীতি");
  await expect(policy).toContainText("ক্লাউডফ্লেয়ার");
  await languageSwitch.click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");

  await page.goto("/contact-definition.html");
  const definition = page.locator('form[name="fairanchor-live"]');
  await expect(definition).toHaveAttribute("data-netlify", "true");
  await expect(definition).toHaveAttribute("method", "post");
  await expect(definition).toHaveAttribute("netlify-honeypot", "bot-field");

  const registered = await definition.evaluate((form) =>
    Array.from(new FormData(form).keys()).sort(),
  );

  // These overrides are confined to this test process. No cloud credentials
  // or network calls are needed for verification, storage or email.
  process.env.CONTACT_MODE = "live";
  process.env.RESEND_API_KEY = "mock-only";
  const mail = [];

  t.mock.method(globalThis, "fetch", async (url, init) => {
    if (url === "https://challenges.cloudflare.com/turnstile/v0/siteverify") {
      assert.equal(init.body.get("response"), "fictional-token");

      return Response.json({
        success: true,
        action: "inquiry",
        hostname: new URL(origin).hostname,
      });
    }

    assert.equal(url, "https://api.resend.com/emails");
    mail.push(JSON.parse(init.body));
    return Response.json({ id: "mock-email" });
  });

  const submissions = [];
  const receipts = new Map();

  const store = {
    async get(key) {
      return receipts.get(key);
    },
    async set(key, value, options) {
      if (options?.onlyIfNew && receipts.has(key)) {
        return { modified: false };
      }

      receipts.set(key, value);
      return { modified: true };
    },
  };

  const secret = "whsec_" + Buffer.from(crypto.randomUUID()).toString("base64");
  await page.route(
    local + "/.netlify/functions/inquiry-delivery",
    async (route) => {
      const response = await handleDelivery(
        new Request(route.request().url(), {
          headers: route.request().headers(),
        }),
        store,
        secret,
      );
      await route.fulfill({
        status: response.status,
        json: await response.json(),
      });
    },
  );

  await page.route(local + "/contact/submit/", async (route) => {
    const post = route.request();

    // Recreate only the production origin. Keep the browser's actual payload.
    const request = new Request(origin + new URL(post.url()).pathname, {
      method: post.method(),
      headers: { origin, "content-type": post.headers()["content-type"] },
      body: post.postData(),
    });

    const response = await receive(
      request,
      {
        deploy: { context: "production" },
        async next(forwarded) {
          submissions.push(new URLSearchParams(await forwarded.text()));
          return new Response("OK");
        },
      },
      "live",
      () => store,
      site,
      "mock-only",
    );

    await route.fulfill({
      status: response.status,
      json: await response.json(),
    });
  });

  for (const language of ["en", "bn"]) {
    await page.setViewportSize({
      width: language === "bn" ? 360 : 1366,
      height: 900,
    });

    await page.goto("/contact/");
    await expect(page.locator("#response-time")).toHaveText(site.response_time);

    await expect(
      page.locator('main .channel-warning + div a[href^="mailto:"]'),
    ).toHaveCount(1);

    await expect(page.locator(".channel-warning + form")).toHaveCount(1);
    await expect(page.locator("#draft-banner")).toHaveCount(0);
    const toggle = page.locator("header button.language-switch");
    await expect(toggle).toBeVisible();

    if (language === "bn") {
      await toggle.click();
    }

    await expect(page.locator("html")).toHaveAttribute("lang", language);
    const form = page.locator('form[data-contact-mode="live"]');
    const name = language === "bn" ? "কাল্পনিক উদাহরণ" : "Fictional Example";
    const email = "fictional@example.com";
    const subject = "Fictional speeding ticket";

    const message =
      "This is a fictional inquiry for a local delivery rehearsal.";

    await expect(form.locator("#contact-phone")).not.toHaveAttribute(
      "required",
      "",
    );

    await expect(form.locator("#contact-message")).toHaveAttribute(
      "maxlength",
      "500",
    );

    await expect(form.locator("#submission-warning + button")).toBeVisible();
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();

    assert.deepEqual(
      violations.map((v) => v.id),
      [],
    );

    await form.locator("#contact-preferred").selectOption("email");
    await form.locator("#contact-name").fill(name);
    await form.locator("#contact-email").fill(email);
    await form.locator("#contact-service").selectOption("speeding-tickets");

    if (language === "en") {
      await form.locator("#contact-phone").fill("416-555-0100");
      await form.locator("#contact-subject").fill(subject);
      await form.locator("#contact-court").fill("Example Court");
      await form.locator("#contact-nextDate").fill("2030-02-15");
      await form.locator("#contact-message").fill(message);
    }

    await form.getByRole("checkbox").check();
    await expect(form.getByText("Widget ready")).toBeVisible();
    const firstCheck = page.waitForResponse(
      local + "/.netlify/functions/inquiry-delivery",
    );

    await form.locator('button[type="submit"]').click();
    assert.deepEqual(await (await firstCheck).json(), { delivered: false });

    await expect.poll(() => submissions.length).toBe(1);
    await expect(form.getByRole("status")).not.toContainText(
      /was confirmed|নিশ্চিত হয়েছে/,
    );

    const data = submissions.pop();
    assert.equal(data.get("form-name"), "fairanchor-live");
    data.delete("form-name");
    assert.deepEqual([...data.keys()].sort(), registered);
    assert.equal(data.has("cf-turnstile-response"), false);
    await alerts.formSubmitted({ data: Object.fromEntries(data) });
    assert.equal(mail.length, 1);
    const sent = mail.pop();
    assert.deepEqual(sent.to, [site.business_email]);
    assert.equal(sent.reply_to, email);
    assert.equal(sent.subject, "New FairAnchor website inquiry");

    for (const field of [
      name,
      email,
      "Speeding tickets",
      ...(language === "en"
        ? [subject, message, "Example Court", "2030-02-15", "416-555-0100"]
        : []),
    ])
      assert.ok(sent.text.includes(field));
    const tag = sent.tags.find((tag) => tag.name === "inquiry_id");
    assert.equal(tag.value, data.get("submission_id"));

    const payload = JSON.stringify({
      type: "email.delivered",
      data: { to: sent.to, tags: { inquiry_id: tag.value } },
    });

    const stamp = new Date();
    const signed = new Webhook(secret).sign("fixture", stamp, payload);

    const callback = new Request(
      local + "/.netlify/functions/inquiry-delivery",
      {
        method: "POST",
        body: payload,
        headers: {
          "svix-id": "fixture",
          "svix-timestamp": String(Math.floor(stamp.getTime() / 1000)),
          "svix-signature": signed,
        },
      },
    );

    assert.equal((await handleDelivery(callback, store, secret)).status, 200);
    assert.equal(receipts.get("delivery/" + tag.value), "delivered");
    await expect(form.getByRole("status")).toContainText(
      language === "en" ? "was confirmed" : "নিশ্চিত হয়েছে",
    );
  }
});
