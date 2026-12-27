import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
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
  }
});

test("public contact form reaches the practice email in both languages", async (t) => {
  const browser = await chromium.launch();
  t.after(() => browser.close());

  const page = await browser.newPage({
    baseURL: local,
    serviceWorkers: "block",
  });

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
    async set(key, value, options) {
      if (options?.onlyIfNew && receipts.has(key)) {
        return { modified: false };
      }

      receipts.set(key, value);
      return { modified: true };
    },
  };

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
    await page.goto("/contact/");
    await expect(page.locator("#draft-banner")).toHaveCount(0);
    const toggle = page.locator("header button.language-switch");
    await expect(toggle).toBeVisible();

    if (language === "bn") {
      await toggle.click();
    }

    await expect(page.locator("html")).toHaveAttribute("lang", language);
    const form = page.locator('form[data-contact-mode="live"]');
    const name = language === "bn" ? "কাল্পনিক উদাহরণ" : "Fictional Example";
    const email = "fictional@example.invalid";
    const subject = "Fictional speeding ticket";

    const message =
      "This is a fictional inquiry for a local delivery rehearsal.";

    await form.locator("#contact-name").fill(name);
    await form.locator("#contact-email").fill(email);
    await form.locator("#contact-service").selectOption("speeding-tickets");
    await form.locator("#contact-subject").fill(subject);
    await form.locator("#contact-message").fill(message);
    await form.getByRole("checkbox").check();
    await expect(form.getByText("Widget ready")).toBeVisible();
    await form.locator('button[type="submit"]').click();

    await expect(form.getByRole("status")).toContainText(
      language === "en"
        ? "submitted for screening"
        : "বার্তা যাচাইয়ের জন্য জমা হয়েছে",
    );

    assert.equal(submissions.length, 1);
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

    for (const field of [name, email, "Speeding tickets", subject, message])
      assert.ok(sent.text.includes(field));
  }
});
