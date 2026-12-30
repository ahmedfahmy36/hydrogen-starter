import { useLocale } from "@shopify/hydrogen/react";
import { useCallback } from "react";
import { useRouteLoaderData } from "react-router";

import type { Settings, Texts } from "~/content";
import { builtInSiteContent, contentLanguage } from "~/lib/content";
import { formatPrice, moneyLocale } from "~/lib/money";
import type { loader as rootLoader } from "~/root";

type SiteContent = { settings: Settings; texts: Texts };

/** Site settings and small texts, on any page. */
export function useSite(): SiteContent {
  const root = useRouteLoaderData<typeof rootLoader>("root");
  return root?.content ?? builtInSiteContent("en");
}

/** The site's small texts: `useTexts().cart.empty`. */
export const useTexts = () => useSite().texts;

/** Formats a price for the current language. */
export function usePrice() {
  const { language } = useLocale();
  return useCallback(
    (money: Parameters<typeof formatPrice>[0]) => formatPrice(money, moneyLocale(language)),
    [language],
  );
}

type RootMatch = { loaderData?: unknown } | null | undefined;
type RootData = Awaited<ReturnType<typeof rootLoader>>;

/** The same content inside a route's `meta` function: `siteFromMatch(matches[0])`. */
export function siteFromMatch(match: RootMatch) {
  const root = match?.loaderData as RootData | undefined;
  return {
    root,
    ...(root?.content ?? builtInSiteContent(contentLanguage("EN"))),
    brand: root?.brand ?? "",
  };
}
