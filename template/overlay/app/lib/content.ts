import { Cache, gql } from "@shopify/hydrogen";

import {
  PAGES,
  settings as settingsEntry,
  TEXTS,
  type PageContent,
  type PageId,
  type Settings,
  type Texts,
} from "~/content";
import { fieldKey, type ContentOf, type Entry, type Field, type ItemType } from "~/content/fields";
import type { RequestStorefrontClient } from "~/lib/storefront";

/**
 * Reads the entries editors fill in (Shopify → Content → Metaobjects) into
 * the shapes components use. Until an entry exists, its built-in texts show.
 */

const ENTRY_QUERY = gql(`
  query ContentEntry(
    $type: String!
    $handle: String!
    $country: CountryCode
    $language: LanguageCode
  ) @inContext(country: $country, language: $language) {
    metaobject(handle: { type: $type, handle: $handle }) {
      fields {
        key
        value
        reference {
          __typename
          ... on MediaImage {
            image {
              url
              altText
              width
              height
            }
          }
          ... on Video {
            previewImage {
              url
            }
            sources {
              url
              mimeType
            }
          }
          ... on GenericFile {
            url
          }
          ... on Collection {
            id
            handle
          }
        }
        references(first: 50) {
          nodes {
            __typename
            ... on Collection {
              id
              handle
            }
            ... on Metaobject {
              id
              fields {
                key
                value
                reference {
                  __typename
                  ... on MediaImage {
                    image {
                      url
                      altText
                      width
                      height
                    }
                  }
                }
              }
            }
          }
        }
      }
    }
  }
`);

/** The small texts in one request. Its names are those of TEXTS (app/content/texts.ts). */
const TEXTS_QUERY = gql(`
  query SiteTexts(
    $general: MetaobjectHandleInput!
    $product: MetaobjectHandleInput!
    $cart: MetaobjectHandleInput!
    $browse: MetaobjectHandleInput!
    $account: MetaobjectHandleInput!
    $country: CountryCode
    $language: LanguageCode
  ) @inContext(country: $country, language: $language) {
    general: metaobject(handle: $general) {
      fields {
        key
        value
      }
    }
    product: metaobject(handle: $product) {
      fields {
        key
        value
      }
    }
    cart: metaobject(handle: $cart) {
      fields {
        key
        value
      }
    }
    browse: metaobject(handle: $browse) {
      fields {
        key
        value
      }
    }
    account: metaobject(handle: $account) {
      fields {
        key
        value
      }
    }
  }
`);

type Reference = {
  __typename?: string;
  id?: string;
  handle?: string;
  url?: string | null;
  image?: {
    url: string;
    altText?: string | null;
    width?: number | null;
    height?: number | null;
  } | null;
  previewImage?: { url: string } | null;
  sources?: { url: string; mimeType: string }[];
  fields?: StoredField[];
};
export type StoredField = {
  key: string;
  value?: string | null;
  reference?: Reference | null;
  references?: { nodes: Reference[] } | null;
};

export type Language = "en" | "ar";
export const contentLanguage = (language: string): Language => (language === "AR" ? "ar" : "en");

const toImage = (reference: Reference | null | undefined) => {
  if (reference?.image) {
    const { url, altText = null, width = null, height = null } = reference.image;
    return { url, altText, width, height };
  }
  // An SVG or icon uploaded as a plain file.
  return reference?.url ? { url: reference.url, altText: null, width: null, height: null } : null;
};

const exampleItems = (item: ItemType, language: Language) =>
  item.examples.map((example, index) => ({
    ...Object.fromEntries(
      Object.entries(item.fields).map(([id, field]) => [id, field.kind === "image" ? null : ""]),
    ),
    ...example[language],
    id: `example-${index}`,
  }));

const storedItems = (item: ItemType, nodes: Reference[]) =>
  nodes.map((node) => {
    const stored = new Map(node.fields?.map((field) => [field.key, field]));
    return {
      id: node.id ?? "",
      ...Object.fromEntries(
        Object.entries(item.fields).map(([id, field]) => {
          const value = stored.get(id);
          return [id, field.kind === "image" ? toImage(value?.reference) : (value?.value ?? "")];
        }),
      ),
    };
  });

function builtInValue(field: Field, language: Language) {
  switch (field.kind) {
    case "toggle":
      return true;
    case "image":
    case "video":
    case "collection":
      return null;
    case "collections":
      return [];
    case "items":
      return field.item ? exampleItems(field.item, language) : [];
    default:
      return field[language] ?? field.en ?? "";
  }
}

