import { test, expect } from "@playwright/test";
import { auditBrowserRequests } from "./browser-requests.mjs";
import { services } from "../src/lib/services";
import { notaryServices } from "../src/lib/service-catalog";
import { bengaliPath } from "../src/lib/locales";
import { publicPaths, sitePaths } from "../src/lib/seo";
import site from "../config/site.json";
import bn from "../src/lib/bn.json";

const testForm =
  process.env.CONTACT_MODE === "test" && process.env.NETLIFY !== "true";

// Keep CI independent of the Google Maps network and consent screens.
test.beforeEach(async ({ page }) => {
  await page.route("https://challenges.cloudflare.com/**", (route) =>
    route.abort(),
  );

  await page.route("https://www.google.com/maps?**", (route) =>
    route.fulfill({ contentType: "text/html", body: "<p>Map fixture</p>" }),
  );
});

test("footer social links are accessible in both languages", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/");
  const social = page.locator("footer .social-links");
  await expect(social).toHaveAccessibleName("Follow us");
  const links = social.getByRole("link");
  await expect(links).toHaveCount(5);

  for (const link of await links.all()) {
    await expect(link).toHaveAccessibleName(/[A-Za-z]/);
    await expect(link).toHaveAttribute("href", /^https:\/\//);
    await expect(link.locator("svg")).toBeVisible();
    await expect(link).toHaveCSS("width", "44px");
  }

  await page.locator("header button.language-switch").click();
  await expect(social).toHaveAccessibleName("আমাদের অনুসরণ করুন");

  for (const link of await links.all())
    await expect(link).toHaveAccessibleName(/[\u0980-\u09ff]/);
});

test("the firm identity and consultation links agree across the site", async ({
  page,
}) => {
  const label = `Book a free ${site.consultation_minutes}-minute consultation`;
  await page.goto("/");

  for (const region of [".home-hero", "footer"]) {
    await expect(page.locator(region + " .firm-tagline")).toHaveText(
      site.tagline,
    );
  }

  await expect(page.locator("h1")).not.toContainText(site.tagline);
  await expect(page.locator("footer .firm-identity")).toContainText(
    `© ${new Date().getUTCFullYear()} ${site.firm_name}`,
  );
  await expect(page.locator(".firm-identity p")).toHaveCount(
    site.sole_practitioner_statement.trim() ? 2 : 1,
  );

  for (const region of ["header", ".home-hero", "footer"]) {
    await expect(
      page.locator(region).getByRole("link", { name: label, exact: true }),
    ).toHaveAttribute("href", "/contact/");
  }
  await page.locator(".home-hero").getByRole("link", { name: label }).click();
  const intro = page.locator("main .lead").first();
  await expect(intro).toContainText("conflicts of interest");
  await expect(intro).toContainText("no obligation");

  if (site.one_consultation_per_matter !== true)
    await expect(intro).not.toContainText("per matter");

  if (!site.receives_clients_in_person)
    await expect(intro).not.toContainText("in person");

  for (const [path, title, home] of [
    ["/404.html", "Page not found | FairAnchor", "/"],
    [
      "/bengali/404/",
      bn["This page isn’t here."] + " | FairAnchor",
      "/bengali/",
    ],
  ]) {
    await page.goto(path);
    await expect(page).toHaveTitle(title);
    await expect(page.locator("header nav")).toBeVisible();
    await expect(page.locator("footer")).toBeVisible();
    await expect(page.locator(`main a[href="${home}services/"]`)).toBeVisible();
  }
});

