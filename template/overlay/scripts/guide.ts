import { ENTRIES, ITEM_TYPES, PRODUCT_FIELDS } from "~/content";
import { fieldHelp, fieldsOf, type Entry, type Field, type FieldKind } from "~/content/fields";
import { otherLocales } from "~/site.config";

const KINDS: Record<FieldKind, string> = {
  text: "One line",
  longText: "Text",
  richText: "Formatted text",
  toggle: "True / False",
  image: "Picture",
  video: "Video",
  collection: "Collection",
  collections: "Collections",
  items: "List",
};

const cell = (value: string) => value.replaceAll("|", "\\|").replaceAll("\n", " ");
const table = (rows: { label: string; field: Field; help: string }[]) =>
  [
    "| Field | What to put | Kind |",
    "| --- | --- | --- |",
    ...rows.map(
      ({ label, field, help }) => `| ${cell(label)} | ${cell(help)} | ${KINDS[field.kind]} |`,
    ),
  ].join("\n");

const entryGuide = (entry: Entry) =>
  [
    `### ${entry.name}`,
    `${entry.description}${entry.path ? ` Address: \`${entry.path}\`.` : ""}`,
    table(fieldsOf(entry).map(({ name, field, help }) => ({ label: name, field, help }))),
  ].join("\n\n");

/** The guide for whoever edits the store, written from app/content. */
export function editorGuide(): string {
  const pages = ENTRIES.filter(({ path }) => path);
  const texts = ENTRIES.filter(({ empty }) => empty === "default");
  const settings = ENTRIES.filter((entry) => !pages.includes(entry) && !texts.includes(entry));

  return `${[
    "# Editing the website in Shopify",
    "<!-- Written by `npm run content:guide` from app/content. Don't edit it by hand. -->",
    "Everything visitors read or see is edited in the Shopify admin. A change shows on the site within a minute or so.",
    "## Where to go",
    [
      "| To change… | Open… |",
      "| --- | --- |",
      ...pages.map(
        ({ name }) =>
          `| ${name.replace("Page: ", "The ")} page | Content → Metaobjects → **${name}** |`,
      ),
      ...settings.map(
        ({ name, description }) =>
          `| ${cell(description.replace(/\.$/, ""))} | Content → Metaobjects → **${name}** |`,
      ),
      "| A button, label or small message | Content → Metaobjects → **Texts: …** |",
      "| Products, prices, photos, stock | Products |",
      "| Collections | Products → Collections |",
      "| The header menu | Content → Menus → **Main menu** |",
      "| The footer links | Content → Menus → **Footer menu** |",
      "| Any other page (size guide, terms…) | Online Store → Pages. Its address is `/pages/its-handle` |",
      "| Blog posts | Content → Blog posts |",
      "| Privacy, refund, shipping, terms | Settings → Policies |",
      "| The cookie banner | Settings → Customer privacy |",
      "| Messages from the Contact page | Content → Metaobjects → **Contact message** |",
      "| Newsletter subscribers | Customers, filter: Email subscription is Subscribed |",
    ].join("\n"),
    "## Good to know",
    [
      "- Fields are named **Section – What it is** and follow the page from top to bottom.",
      "- In a **Page** or in **Site settings**, an empty field hides that part. In **Texts**, an empty field shows the built-in text.",
      "- To hide a whole section without losing its texts, set its **Show this section** to False.",
      "- Words in {braces} are filled in by the site. Keep them as they are.",
      "- Describe each picture in its *alt text* (Content → Files → the picture): Google and blind visitors rely on it.",
      ...(otherLocales.length > 0
        ? [
            "- To translate an entry: open it, then **⋯ → Localize** (the Translate & Adapt app). A text without a translation shows in the main language.",
          ]
        : []),
    ].join("\n"),
    "## Pages",
    ...pages.map(entryGuide),
    "## Lists",
    "Each question or card is its own entry. Add or reorder them in the list field of the page that shows them.",
    ...ITEM_TYPES.map((item) =>
      [
        `### ${item.name}`,
        item.description,
        table(
          Object.values(item.fields).map((field) => ({
            label: field.label,
            field,
            help: fieldHelp(field),
          })),
        ),
      ].join("\n\n"),
    ),
    "## Every page",
    ...settings.map(entryGuide),
    "## Products",
    "Extra fields at the bottom of each product, under **Metafields**.",
    table(
      Object.values(PRODUCT_FIELDS).map((field) => ({
        label: field.label,
        field,
        help: fieldHelp(field),
      })),
    ),
    "## Small texts",
    ...texts.map(entryGuide),
  ].join("\n\n")}\n`;
}
