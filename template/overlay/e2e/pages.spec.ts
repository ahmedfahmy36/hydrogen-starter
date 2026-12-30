import { expect, test } from "@playwright/test";

import { open, PRODUCT, texts } from "./site";

const PAGES = [
  "/",
  "/collections",
  "/collections/all",
  "/collections/men",
  PRODUCT,
  "/search?q=shirt",
  "/cart",
  "/wishlist",
  "/account",
  "/pages/about",
  "/pages/contact",
  "/pages/faq",
];

for (const path of PAGES) {
  test(`${path} opens without errors`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    await open(page, path);

    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("main")).toBeVisible();
    await expect(page.locator("footer")).toBeVisible();
    await expect(page).toHaveTitle(/\S/);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, "the page must not scroll sideways").toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });
}

for (const path of ["/not-a-page", "/products/not-a-product", "/pages/not-a-page", "/xx-yy"]) {
  test(`${path} answers 404 inside the site`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(404);
    await expect(page.locator("h1")).toHaveText(texts.errors.notFoundTitle);
    await expect(page.locator("header")).toBeVisible();
    await expect(page.locator("footer")).toBeVisible();
  });
}

test("search engines get a sitemap and robots.txt", async ({ request }) => {
  const sitemap = await request.get("/sitemap.xml");
  expect(await sitemap.text()).toContain("/sitemap-products.xml");
  const robots = await request.get("/robots.txt");
  expect(await robots.text()).toContain("Sitemap:");
});

test("a product has its own title, share picture and price for Google", async ({ page }) => {
  await page.goto(PRODUCT);
  const name = await page.locator("h1").innerText();
  await expect(page).toHaveTitle(new RegExp(name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")));
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /^https/);
  const data = await page.locator('script[type="application/ld+json"]').allTextContents();
  expect(data.join()).toContain('"Product"');
});