test("notary services and fees reflect only the configured offering", async ({
  page,
}) => {
  test.skip(!site.notary_enabled || !site.notary_verified);
  await page.goto("/");
  await page
    .getByRole("button", { name: "Notary services & affidavits", exact: true })
    .click();

  await expect(page.locator(".service-slide:visible")).toContainText(
    notaryServices,
  );

  for (const path of ["/services/", "/services/notary/"]) {
    await page.goto(path);
    await expect(page.locator("main")).toContainText(notaryServices);
  }

  const main = page.locator("main");
  const prices = Object.entries(site.fees.notary).filter(
    ([key, value]) => key.endsWith("_cad") && typeof value === "number",
  );

  await expect(main.locator("tbody tr")).toHaveCount(prices.length);
  await expect(
    main.getByText(/Call with your document type and number of copies/),
  ).toHaveCount(prices.length ? 0 : 1);

  await expect(main).not.toContainText("per hour plus HST");
  await page.goto("/bengali/");
  await expect(main).toContainText(bn[notaryServices]);
});

test("fee terms match the configured rate in both languages", async ({
  page,
}) => {
  await page.goto("/fees/");
  const main = page.locator("main");
  await expect(main).toContainText(
    `$${site.fees.hourly_cad} per hour plus HST`,
  );

  if (site.fees.flat_fee)
    await expect(main).toContainText("quoted in writing before work begins");

  if (!site.fees.minimum_charge)
    await expect(main).not.toContainText("Minimum charge");

  if (!site.fees.billing_increment)
    await expect(main).not.toContainText("Billing increment");

  if (!site.fees.hourly_coverage)
    await expect(main).not.toContainText("Hourly work covered");

  await page.locator("header button.language-switch").click();
  await expect(main).toContainText(
    "প্রতি ঘণ্টায় $" + site.fees.hourly_cad.toLocaleString("bn-BD"),
  );

  await expect(main).toContainText("ভিকটিম সারচার্জ");
  await expect(main).not.toContainText("per hour");
});

test("the map and directions require confirmed in-person visits", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/about/");

  if (!site.receives_clients_in_person) {
    await expect(page.locator("#location")).toContainText(site.hours);
    await expect(page.locator("body")).not.toContainText(
      site.address.streetAddress,
    );

    await expect(
      page.locator('iframe, a[href*="google.com/maps"]'),
    ).toHaveCount(0);

    return;
  }

  const office = page.getByRole("region", { name: "Our Scarborough office" });
  const frame = office.locator("iframe");
  await expect(frame).toHaveCount(0);
  await page.getByRole("link", { name: /Based in Scarborough/ }).click();
  await expect(office).toBeInViewport();
  const { streetAddress, addressLocality, addressRegion, postalCode } =
    site.address;

  const address = `${streetAddress}, ${addressLocality}, ${addressRegion} ${postalCode}`;
  await expect(frame).toHaveAttribute("title", "Google Maps — " + address);
  const source = new URL((await frame.getAttribute("src"))!);
  expect(source.searchParams.get("q")).toBe(address);
  expect(source.searchParams.get("output")).toBe("embed");
  const directions = office.getByRole("link", { name: "Open in Google Maps" });

  await expect(directions).toHaveAttribute(
    "href",
    "https://www.google.com/maps/dir/?api=1&destination=" +
      encodeURIComponent(address),
  );

  await expect(frame.contentFrame().getByText("Map fixture")).toBeVisible();

  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(375);
});

test("privacy notice reflects its own approval and preview form status", async ({
  page,
}) => {
  await page.goto("/privacy/");
  const main = page.locator("main");
  const notice = main.locator(".privacy-status");
  const dates = main.locator("time");

  if (site.approvals.privacy) {
    await expect(notice).toHaveCount(0);
    await expect(dates).toHaveText([
      site.privacy_effective_date,
      site.privacy_last_updated,
    ]);
  } else {
    await expect(notice).toBeVisible();
    await expect(notice).toHaveText(
      "Proposed policy for review. This policy is not yet in effect.",
    );
    await expect(dates).toHaveCount(0);
  }

  await expect(main).not.toContainText(
    /Turnstile|Resend|Akismet|Netlify Forms|live inquiry form/,
  );

  await expect(main).toContainText(
    testForm ? "for testing only" : "inquiry form is off",
  );

  await page.locator("header button.language-switch").click();

  if (!site.approvals.privacy)
    await expect(notice).toContainText("এটি এখনো কার্যকর হয়নি");

  await expect(main).toContainText("স্থানীয় সংরক্ষণ");
});

