import { getLocalizedHref, getSupportedLocales, type ShopifyLocale } from "@shopify/hydrogen";
import type { MetaDescriptor } from "react-router";

import { i18n } from "~/lib/shop";
import { siteFromMatch } from "~/lib/site";

type PageMeta = {
  matches: readonly ({ loaderData?: unknown } | undefined)[];
  location: { pathname: string };
  title?: string;
  description?: string | null;
  image?: { url: string } | null;
  /** The page's "Google and sharing" fields, which win over the rest. */
  google?: { title: string; description: string; image: { url: string } | null };
  type?: "website" | "product" | "article";
  /** Keep the page out of Google (cart, account, search). */
  hidden?: boolean;
};

const hreflang = ({ language, country }: ShopifyLocale) =>
  `${language.replace(/_.*$/, "").toLowerCase()}-${country}`;

/** A page's title, description, share picture, main address and other languages. */
export function pageMeta(page: PageMeta): MetaDescriptor[] {
  const { root, settings, brand } = siteFromMatch(page.matches[0]);
  const origin = root?.origin ?? "";
  const name = page.title || brand;
  const title = page.google?.title || (name === brand ? brand : `${name} | ${brand}`);
  const description = page.google?.description || page.description?.slice(0, 300);
  const picture = page.google?.image ?? page.image ?? settings.brand.shareImage;
  const address = `${origin}${page.location.pathname.replace(/(.)\/$/, "$1")}`;
  const locales = getSupportedLocales(i18n);

  return [
    { title },
    { property: "og:title", content: title },
    { property: "og:site_name", content: brand },
    { property: "og:type", content: page.type ?? "website" },
    { property: "og:url", content: address },
    { name: "twitter:card", content: picture ? "summary_large_image" : "summary" },
    ...(description
      ? [
          { name: "description", content: description },
          { property: "og:description", content: description },
        ]
      : []),
    ...(picture ? [{ property: "og:image", content: picture.url }] : []),
    ...(page.hidden
      ? [{ name: "robots", content: "noindex" }]
      : [{ tagName: "link", rel: "canonical", href: address }]),
    ...(locales.length > 1 && !page.hidden
      ? locales.map((locale) => ({
          tagName: "link",
          rel: "alternate",
          hrefLang: hreflang(locale),
          href: `${origin}${getLocalizedHref(page.location.pathname, { i18n, locale })}`,
        }))
      : []),
  ];
}
