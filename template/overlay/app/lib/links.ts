/** Adds the language prefix to one of the site's own paths. */
export function localizePath(path: string, pathPrefix: string): string {
  if (!pathPrefix || !path.startsWith("/") || path.startsWith("//")) return path;
  if (
    path === pathPrefix ||
    (/^[/?#]/.test(path.slice(pathPrefix.length)) && path.startsWith(pathPrefix))
  )
    return path;
  return path === "/" ? pathPrefix : `${pathPrefix}${path}`;
}

/** "ar" or "en-ae" at the start of an Online Store address. */
const ONLINE_STORE_LANGUAGE = /^\/[a-z]{2}(-[a-z]{2})?(?=\/|$)/i;

/** A Shopify menu address as a path of this site; other websites stay as they are. */
export function menuPath(address: string, storeHosts: readonly string[]): string {
  if (!address.startsWith("http")) return address;
  const url = new URL(address);
  if (!storeHosts.includes(url.hostname)) return address;
  return `${url.pathname.replace(ONLINE_STORE_LANGUAGE, "") || "/"}${url.search}${url.hash}`;
}

export const isExternal = (address: string) => /^(https?:|mailto:|tel:|\/\/)/.test(address);

/** Keeps digits only: "+971 50 123" → "97150123". */
export const digits = (phone: string) => phone.replace(/\D/g, "");