test("all draft pages render with unique metadata", async ({ page }) => {
  const titles = new Set<string>();

  for (const route of [...sitePaths, "/bengali/"]) {
    const response = await page.goto(route);
    expect(response?.status()).toBe(200);
    await expect(page.locator("body")).not.toContainText("@outlook.com");

    if (!site.email_verified)
      await expect(page.locator('a[href^="mailto:"]')).toHaveCount(0);

    const bengali = route === "/bengali/";
    const translations: Record<string, string> = bn;

    const schedule = [
      site.hours,
      site.appointment_note,
      site.holiday_note.trim(),
    ]
      .filter(Boolean)
      .map((part) => (bengali ? (translations[part] ?? part) : part))
      .join(", ");

    for (const area of ["header", "footer"])
      await expect(page.locator(area).first()).toContainText(schedule);

    if (!site.receives_clients_in_person) {
      await expect(page.locator("body")).not.toContainText(
        site.address.streetAddress,
      );
    }

    if (
      ["/fees/", "/faqs/", "/bengali/"].includes(route) ||
      (route.startsWith("/services/") && route !== "/services/notary/")
    ) {
      await expect(page.locator("main")).toContainText(
        bengali
          ? "প্রতি ঘণ্টায় $" + site.fees.hourly_cad.toLocaleString("bn-BD")
          : `$${site.fees.hourly_cad} per hour plus HST`,
      );
    }

    await expect(page.locator("#draft-banner")).toBeVisible();

    if (route === "/") {
      await expect(page.locator("#draft-banner")).toHaveText(
        "Draft — under review, not yet open for inquiries",
      );
    }

    await expect(page.locator("h1")).toHaveCount(1);

    if (route.startsWith("/services/") && route !== "/services/")
      await expect(page.locator("main details summary").first()).toBeVisible();

    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      "content",
      /noindex/,
    );

    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      /\S+/,
    );

    await expect(page.locator("form")).toHaveCount(
      route === "/contact/" && testForm ? 1 : 0,
    );

    if (!testForm) {
      await expect(page.locator("body")).not.toContainText(
        /\bpreview\b|fictional|delivery test|final website review|প্রাকদর্শন|পরীক্ষামূলক ওয়েবসাইট/i,
      );
    }

    await expect(page.locator('link[rel="canonical"]')).toHaveCount(0);

    await expect(
      page.locator('script[type="application/ld+json"]'),
    ).toHaveCount(0);

    const title = await page.title();
    expect(title).toContain(site.firm_name);

    await expect(page.locator('meta[property="og:site_name"]')).toHaveAttribute(
      "content",
      site.firm_name,
    );

    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
      "content",
      title,
    );

    titles.add(title);
  }

  expect(titles.size).toBe(sitePaths.length + 1);
});

test("the preview export only contacts disclosed services", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium" || testForm);
  await auditBrowserRequests(page, publicPaths, {
    map: site.receives_clients_in_person === true,
    live: false,
  });
});

test("accessibility is linked and terms show only configured details", async ({
  page,
}) => {
  await page.goto("/terms/");
  await expect(page.locator("#terms-details dd")).toHaveText(
    [site.terms.effective_date, site.terms.version].filter(Boolean),
  );

  await page
    .getByRole("contentinfo")
    .getByRole("link", { name: "Accessibility", exact: true })
    .click();

  await expect(page).toHaveURL(/\/accessibility\/$/);
  await expect(page.locator('main a[href^="tel:"]')).toContainText(
    site.business_phone,
  );

  await expect(page.locator('main a[href^="mailto:"]')).toHaveCount(
    site.email_verified ? 1 : 0,
  );
});