function storedValue(field: Field, stored: StoredField | undefined) {
  switch (field.kind) {
    case "toggle":
      return stored?.value !== "false";
    case "image":
      return toImage(stored?.reference);
    case "video": {
      const reference = stored?.reference;
      return reference?.sources?.length
        ? { sources: reference.sources, poster: reference.previewImage?.url ?? null }
        : null;
    }
    case "collection":
      return stored?.reference?.handle ?? null;
    case "collections":
      return stored?.references?.nodes.flatMap(({ id }) => id ?? []) ?? [];
    case "items":
      return field.item ? storedItems(field.item, stored?.references?.nodes ?? []) : [];
    default:
      return stored?.value?.trim() ?? "";
  }
}

/** Turns an entry's stored fields into its content. No fields: not set up yet. */
export function toContent<E extends Entry>(
  definition: E,
  fields: StoredField[] | null,
  language: Language,
): ContentOf<E> {
  const stored = fields && new Map(fields.map((field) => [field.key, field]));
  return Object.fromEntries(
    Object.entries(definition.sections).map(([sectionId, section]) => [
      sectionId,
      Object.fromEntries(
        Object.entries(section.fields).map(([fieldId, field]) => {
          const builtIn = () => builtInValue(field, language);
          if (!stored) return [fieldId, builtIn()];
          const value = storedValue(field, stored.get(fieldKey(sectionId, fieldId)));
          return [fieldId, value === "" && definition.empty === "default" ? builtIn() : value];
        }),
      ),
    ]),
  ) as ContentOf<E>;
}

async function loadEntry<E extends Entry>(client: RequestStorefrontClient, definition: E) {
  const language = contentLanguage(client.locale.language);
  try {
    const { data, errors } = await client.graphql(ENTRY_QUERY, {
      variables: { type: definition.type, handle: definition.handle },
      cache: Cache.short(),
    });
    if (errors) console.error(`Content "${definition.name}":`, errors[0]?.message);
    const fields = data?.metaobject?.fields as StoredField[] | undefined;
    return toContent(definition, fields ?? null, language);
  } catch (error) {
    // The page still works with its built-in texts.
    console.error(`Content "${definition.name}":`, error);
    return toContent(definition, null, language);
  }
}

/** One page's content: `(await loadPage(client, "home")).hero.title`. */
export const loadPage = <P extends PageId>(
  client: RequestStorefrontClient,
  page: P,
): Promise<PageContent<P>> => loadEntry(client, PAGES[page]) as Promise<PageContent<P>>;

type TextsId = keyof typeof TEXTS;
const TEXTS_IDS = Object.keys(TEXTS) as TextsId[];

async function loadTexts(client: RequestStorefrontClient): Promise<Texts> {
  const handleOf = (id: TextsId) => ({ type: TEXTS[id].type, handle: TEXTS[id].handle });
  let stored: Partial<Record<TextsId, { fields: StoredField[] } | null>> = {};
  try {
    const { data, errors } = await client.graphql(TEXTS_QUERY, {
      variables: {
        general: handleOf("general"),
        product: handleOf("product"),
        cart: handleOf("cart"),
        browse: handleOf("browse"),
        account: handleOf("account"),
      },
      cache: Cache.short(),
    });
    if (errors) console.error("Small texts:", errors[0]?.message);
    stored = data ?? {};
  } catch (error) {
    console.error("Small texts:", error);
  }
  const language = contentLanguage(client.locale.language);
  return Object.assign(
    {},
    ...TEXTS_IDS.map((id) => toContent(TEXTS[id] as Entry, stored[id]?.fields ?? null, language)),
  ) as Texts;
}

/** What every page needs: site settings and all small texts. */
export async function loadSiteContent(client: RequestStorefrontClient) {
  const [settings, texts] = await Promise.all([
    loadEntry(client, settingsEntry),
    loadTexts(client),
  ]);
  return { settings, texts };
}

export function builtInSiteContent(language: Language): { settings: Settings; texts: Texts } {
  return {
    settings: toContent(settingsEntry, null, language),
    texts: Object.assign(
      {},
      ...Object.values(TEXTS).map((definition) => toContent(definition as Entry, null, language)),
    ) as Texts,
  };
}

/** Puts values into a text's {words}. */
export const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (word, name: string) => String(values[name] ?? word));
