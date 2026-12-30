/**
 * The building blocks for editable content.
 *
 * Every field is described once, with the name and help text an editor sees
 * in Shopify. The website, `npm run shopify:setup`, the editor guide and
 * `npm run content:check` all read the same description.
 */

export type FieldKind =
  | "text"
  | "longText"
  | "richText"
  | "toggle"
  | "image"
  | "video"
  | "collection"
  | "collections"
  | "items";

export type Field<K extends FieldKind = FieldKind, I extends ItemType = ItemType> = {
  kind: K;
  /** The field's name in Shopify, after the section's: "Hero – Title". */
  label: string;
  /** Shown under the field: where it appears, ideal length or size. */
  help: string;
  /** The text a new store starts with. */
  en?: string;
  ar?: string;
  /** Words in {braces} the site replaces, and what each one becomes. */
  tokens?: Record<string, string>;
  /** For "items": what the list holds. */
  item?: I;
};

export type Section = { label: string; fields: Record<string, Field> };

export type Entry = {
  /** The metaobject type. Never change it once a store uses it. */
  type: string;
  handle: string;
  /** The entry's name in Shopify: "Page: Home". */
  name: string;
  description: string;
  /** What an empty field does: hides that text, or keeps the built-in one. */
  empty: "hidden" | "default";
  /** The page's address, for the editor guide. */
  path?: string;
  sections: Record<string, Section>;
};

/** Something there can be many of (a question, a card), each its own entry. */
export type ItemType = {
  type: string;
  name: string;
  description: string;
  /** The field used as the entry's title in lists. */
  titleField: string;
  fields: Record<string, Field<"text" | "longText" | "richText" | "image">>;
  /** What a new store starts with. */
  examples: { en: Record<string, string>; ar: Record<string, string> }[];
};

export type ContentImage = {
  url: string;
  altText: string | null;
  width: number | null;
  height: number | null;
};
export type ContentVideo = {
  sources: { url: string; mimeType: string }[];
  poster: string | null;
};

type ItemValue<I extends ItemType> = { id: string } & {
  [F in keyof I["fields"]]: I["fields"][F]["kind"] extends "image" ? ContentImage | null : string;
};

type FieldValue<F> =
  F extends Field<infer K, infer I>
    ? K extends "toggle"
      ? boolean
      : K extends "image"
        ? ContentImage | null
        : K extends "video"
          ? ContentVideo | null
          : K extends "collection"
            ? string | null
            : K extends "collections"
              ? string[]
              : K extends "items"
                ? ItemValue<I>[]
                : string
    : never;

/** The values of an entry, as components read them: `home.hero.title`. */
export type ContentOf<E extends Entry> = E extends Entry
  ? {
      [S in keyof E["sections"]]: {
        [F in keyof E["sections"][S]["fields"]]: FieldValue<E["sections"][S]["fields"][F]>;
      };
    }
  : never;

type Texts = { en?: string; ar?: string; tokens?: Record<string, string> };

/** One line of text. */
export const text = (label: string, help: string, texts: Texts = {}): Field<"text"> => ({
  kind: "text",
  label,
  help,
  ...texts,
});
/** Text of several lines. */
export const longText = (label: string, help: string, texts: Texts = {}): Field<"longText"> => ({
  kind: "longText",
  label,
  help,
  ...texts,
});
/** Text with bold, links, headings and lists. */
export const richText = (label: string, help: string): Field<"richText"> => ({
  kind: "richText",
  label,
  help,
});
/** A true / false switch, on until an editor turns it off. */
export const show = (what: string): Field<"toggle"> => ({
  kind: "toggle",
  label: "Show this section",
  help: `Choose False to hide ${what}. Nothing you wrote is lost.`,
});
export const image = (label: string, help: string): Field<"image"> => ({
  kind: "image",
  label,
  help,
});
export const video = (label: string, help: string): Field<"video"> => ({
  kind: "video",
  label,
  help,
});
/** A link to a page of the site or to another website. */
export const link = (label: string, what: string, en?: string): Field<"text"> => ({
  kind: "text",
  label,
  help: `Where ${what} goes: a page of this site, e.g. /collections/all, or a full address starting with https://`,
  en,
});
export const collection = (label: string, help: string): Field<"collection"> => ({
  kind: "collection",
  label,
  help,
});
export const collections = (label: string, help: string): Field<"collections"> => ({
  kind: "collections",
  label,
  help,
});
export const items = <const I extends ItemType>(
  label: string,
  help: string,
  item: I,
): Field<"items", I> => ({ kind: "items", label, help, item });

export const itemType = <const I extends ItemType>(item: I): I => item;
export const entry = <const E extends Entry>(definition: E): E => definition;

const google = {
  label: "Google and sharing",
  fields: {
    title: text(
      "Title",
      "The blue title in Google and the browser tab (50–60 characters). Empty: the page's own title.",
    ),
    description: longText(
      "Description",
      "The grey text under the title in Google (120–155 characters).",
    ),
    image: image(
      "Share picture",
      "Shown when this page is shared on WhatsApp, Facebook… (1200 × 630). Empty: the one in Site settings.",
    ),
  },
};

/** A page of the site: its sections, plus its Google fields at the end. */
export function page<const S extends Record<string, Section>>(definition: {
  type: string;
  handle: string;
  name: string;
  path: string;
  description: string;
  sections: S;
}) {
  return {
    ...definition,
    empty: "hidden" as const,
    sections: { ...definition.sections, google } as S & { google: typeof google },
  };
}

/** `Field` name in Shopify: "Hero – Title". */
export const fieldName = (section: Section, field: Field) => `${section.label} – ${field.label}`;
/** Field key in Shopify: "hero_title". */
export const fieldKey = (section: string, field: string) =>
  `${section}_${field}`.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);
/** Help text in Shopify, with what the {words} mean. */
export const fieldHelp = (field: Field) => {
  const tokens = Object.entries(field.tokens ?? {});
  if (tokens.length === 0) return field.help;
  return `${field.help} Keep ${tokens.map(([name, becomes]) => `{${name}} (becomes ${becomes})`).join(" and ")}.`;
};

/** Every field of an entry, in the order of the page. */
export const fieldsOf = (definition: Entry) =>
  Object.entries(definition.sections).flatMap(([sectionId, section]) =>
    Object.entries(section.fields).map(([fieldId, field]) => ({
      sectionId,
      fieldId,
      field,
      key: fieldKey(sectionId, fieldId),
      name: fieldName(section, field),
      help: fieldHelp(field),
    })),
  );
