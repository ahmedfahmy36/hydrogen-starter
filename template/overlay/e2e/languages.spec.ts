import { expect, test } from "@playwright/test";

import { otherLocales } from "~/site.config";

import { open, PRODUCT, ready } from "./site";

for (const { language, country, label, pathSegment } of otherLocales) {
  const prefix = `/${pathSegment ?? `${language}-${country}`.toLowerCase()}`;

  test(`${label}: right direction, and links stay in the language`, async ({ page }) => {
    await open(page, prefix);
    await expect(page.locator("html")).toHaveAttribute("dir", language === "AR" ? "rtl" : "ltr");
    const addresses = await page
      .locator('main a[href^="/"], footer a[href^="/"]:not([lang])')
      .evaluateAll((links) => links.map((link) => link.getAttribute("href") ?? ""));
    expect(addresses.length).toBeGreaterThan(0);
    expect(addresses.filter((address) => !address.startsWith(prefix))).toEqual([]);
  });

  test(`${label}: the switcher keeps the page, and the cart works`, async ({ page }) => {
    await open(page, PRODUCT);
    await page.locator("footer").getByRole("link", { name: label, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`${prefix}${PRODUCT}`));
    await ready(page);
    await page.locator('main form button[type="submit"]:not([aria-label])').first().click();
    await expect(page.getByTestId("cart-drawer").getByTestId("cart-line")).toHaveCount(1);
  });
}
