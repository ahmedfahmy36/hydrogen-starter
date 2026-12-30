import type { ShopifyLocale } from "@shopify/hydrogen";

/**
 * The few settings that belong to code, not to the Shopify admin.
 * Everything a visitor reads or sees is edited in Shopify (see app/content).
 */

export type SiteLocale = ShopifyLocale & {
  /** Shown in the language / country switcher. */
  label: string;
  /** The URL prefix without slashes. Default: language-country, e.g. "ar-ae". */
  pathSegment?: string;
};

/** Served without a prefix ("/"). */
export const defaultLocale: SiteLocale = { language: "EN", country: "US", label: "English" };

/** Served under a prefix ("/ar-ae"). Empty: one language, no switcher. */
export const otherLocales: SiteLocale[] = [];

/** Admin API version, same quarter as the installed Hydrogen. */
export const ADMIN_API_VERSION = "2026-10";

/** Blog shown in the default menu links. */
export const DEFAULT_BLOG_HANDLE = "news";
