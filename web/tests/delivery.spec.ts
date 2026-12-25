import { expect, test, type Page } from "@playwright/test";

async function fillTestInquiry(page: Page) {
  await page.getByLabel("Name", { exact: true }).fill("Example Tester");
  await page.getByLabel("Email", { exact: true }).fill("tester@example.com");
  await page.getByLabel("Subject / topic").fill("Fictional ticket");
  await page
    .getByLabel("Your inquiry")
    .fill("This is a typed fictional inquiry.");
  await page.getByLabel("Service", { exact: true }).selectOption("general");
  await page.getByRole("checkbox").check();
}

if (process.env.CONTACT_MODE === "test") {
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
