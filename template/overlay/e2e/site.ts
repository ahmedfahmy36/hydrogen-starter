import type { Page } from "@playwright/test";

import { PAGES } from "~/content";
import { builtInSiteContent, contentLanguage, toContent } from "~/lib/content";
import { defaultLocale } from "~/site.config";

const language = contentLanguage(defaultLocale.language);

/** The texts the demo store shows: those of app/content. */
export const { settings, texts } = builtInSiteContent(language);
export const contact = toContent(PAGES.contact, null, language);
export const faq = toContent(PAGES.faq, null, language);

/** A product of mock.shop with stock. */
export const PRODUCT = "/products/men-t-shirt";

/** Waits for React to take over the whole page, so clicks do something. */
export const ready = (page: Page) =>
  page.waitForFunction(() => {
    const controls = [...document.querySelectorAll("header a, main a, main select, footer a")];
    return (
      controls.length > 0 &&
      controls.every((control) => Object.keys(control).some((key) => key.startsWith("__react")))
    );
  });

/** Opens a page and waits until its buttons work. */
export async function open(page: Page, path: string) {
  await page.goto(path);
  await ready(page);
}
