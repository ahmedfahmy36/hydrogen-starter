import type { ContentOf, Entry } from "./fields";
import { PAGES } from "./pages";
import { settings } from "./settings";
import { TEXTS } from "./texts";

export { ITEM_TYPES, PRODUCT_FIELDS } from "./items";
export { PAGES, settings, TEXTS };

type UnionToIntersection<U> = (U extends unknown ? (value: U) => void : never) extends (
  value: infer I,
) => void
  ? I
  : never;

/** All small texts together: `texts.cart.empty`. */
export type Texts = UnionToIntersection<ContentOf<(typeof TEXTS)[keyof typeof TEXTS]>>;
export type Settings = ContentOf<typeof settings>;
export type PageId = keyof typeof PAGES;
export type PageContent<P extends PageId> = ContentOf<(typeof PAGES)[P]>;

/** Every entry an editor sees, in the order of the guide. */
export const ENTRIES: Entry[] = [...Object.values(PAGES), settings, ...Object.values(TEXTS)];
