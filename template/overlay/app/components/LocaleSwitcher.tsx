import { getLocalizedHref, getSupportedLocales, isSameLocale } from "@shopify/hydrogen";
import { useLocale } from "@shopify/hydrogen/react";
import { useLocation } from "react-router";

import { i18n } from "~/lib/shop";
import { useTexts } from "~/lib/site";
import type { SiteLocale } from "~/site.config";

/** Links to this page in the site's other languages or countries. */
export function LocaleSwitcher() {
  const current = useLocale();
  const location = useLocation();
  const texts = useTexts();
  const locales = getSupportedLocales(i18n) as unknown as SiteLocale[];
  if (locales.length < 2) return null;

  return (
    <nav aria-label={texts.nav.language}>
      <ul role="list" className="flex flex-wrap gap-x-4">
        {locales.map((locale) => (
          <li key={`${locale.language}-${locale.country}`}>
            {/* A plain <a>: prices and cart belong to one language per page load. */}
            <a
              href={getLocalizedHref(`${location.pathname}${location.search}`, { i18n, locale })}
              lang={locale.language.toLowerCase()}
              aria-current={isSameLocale(locale, current) ? "true" : undefined}
              className="min-h-touch-target text-on-surface-secondary aria-[current]:text-on-surface inline-flex items-center text-sm no-underline aria-[current]:font-medium"
            >
              {locale.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