test("the contact warning and footer lead to the legal disclaimer", async ({
  page,
}) => {
  await page.goto("/contact/");
  const main = page.locator("main");
  const warning =
    "Do not send documents, ID, or confidential details in your first message. Messaging us does not create a paralegal-client relationship and does not extend any deadline. Call first to ask how to share documents securely.";

  for (const language of ["en", "bn"]) {
    if (language === "bn")
      await page.locator("header button.language-switch").click();

    const expected = language === "en" ? warning : bn[warning];
    const warnings = page.locator(".channel-warning");
    await expect(warnings).toHaveText(
      Array(3 + Number(testForm) + Number(site.email_verified)).fill(expected),
    );

    await expect(
      main.locator('.channel-warning + p a[href^="sms:"]'),
    ).toHaveCount(1);

    await expect(
      main.locator('.channel-warning + a[href^="https://wa.me/"] img'),
    ).toHaveCount(1);

    await expect(
      page.locator('footer .channel-warning + p a[href^="tel:"]'),
    ).toHaveCount(1);
  }

  await expect(
    main.locator('img[src="/images/whatsapp-qr.svg"]'),
  ).toHaveAttribute("alt", /কিউআর/);

  await page.locator("header button.language-switch").click();

  if (testForm) {
    await expect(main.locator("form")).toContainText(
      "Do not paste documents or evidence",
    );
  }

  await expect(
    main.getByRole("link", { name: "Read the legal disclaimer" }),
  ).toHaveAttribute("href", "/disclaimer/");

  await page
    .locator("footer")
    .getByRole("link", { name: "Legal disclaimer" })
    .click();

  await expect(page).toHaveURL(/\/disclaimer\/$/);
  await expect(main.locator("h1")).toHaveText("Legal disclaimer");
  await expect(main).toContainText("Sharing documents safely");
  await expect(main).toContainText("does not extend a deadline");
});

test("header and footer stay aligned at menu breakpoints in both languages", async ({
  page,
}) => {
  for (const route of ["/fees/", "/bengali/fees/"]) {
    await page.goto(route);
    await page.evaluate(() => document.fonts.ready);
    const header = page.locator("header nav a");
    const footer = page.locator("footer nav").first().locator("a");
    await expect(header).toHaveCount(7);
    await expect(footer).toHaveText(await header.allTextContents());

    for (const width of [320, 741, 1024, 1241, 1440, 1920]) {
      await page.setViewportSize({ width, height: 850 });
      const fits = await page.locator(".header-inner").evaluate((el) => {
        const box = el.getBoundingClientRect();

        return [...el.querySelectorAll("a")].every((link) => {
          const { left, right } = link.getBoundingClientRect();
          return left >= box.left - 1 && right <= box.right + 1;
        });
      });

      expect(fits, route + " at " + width).toBe(true);
    }
  }
});

