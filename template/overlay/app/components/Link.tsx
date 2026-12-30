import { useLocale } from "@shopify/hydrogen/react";
import { useCallback } from "react";
import { Link as RouterLink, type LinkProps } from "react-router";

import { isExternal, localizePath } from "~/lib/links";

/** Turns one of the site's paths into the current language's: useLocalize()("/cart"). */
export function useLocalize() {
  const { pathPrefix } = useLocale();
  return useCallback((path: string) => localizePath(path, pathPrefix), [pathPrefix]);
}

/** React Router's Link, kept in the current language. Other websites open in a new tab. */
export function Link({ to, ...props }: LinkProps) {
  const localize = useLocalize();
  if (typeof to !== "string") return <RouterLink to={to} {...props} />;
  if (isExternal(to)) {
    const newTab = to.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {};
    return <RouterLink to={to} {...newTab} {...props} />;
  }
  return <RouterLink to={localize(to)} {...props} />;
}
