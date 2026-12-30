import { expect, test } from "@playwright/test";

import { open, PRODUCT, texts } from "./site";

/** "Remove {product}" with any product. */
const named = (text: string) =>
  new RegExp(
    text
      .split(/\{\w+\}/)
      .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
      .join(".+"),
  );

test("adds a product, changes its quantity and removes it", async ({ page }) => {
  await open(page, PRODUCT);
  await page.getByRole("button", { name: texts.product.add, exact: true }).click();

  const cart = page.getByTestId("cart-drawer");
  const line = cart.getByTestId("cart-line");
  await expect(cart).toBeVisible();
  await expect(line).toHaveCount(1);
  await expect(cart.getByRole("link", { name: texts.cart.checkout })).toHaveAttribute(
    "href",
    /^https/,
  );

  const quantity = line.getByLabel(texts.product.quantity, { exact: true });
  await line.getByRole("button", { name: named(texts.cart.more) }).click();
  await expect(quantity).toHaveValue("2");

  await line.getByRole("button", { name: named(texts.cart.remove) }).click();
  await expect(cart.getByText(texts.cart.empty)).toBeVisible();
});

test("suggests products while typing and opens the results", async ({ page }) => {
  await open(page, "/");
  await page.getByTestId("search-trigger").click();
  const search = page.getByTestId("search-drawer");
  const box = search.getByLabel(texts.search.label);
  await box.fill("shirt");
  await expect(search.locator('a[href*="/products/"]').first()).toBeVisible();
  await box.press("Enter");
  await expect(page).toHaveURL(/\/search\?.*q=shirt/);
  await expect(page.locator('main a[href*="/products/"]').first()).toBeVisible();
});

test("sorts a collection and loads more products", async ({ page, isMobile }) => {
  await open(page, "/collections/men");
  if (!isMobile) {
    await page.locator("#sort-by").selectOption({ label: texts.sort.priceUp });
    await expect(page).toHaveURL(/sort_by=price-ascending/);
  }
  await open(page, "/collections/all");
  const products = page.locator('main h3, main a[href*="/products/"]');
  const before = await products.count();
  await page.getByText(texts.common.loadMore, { exact: true }).click();
  await expect.poll(() => products.count()).toBeGreaterThan(before);
});

test("keeps the wishlist after a reload", async ({ page }) => {
  await open(page, PRODUCT);
  const heart = page.getByTestId("wishlist-button").first();
  await heart.click();
  await expect(heart).toHaveAttribute("aria-pressed", "true");
  await open(page, "/wishlist");
  await expect(page.locator('main a[href*="/products/men-t-shirt"]').first()).toBeVisible();
  await page.getByTestId("wishlist-button").first().click();
  await expect(page.locator('main a[href*="/products/men-t-shirt"]')).toHaveCount(0);
});

test("the phone menu leads to the pages of the menu", async ({ page, isMobile }) => {
  test.skip(!isMobile, "phones only");
  await open(page, "/");
  await page.getByTestId("nav-trigger").click();
  const menu = page.getByTestId("mobile-nav");
  await expect(menu).toBeVisible();
  await menu.locator('nav a[href^="/"]').first().click();
  await expect(page).not.toHaveURL(/:\d+\/$/);
  await expect(menu).toBeHidden();
});