for (const width of [360, 390]) {
  test(`mobile targets and keyboard navigation at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 820 });
    await page.emulateMedia({ reducedMotion: "reduce" });

    for (const prefix of ["", "/bengali"]) {
      for (const path of [
        "/",
        "/services/",
        "/services/stunt-driving/",
        "/contact/",
      ]) {
        await page.goto(prefix + path);

        await expect(
          page.locator("header button.language-switch"),
        ).toBeVisible();

        await page.evaluate(() => document.fonts.ready);

        const problems = await page.evaluate(() => {
          const targets = document.querySelectorAll(
            "a,button,summary,input,textarea,select",
          );

          const issues = Array.from(targets)
            .filter((el) => {
              const box = el.getBoundingClientRect();
              return (
                box.width > 0 &&
                box.height > 0 &&
                (box.width < 44 || box.height < 44)
              );
            })
            .map((el) => el.outerHTML.slice(0, 100));

          if (document.documentElement.scrollWidth > innerWidth)
            issues.push("horizontal overflow");

          return issues;
        });

        expect(problems, page.url()).toEqual([]);
      }

      const links = page.locator("header nav a");
      await links.first().focus();

      for (let index = 1; index < 7; index++) {
        await page.keyboard.press("Tab");
        await expect(links.nth(index)).toBeFocused();
      }

      await page.keyboard.press("Shift+Tab");
      await page.keyboard.press("Enter");
      await expect(page).toHaveURL(prefix + "/faqs/");
    }
  });
}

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
  const footer = page.locator("footer nav").first();

  const expected = [
    "/",
    "/services/",
    "/about/",
    "/how-it-works/",
    "/fees/",
    "/faqs/",
    "/contact/",
  ];

  for (const section of [navigation, footer]) {
    await expect(section.getByRole("link")).toHaveCount(expected.length);

    for (const [index, href] of expected.entries()) {
      await expect(section.getByRole("link").nth(index)).toHaveAttribute(
        "href",
        href,
      );
    }

    await expect(
      section.getByRole("link", { name: "Contact FairAnchor", exact: true }),
    ).toHaveAttribute("href", "/contact/");
  }

  const fees = navigation.getByRole("link", { name: "Fees", exact: true });
  await fees.press("Enter");
  await expect(page).toHaveURL(/\/fees\/$/);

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

test("pages reflow from narrow and zoomed layouts to wide monitors", async ({
  page,
}) => {
  for (const width of [320, 640, 768, 2560]) {
    await page.setViewportSize({ width, height: 900 });

    for (const route of [
      "/",
      "/about/",
      "/services/",
      "/contact/",
      "/services/provincial-offences/",
      "/services/notary/",
      "/bengali/",
      "/disclaimer/",
      "/faqs/",
    ]) {
      await page.goto(route);
      await page.evaluate(() => document.fonts.ready);

      if (route === "/bengali/" && width === 320) {
        await page.screenshot({
          path: "test-results/bengali-mobile.png",
          fullPage: true,
        });
      }

      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
        `${route} should fit at ${width}px`,
      ).toBe(true);
    }
  }
});

test("switching languages keeps the page, open FAQs and language in the URL", async ({
  page,
}) => {
  for (const width of [375, 1280]) {
    await page.setViewportSize({ width, height: 812 });
    await page.goto("/services/notary/");
    const header = page.locator("header button.language-switch");
    const answer = page.locator("details p").first();
    const question = page.locator("summary").first();
    await question.press("Enter");
    await expect(answer).toBeVisible();
    await question.press("Space");
    await expect(answer).toBeHidden();
    await question.press("Enter");
    await expect(header).toHaveAccessibleName("বাংলা");
    await header.click();
    await expect(page).toHaveURL(/\/bengali\/services\/notary\/$/);
    await expect(header).toHaveAccessibleName("English");
    await expect(page).toHaveTitle(/[\u0980-\u09ff]/);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      "content",
      /[\u0980-\u09ff]/,
    );

    await expect(answer).toBeVisible();
    await expect(answer).toHaveText(/[\u0980-\u09ff]/);
    await expect(page.locator("h1")).toHaveText(/[\u0980-\u09ff]/);
    await page.locator('header nav a[href="/bengali/contact/"]').click();
    await expect(page).toHaveURL(/\/contact\/$/);
    await expect(page.locator("h1")).toHaveText(/[\u0980-\u09ff]/);
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("lang", "bn");
    const name = page.locator("#contact-name");

    if (testForm) {
      await name.fill("Example");
      await page.locator("form button[type=submit]").click();

      await expect(page.locator("#contact-service-error")).toHaveText(
        /[\u0980-\u09ff]/,
      );
    }

    await page
      .locator("footer")
      .getByRole("button", { name: "English" })
      .press("Enter");

    await expect(page).toHaveURL(/\/contact\/$/);

    if (testForm) {
      await expect(name).toHaveValue("Example");

      await expect(page.locator("#contact-service-error")).toHaveText(
        "Select a service.",
      );
    }

    await expect(page.locator("html")).toHaveAttribute("lang", "en");
  }
});

test("Bengali pages fit narrow screens and include translated FAQ answers", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 });
  for (const route of sitePaths) {
    await page.goto(bengaliPath(route));
    await expect(page.locator("html")).toHaveAttribute("lang", "bn");
    await expect(page.locator("h1")).toHaveText(/[\u0980-\u09ff]/);

    await expect(page.locator("#draft-banner")).toContainText("পর্যালোচনা চলছে");
    const untranslated = await page.locator("main").evaluate((main) => {
      const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
      const missing = [];

      while (walker.nextNode()) {
        if (
          walker.currentNode.parentElement?.closest(".legal-review[lang=en]") ||
          walker.currentNode.parentElement instanceof HTMLTextAreaElement
        )
          continue;

        const text = walker.currentNode.textContent?.trim() ?? "";

        if (
          /[a-z]{3}/i.test(text) &&
          !/[\u0980-\u09ff]|@|^WhatsApp$/.test(text)
        ) {
          missing.push(text);
        }
      }

      return missing;
    });

    const tagline = (bn as Record<string, string>)[site.tagline];
    const pendingTagline =
      !tagline && (await page.locator("main .firm-tagline").count()) > 0;

    if (pendingTagline) {
      await expect(page.locator("main .firm-tagline")).toHaveAttribute(
        "lang",
        "en",
      );
    }

    expect(untranslated, route).toEqual(pendingTagline ? [site.tagline] : []);

    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
      route,
    ).toBeLessThanOrEqual(320);
  }
});

test("Bengali services, contact links and notary FAQs work without JavaScript", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();

  try {
    await page.goto("http://127.0.0.1:3100/");
    await page.locator("header a[lang=bn]").click();
    await expect(page).toHaveURL(/\/bengali\/$/);

    await expect(page.locator("header .language-switch")).toHaveAttribute(
      "href",
      "/",
    );

    await expect(page.locator("header .language-switch")).toHaveAccessibleName(
      "English",
    );

    await expect(page.locator("h1:lang(bn)")).toContainText("বাংলায়");
    await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute(
      "content",
      "bn_CA",
    );

    const main = page.locator("main");

    await expect(main.locator('a[href^="tel:"]')).toHaveAttribute(
      "href",
      "tel:+16473437382",
    );

    await expect(main.locator('a[href^="mailto:"]')).toHaveCount(
      site.email_verified ? 1 : 0,
    );

    for (const service of services.filter(({ group }) => group !== "traffic")) {
      await expect(
        main.locator(`a[href="/bengali/services/${service.slug}/"]`),
      ).toBeVisible();
    }

    await main.locator('a[href="/bengali/services/notary/"]').click();
    await expect(page.locator("html")).toHaveAttribute("lang", "bn");
    await expect(main.locator("h1")).toHaveText(
      bn["Notary services & affidavits"],
    );

    const question = main
      .locator("details")
      .filter({ hasText: bn["Do I need a notary or a commissioner?"] });

    await question.locator("summary").focus();
    await page.keyboard.press("Enter");
    await expect(question.locator("p")).toBeVisible();
    await expect(main).toContainText(
      (bn as Record<string, string>)[site.appointment_note],
    );
  } finally {
    await context.close();
  }
});

test("browsing service cards does not download every service page", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const background = new Set<string>();

  page.on("request", (request) => {
    const path = new URL(request.url()).pathname;

    if (/^\/services\/[^/]+\/.+\.txt$/.test(path)) {
      background.add(path);
    }
  });

  await page.goto("/services/");
  const cards = page.locator("main .service-card");
  await expect(cards).toHaveCount(services.length);
  await cards.last().scrollIntoViewIfNeeded();
  await page.waitForLoadState("networkidle");
  expect([...background]).toEqual([]);
  await cards.first().click();
  await expect(page).toHaveURL(/\/services\/provincial-offences\/$/);
});

test("the service directory, FAQs and inquiry options agree", async ({
  page,
}) => {
  await page.goto("/services/#notary");

  await expect(page.locator("main #notary")).toHaveAttribute(
    "href",
    "/services/notary/",
  );

  await page.goto("/faqs/");
  await page.getByText("Can I walk in to have a document notarized?").click();

  await page
    .getByRole("link", { name: "See how to prepare for a notary appointment" })
    .click();

  await expect(page).toHaveURL("/services/notary/");
  await page.getByRole("link", { name: "More ways to contact us" }).click();
  await expect(page).toHaveURL(/\/contact\/$/);

  if (!testForm) {
    return;
  }

  const options = page.locator("#contact-service").locator("option");

  await expect(options).toHaveText([
    "Choose a service",
    ...services.map(({ title }) => title),
    "General inquiry / Not sure",
  ]);
});

test("direct contact options work with or without the inquiry form", async ({
  page,
}) => {
  await page.goto("/contact/");
  const main = page.locator("main");

  await expect(main.locator('a[href^="mailto:"]')).toHaveCount(
    site.email_verified ? 1 : 0,
  );

  await expect(
    main.getByRole("link", { name: site.business_phone, exact: true }),
  ).toHaveAttribute("href", "tel:+" + site.business_phone.replace(/\D/g, ""));

  await expect(main.getByRole("link", { name: "Send a text" })).toHaveAttribute(
    "href",
    "sms:+16473437382",
  );

  const whatsapp = main.getByRole("link", { name: "Open WhatsApp chat" });
  await expect(whatsapp).toHaveAttribute(
    "href",
    "https://wa.me/" + site.business_phone.replace(/\D/g, ""),
  );

  const qr = whatsapp.locator("img");

  await expect(qr).toHaveAttribute(
    "alt",
    "QR code to start a WhatsApp chat with FairAnchor at " +
      site.business_phone,
  );

  await qr.scrollIntoViewIfNeeded();
  await qr.evaluate((img: HTMLImageElement) => img.decode());
  await expect(qr).toHaveAttribute("src", "/images/whatsapp-qr.svg");
  await expect(main.locator('p[lang="bn"]')).toContainText("আমরা বাংলা");
  await expect(main).toContainText(site.hours);
  await expect(page.getByRole("textbox")).toHaveCount(testForm ? 7 : 0);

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
      .getByRole("link", { name: "Learn about speeding tickets", exact: true })
      .click();

    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "Speeding tickets",
    );

    await page
      .locator("main")
      .getByRole("link", {
        name: `Book a free ${site.consultation_minutes}-minute consultation`,
        exact: true,
      })
      .click();

    await expect(
      page.getByRole("heading", { name: "Call or text" }),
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
    .getByRole("link", { name: "Learn about speeding tickets", exact: true })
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
    .getByRole("link", { name: "Contact FairAnchor", exact: true })
    .click();

  await expect(
    page.getByRole("heading", { name: "Call or text" }),
  ).toBeVisible();
});

test("the practitioner portrait loads in full on Home and About", async ({
  page,
}) => {
  for (const width of [320, 768, 1440]) {
    await page.setViewportSize({ width, height: 850 });

    for (const route of ["/", "/about/"]) {
      await page.goto(route);
      await expect(page.locator("header button.language-switch")).toBeVisible();
      await page.evaluate(() => document.fonts.ready);
      const photo = page.getByRole("img", { name: "Syed Monzur Ali, MBA" });
      await photo.scrollIntoViewIfNeeded();

      await expect
        .poll(() =>
          photo.evaluate(
            (image: HTMLImageElement) =>
              image.complete && image.naturalWidth > 0,
          ),
        )
        .toBe(true);

      expect(
        await photo.evaluate((image: HTMLImageElement) => image.currentSrc),
      ).toMatch(/syed-monzur-ali-(384|736)\.webp$/);

      await expect(photo).toBeInViewport({ ratio: 0.99 });
      const bounds = await photo.boundingBox();
      expect(bounds!.width / bounds!.height).toBeCloseTo(915 / 1088, 2);
      const bio = page.locator(".about-preview > div, .about-profile > div");
      const copy = await bio.boundingBox();

      if (width > 640) {
        expect(bounds!.x + bounds!.width).toBeLessThan(copy!.x);
        const photoCenter = bounds!.y + bounds!.height / 2;
        const copyCenter = copy!.y + copy!.height / 2;
        expect(Math.abs(photoCenter - copyCenter)).toBeLessThan(2);
      } else {
        expect(bounds!.y + bounds!.height).toBeLessThan(copy!.y);
      }

      await page.locator("header button.language-switch").click();

      await expect(page.locator(".practitioner-portrait")).toHaveAccessibleName(
        "সৈয়দ মনজুর আলী, এমবিএ",
      );

      await page.locator("header button.language-switch").click();
      await expect(page).toHaveURL(route);
      await expect(page.locator("html")).toHaveAttribute("lang", "en");
    }
  }
});

test("key pages stay readable on desktop", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });

  for (const [route, name] of [
    ["/", "home"],
    ["/about/", "about"],
    ["/bengali/", "bengali"],
    ["/services/notary/", "notary"],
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

test("keyboard users can correct an inquiry from the error summary", async ({
  page,
}) => {
  test.skip(!testForm, "Form validation runs in the delivery build");
  await page.goto("/contact/");
  const submit = page.locator("form button[type=submit]");
  await expect(submit).toBeEnabled();
  await submit.press("Enter");

  const summary = page.getByRole("status");
  const link = summary.locator('a[href="#contact-name"]');
  const name = page.locator("#contact-name");
  await expect(summary).toBeFocused();
  await expect(name).toHaveAttribute("aria-describedby", "contact-name-error");
  await page.keyboard.press("Tab");
  await expect(link).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(name).toBeFocused();
  await page.keyboard.type("Example Tester");
  await expect(name).toHaveValue("Example Tester");
  await expect(name).toBeFocused();
  await expect(name).toHaveAttribute("aria-invalid", "false");
  await expect(link).toHaveCount(0);
  await expect(summary.locator('a[href="#contact-email"]')).toBeVisible();
});

test("junk entries show translated errors before submission", async ({
  page,
}) => {
  await page.goto("/contact/");
  test.skip(!testForm, "Form validation runs in the delivery build");
  await page.locator("#contact-name").fill("12345");
  await page.locator("#contact-email").fill("a..b@example.com");
  await page.locator("#contact-service").selectOption("general");
  await page.locator("#contact-preferred").selectOption("email");
  await page.locator("#contact-subject").fill("!!!!");
  await page.locator("#contact-message").fill("asdf".repeat(8));
  await page.getByRole("checkbox").check();
  await page.locator("form button[type=submit]").click();

  // The widget can independently show an outage alert. Count field errors only.
  const errors = page.locator('form .field-error[id^="contact-"]');
  await expect(errors).toHaveCount(4);
  await page.locator("header button.language-switch").click();
  await expect(errors).toHaveText(Array(4).fill(/[\u0980-\u09ff]/));
});

test("direct contact works without JavaScript and any form stays disabled", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });

  try {
    const page = await context.newPage();
    await page.goto("http://127.0.0.1:3100/contact/");

    await expect(page.locator('main a[href^="mailto:"]')).toHaveCount(
      site.email_verified ? 1 : 0,
    );

    if (testForm) {
      await expect(
        page.getByRole("button", { name: "Send fictional test" }),
      ).toBeDisabled();

      await expect(
        page.getByText("JavaScript is needed to send this form.", {
          exact: false,
        }),
      ).toBeVisible();
    } else {
      await expect(page.locator("form")).toHaveCount(0);
    }
  } finally {
    await context.close();
  }
});
