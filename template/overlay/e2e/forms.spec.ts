import { expect, test } from "@playwright/test";

import { contact, faq, open, settings, texts } from "./site";

// On the demo store nothing is saved or emailed: these check the form itself.
test("the contact form explains what is missing, then sends", async ({ page }) => {
  await open(page, "/pages/contact");
  const form = page.locator("main form");
  await form.locator('button[type="submit"]').click();
  await expect(form.getByText(texts.forms.required).first()).toBeVisible();

  await form.locator('[name="name"]').fill("Test");
  await form.locator('[name="email"]').fill("not-an-email");
  await form.locator('[name="message"]').fill("Hello");
  await form.locator('button[type="submit"]').click();
  await expect(form.getByText(texts.forms.invalidEmail)).toBeVisible();

  await form.locator('[name="email"]').fill("test@example.com");
  await form.locator('button[type="submit"]').click();
  await expect(page.locator("main").getByRole("status")).toContainText(contact.form.success);
});

test("the newsletter thanks a new subscriber", async ({ page }) => {
  await open(page, "/");
  const form = page.locator("footer form");
  await form.locator('[name="email"]').fill("test@example.com");
  await form.locator('button[type="submit"]').click();
  await expect(page.locator("footer").getByRole("status")).toHaveText(settings.newsletter.success);
});

test("an FAQ answer opens", async ({ page }) => {
  await open(page, "/pages/faq");
  const [first] = faq.list.questions;
  const answer = page.getByText(first?.answer ?? "", { exact: true });
  await expect(answer).toBeHidden();
  await page.getByText(first?.question ?? "", { exact: true }).click();
  await expect(answer).toBeVisible();
});
