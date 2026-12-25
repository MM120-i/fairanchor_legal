import { expect, test } from "@playwright/test";
import { fictionalContact } from "../src/lib/contact-validation";

if (process.env.CONTACT_MODE === "test") {
  test("test delivery uses fixed data, retries a rate limit once manually and stops after receipt", async ({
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

    await expect(page.getByLabel("Email", { exact: true })).toHaveValue(
      fictionalContact.email,
    );

    await expect(page.getByLabel("Your inquiry")).toHaveAttribute(
      "readonly",
      "",
    );

    await page.getByLabel("Service", { exact: true }).selectOption("general");
    await page.getByRole("checkbox").check();
    const submit = page.getByRole("button", { name: "Send fictional test" });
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
    expect(attempts[0].get("message")).toBe(fictionalContact.message);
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
    await page.getByLabel("Service", { exact: true }).selectOption("general");
    await page.getByRole("checkbox").check();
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
