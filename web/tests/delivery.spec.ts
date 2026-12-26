import { expect, test, type Page } from "@playwright/test";

const challenge = "https://challenges.cloudflare.com/turnstile/v0/api.js**";
const widgetEnabled = process.env.TURNSTILE_SITE_KEY === "ci-widget";

async function fillTestInquiry(page: Page) {
  await page.getByLabel("Name", { exact: true }).fill("Example Tester");
  await page.getByLabel("Email", { exact: true }).fill("tester@example.com");
  await page.getByLabel("Subject / topic").fill("Fictional ticket");

  await page
    .getByLabel("Your inquiry")
    .fill("This is a typed fictional inquiry.");

  await page.getByLabel("Service", { exact: true }).selectOption("general");
  await page.getByRole("checkbox").check();

  if (widgetEnabled) {
    await expect(
      page.getByText(/Verification ready 1|spam check is unavailable/),
    ).toBeVisible();
  }
}

if (process.env.CONTACT_MODE === "test") {
  test.beforeEach(async ({ page }) => {
    await page.route(challenge, (route) =>
      route.fulfill({
        contentType: "text/javascript",
        body: `
          let count = 0;
          window.turnstile = {
            render(target, options) {
              if (options.action !== "inquiry" || options.sitekey !== "ci-widget") throw Error();
              options.callback("fixture-" + ++count);
              target.textContent = "Verification ready " + count;
              return String(count);
            },
            remove() {}
          };
        `,
      }),
    );
  });

  test("a blocked spam check keeps the inquiry local and offers another way to contact us", async ({
    page,
  }) => {
    test.skip(!widgetEnabled, "Runs with the CI widget fixture");
    let submits = 0;
    await page.route(challenge, (route) => route.abort());

    await page.route("**/contact/submit/", async (route) => {
      submits++;
      await route.abort();
    });

    await page.goto("/contact/");
    await fillTestInquiry(page);
    await expect(page.getByText(/spam check is unavailable/)).toBeVisible();
    await page.getByRole("button", { name: "Send fictional test" }).click();

    await expect(page.getByRole("status")).toContainText(
      "Complete the spam check",
    );

    await page.locator("header button.language-switch").click();
    await expect(page.getByRole("status")).toContainText("স্প্যাম");
    expect(submits).toBe(0);
  });

  test("test delivery submits typed data, retries a rate limit once manually and stops after receipt", async ({
    page,
  }) => {
    const attempts: URLSearchParams[] = [];

    await page.route("**/contact/submit/", async (route) => {
      expect(route.request().method()).toBe("POST");
      const data = new URLSearchParams(route.request().postData()!);
      attempts.push(data);

      await route.fulfill(
        attempts.length === 1 ? { status: 429 } : { json: { received: true } },
      );
    });

    await page.goto("/contact/");

    await fillTestInquiry(page);
    const submit = page.getByRole("button", { name: "Send fictional test" });
    const email = page.getByLabel("Email", { exact: true });
    await email.fill("tester@fairanchor.ca");
    await submit.click();

    await expect(page.getByRole("status")).toContainText(
      "ending in @example.com",
    );

    expect(attempts).toHaveLength(0);
    await email.fill("tester@example.com");
    await submit.click();
    await expect(page.getByRole("status")).toContainText("Too many attempts");

    if (widgetEnabled) {
      await expect(page.getByText("Verification ready 2")).toBeVisible();
    }

    await submit.click();

    await expect(page.getByRole("status")).toContainText(
      "Fictional test submitted",
    );

    await expect(
      page.getByRole("button", { name: "Submitted" }),
    ).toBeDisabled();

    expect(attempts).toHaveLength(2);
    expect(attempts[0].get("form-name")).toBe("fairanchor-test");
    expect(attempts[0].get("name")).toBe("Example Tester");
    expect(attempts[0].get("email")).toBe("tester@example.com");
    expect(attempts[0].get("topic")).toBe("Fictional ticket");

    expect(attempts[0].get("message")).toBe(
      "This is a typed fictional inquiry.",
    );

    expect(attempts[0].get("submission_id")).toBeTruthy();

    if (widgetEnabled) {
      expect(attempts[0].get("cf-turnstile-response")).toBe("fixture-1");
      expect(attempts[1].get("cf-turnstile-response")).toBe("fixture-2");

      for (const attempt of attempts) {
        attempt.delete("cf-turnstile-response");
      }
    }

    expect(attempts[0].toString()).toBe(attempts[1].toString());
  });

  test("an unexpected HTML login page cannot be mistaken for a receipt", async ({
    page,
  }) => {
    await page.route("**/contact/submit/", (route) =>
      route.fulfill({ contentType: "text/html", body: "Login" }),
    );

    await page.goto("/contact/");
    await fillTestInquiry(page);
    await page.getByRole("button", { name: "Send fictional test" }).click();

    await expect(page.getByRole("status")).toContainText(
      "could not confirm receipt",
    );

    await expect(
      page.getByRole("button", { name: "Send fictional test" }),
    ).toBeDisabled();

    await expect(page.getByLabel("Service", { exact: true })).toHaveValue(
      "general",
    );
  });
}
