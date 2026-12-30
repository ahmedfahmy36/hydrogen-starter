import { ENTRIES, ITEM_TYPES, PRODUCT_FIELDS } from "~/content";
import {
  fieldHelp,
  fieldsOf,
  type Entry,
  type Field,
  type FieldKind,
  type ItemType,
} from "~/content/fields";
import { adminGraphql, adminMutation } from "~/lib/admin-api.server";
import { contentLanguage, type Language } from "~/lib/content";
import { CONTACT_MESSAGE_TYPE } from "~/lib/forms.server";
import { defaultLocale, otherLocales } from "~/site.config";

/**
 * Puts the content fields of app/content into a Shopify store.
 *
 * Safe to run again: names, help texts and order are corrected and new fields
 * added. Nothing is deleted, and what an editor wrote is never overwritten.
 */

type AdminEnv = Parameters<typeof adminGraphql>[0];
type Options = {
  env: AdminEnv;
  dryRun?: boolean;
  log?: (line: string) => void;
  /** The site's languages, the main one first. */
  languages?: Language[];
};
type Validation = { name: string; value: string };
type FieldDefinition = {
  key: string;
  name: string;
  description: string;
  type: string;
  validations?: Validation[];
};
type Definition = {
  type: string;
  name: string;
  description: string;
  displayNameKey?: string;
  storefront?: "PUBLIC_READ" | "NONE";
  fields: FieldDefinition[];
};
type StoredDefinition = {
  id: string;
  name: string;
  description: string | null;
  fieldDefinitions: {
    key: string;
    name: string;
    description: string | null;
    type: { name: string };
  }[];
};

const SHOPIFY_TYPES: Record<FieldKind, string> = {
  text: "single_line_text_field",
  longText: "multi_line_text_field",
  richText: "rich_text_field",
  toggle: "boolean",
  image: "file_reference",
  video: "file_reference",
  collection: "collection_reference",
  collections: "list.collection_reference",
  items: "list.metaobject_reference",
};
const FILE_TYPES: Partial<Record<FieldKind, string>> = { image: "Image", video: "Video" };

const contactMessage: Definition = {
  type: CONTACT_MESSAGE_TYPE,
  name: "Contact message",
  description: "Messages sent from the Contact page. Only visible here, never on the site.",
  displayNameKey: "name",
  storefront: "NONE",
  fields: [
    { key: "name", name: "Name", description: "Who wrote.", type: SHOPIFY_TYPES.text },
    { key: "email", name: "Email", description: "Where to answer.", type: SHOPIFY_TYPES.text },
    {
      key: "message",
      name: "Message",
      description: "What they wrote.",
      type: SHOPIFY_TYPES.longText,
    },
    {
      key: "language",
      name: "Language",
      description: "The language they were using on the site.",
      type: SHOPIFY_TYPES.text,
    },
    { key: "received", name: "Received", description: "When it was sent.", type: "date_time" },
  ],
};

export const siteLanguages = (): Language[] => [
  ...new Set([defaultLocale, ...otherLocales].map(({ language }) => contentLanguage(language))),
];

export async function setUpStore({
  env,
  dryRun = false,
  log = console.log,
  languages = siteLanguages(),
}: Options) {
  const [mainLanguage = "en", ...translations] = languages;
  const definitionIds = new Map<string, string>();
  /** Things only a person can fix. */
  const notes: string[] = [];
  const say = (done: string, planned: string, what: string) =>
    log(`${dryRun ? planned : done} ${what}`);

  const toDefinition = (key: string, name: string, help: string, field: Field): FieldDefinition => {
    const fileType = FILE_TYPES[field.kind];
    const itemId = field.item && definitionIds.get(field.item.type);
    return {
      key,
      name,
      description: help,
      type: SHOPIFY_TYPES[field.kind],
      ...(fileType && {
        validations: [{ name: "file_type_options", value: JSON.stringify([fileType]) }],
      }),
      ...(itemId && { validations: [{ name: "metaobject_definition_id", value: itemId }] }),
    };
  };

  /** Creates or corrects a type. Returns the keys of the fields it added to an existing one. */
  async function setUpDefinition(definition: Definition): Promise<string[]> {
    const { type, name, description, displayNameKey, fields } = definition;
    const { metaobjectDefinitionByType: stored } = await adminGraphql<{
      metaobjectDefinitionByType: StoredDefinition | null;
    }>(
      env,
      `query Definition($type: String!) {
        metaobjectDefinitionByType(type: $type) {
          id
          name
          description
          fieldDefinitions { key name description type { name } }
        }
      }`,
      { type },
    );

    if (!stored) {
      say("Created", "Would create", `"${name}" (${fields.length} fields)`);
      if (dryRun) return [];
      const storefront = definition.storefront ?? "PUBLIC_READ";
      const { metaobjectDefinition } = await adminMutation<{
        metaobjectDefinition: { id: string };
      }>(
        env,
        `mutation CreateDefinition($definition: MetaobjectDefinitionCreateInput!) {
          metaobjectDefinitionCreate(definition: $definition) {
            metaobjectDefinition { id }
            userErrors { field message }
          }
        }`,
        {
          definition: {
            type,
            name,
            description,
            displayNameKey,
            access: { storefront },
            capabilities: { translatable: { enabled: storefront === "PUBLIC_READ" } },
            fieldDefinitions: fields,
          },
        },
      );
      definitionIds.set(type, metaobjectDefinition.id);
      return [];
    }

    definitionIds.set(type, stored.id);
    const storedFields = new Map(stored.fieldDefinitions.map((field) => [field.key, field]));
    const added = fields.filter(({ key }) => !storedFields.has(key));
    const corrected = fields.filter((field) => {
      const current = storedFields.get(field.key);
      return current && (current.name !== field.name || current.description !== field.description);
    });
    for (const field of fields) {
      const current = storedFields.get(field.key);
      if (current && current.type.name !== field.type) {
        notes.push(
          `"${name}" → "${field.name}" is a ${current.type.name} in Shopify but the site expects ${field.type}. Shopify can't change a field's type: delete the field there and run this again, or give it a new name in app/content.`,
        );
      }
    }
    const wanted = new Set(fields.map(({ key }) => key));
    const leftovers = stored.fieldDefinitions.filter(({ key }) => !wanted.has(key));
    if (leftovers.length > 0) {
      notes.push(
        `"${name}" has fields the site doesn't use: ${leftovers.map((field) => field.name).join(", ")}. Delete them in Shopify (Settings → Custom data) if nobody needs what is in them.`,
      );
    }

    const storedOrder = stored.fieldDefinitions.filter(({ key }) => wanted.has(key));
    const kept = fields.filter(({ key }) => storedFields.has(key));
    const moved = kept.some(({ key }, index) => storedOrder[index]?.key !== key);
    const renamed = stored.name !== name || (stored.description ?? "") !== description;
    if (!added.length && !corrected.length && !moved && !renamed) {
      log(`"${name}" is up to date`);
      return [];
    }
    const changes = [
      added.length && `${added.length} new: ${added.map((field) => field.name).join(", ")}`,
      corrected.length && `${corrected.length} names or help texts corrected`,
      moved && "put in order",
      renamed && "name or description corrected",
    ].filter(Boolean);
    say("Updated", "Would update", `"${name}" (${changes.join("; ")})`);
    if (dryRun) return [];
    await adminMutation(
      env,
      `mutation UpdateDefinition($id: ID!, $definition: MetaobjectDefinitionUpdateInput!) {
        metaobjectDefinitionUpdate(id: $id, definition: $definition) {
          metaobjectDefinition { id }
          userErrors { field message }
        }
      }`,
      {
        id: stored.id,
        definition: {
          name,
          description,
          resetFieldOrder: true,
          fieldDefinitions: fields.map((field) =>
            storedFields.has(field.key)
              ? { update: { key: field.key, name: field.name, description: field.description } }
              : { create: field },
          ),
        },
      },
    );
    return added.map(({ key }) => key);
  }

  type Value = { key: string; value: string };

  async function createEntry(type: string, handle: string, fields: Value[]): Promise<string> {
    const { metaobject } = await adminMutation<{ metaobject: { id: string } }>(
      env,
      `mutation CreateEntry($metaobject: MetaobjectCreateInput!) {
        metaobjectCreate(metaobject: $metaobject) {
          metaobject { id }
          userErrors { field message }
        }
      }`,
      { metaobject: { type, handle, fields } },
    );
    return metaobject.id;
  }

  /** Adds our translations where there are none, for texts still as we wrote them. */
  async function translate(
    id: string,
    texts: { key: string; texts: Partial<Record<Language, string>> }[],
  ) {
    for (const language of translations) {
      const { translatableResource } = await adminGraphql<{
        translatableResource: {
          translatableContent: { key: string; value: string | null; digest: string | null }[];
          translations: { key: string }[];
        } | null;
      }>(
        env,
        `query Translatable($id: ID!, $locale: String!) {
          translatableResource(resourceId: $id) {
            translatableContent { key value digest }
            translations(locale: $locale) { key }
          }
        }`,
        { id, locale: language },
      );
      const done = new Set(translatableResource?.translations.map(({ key }) => key));
      const content = new Map(
        translatableResource?.translatableContent.map((item) => [item.key, item]),
      );
      const inputs = texts.flatMap(
        ({ key, texts: { [mainLanguage]: main, [language]: value } }) => {
          const source = content.get(key);
          return value && source?.digest && source.value === main && !done.has(key)
            ? [{ key, value, locale: language, translatableContentDigest: source.digest }]
            : [];
        },
      );
      if (inputs.length === 0) continue;
      await adminMutation(
        env,
        `mutation Translate($id: ID!, $translations: [TranslationInput!]!) {
          translationsRegister(resourceId: $id, translations: $translations) {
            userErrors { field message }
          }
        }`,
        { id, translations: inputs },
      );
      log(`  + ${inputs.length} texts in ${language.toUpperCase()}`);
    }
  }

  /** The list's entries: those in the store, or our examples in a new one. */
  async function itemIds(item: ItemType): Promise<string[]> {
    const { metaobjects } = await adminGraphql<{ metaobjects: { nodes: { id: string }[] } }>(
      env,
      `query Items($type: String!) { metaobjects(type: $type, first: 50) { nodes { id } } }`,
      { type: item.type },
    );
    if (metaobjects.nodes.length > 0) return metaobjects.nodes.map(({ id }) => id);

    const ids: string[] = [];
    for (const [index, example] of item.examples.entries()) {
      const id = await createEntry(
        item.type,
        `${item.type.replaceAll("_", "-")}-${index + 1}`,
        Object.entries(example[mainLanguage]).map(([key, value]) => ({ key, value })),
      );
      await translate(
        id,
        Object.keys(example.en).map((key) => ({
          key,
          texts: { en: example.en[key], ar: example.ar[key] },
        })),
      );
      ids.push(id);
    }
    log(`  + ${ids.length} example entries of "${item.name}"`);
    return ids;
  }

  async function startValue(field: Field): Promise<string> {
    if (field.kind === "toggle") return "true";
    if (field.kind === "items") return field.item ? JSON.stringify(await itemIds(field.item)) : "";
    return field[mainLanguage] ?? field.en ?? "";
  }

  /** Creates the entry with its starting texts, or fills only the fields just added. */
  async function setUpEntry(definition: Entry, addedKeys: string[]) {
    const { metaobjectByHandle: stored } = await adminGraphql<{
      metaobjectByHandle: { id: string } | null;
    }>(
      env,
      `query Entry($handle: MetaobjectHandleInput!) { metaobjectByHandle(handle: $handle) { id } }`,
      { handle: { type: definition.type, handle: definition.handle } },
    );
    const values: Value[] = [];
    for (const { key, field } of fieldsOf(definition)) {
      if (stored && !addedKeys.includes(key)) continue;
      const value = await startValue(field);
      if (value) values.push({ key, value });
    }

    let id = stored?.id;
    if (!id) {
      id = await createEntry(definition.type, definition.handle, values);
      log(`  + filled in "${definition.name}"`);
    } else if (values.length > 0) {
      await adminMutation(
        env,
        `mutation FillEntry($id: ID!, $metaobject: MetaobjectUpdateInput!) {
          metaobjectUpdate(id: $id, metaobject: $metaobject) { userErrors { field message } }
        }`,
        { id, metaobject: { fields: values } },
      );
    }
    await translate(
      id,
      fieldsOf(definition).map(({ key, field }) => ({ key, texts: field })),
    );
  }

  async function setUpProductFields() {
    const { metafieldDefinitions } = await adminGraphql<{
      metafieldDefinitions: { nodes: StoredDefinition["fieldDefinitions"] };
    }>(
      env,
      `query ProductFields {
        metafieldDefinitions(ownerType: PRODUCT, namespace: "custom", first: 250) {
          nodes { key name description type { name } }
        }
      }`,
    );
    const stored = new Map(metafieldDefinitions.nodes.map((field) => [field.key, field]));
    for (const [key, field] of Object.entries(PRODUCT_FIELDS)) {
      const { type, ...definition } = toDefinition(key, field.label, fieldHelp(field), field);
      const input = {
        ...definition,
        namespace: "custom",
        ownerType: "PRODUCT",
        pin: true,
        access: { storefront: "PUBLIC_READ" },
      };
      const current = stored.get(key);
      if (current && current.type.name !== type) {
        notes.push(
          `The product field "${current.name}" (custom.${key}) is a ${current.type.name}; the site expects ${type}.`,
        );
      } else if (!current) {
        say("Created", "Would create", `the product field "${field.label}"`);
        if (dryRun) continue;
        await adminMutation(
          env,
          `mutation CreateProductField($definition: MetafieldDefinitionInput!) {
            metafieldDefinitionCreate(definition: $definition) { userErrors { field message } }
          }`,
          { definition: { ...input, type } },
        );
      } else if (
        current.name !== definition.name ||
        current.description !== definition.description
      ) {
        say("Corrected", "Would correct", `the product field "${field.label}"`);
        if (dryRun) continue;
        await adminMutation(
          env,
          `mutation UpdateProductField($definition: MetafieldDefinitionUpdateInput!) {
            metafieldDefinitionUpdate(definition: $definition) { userErrors { field message } }
          }`,
          { definition: input },
        );
      } else {
        log(`The product field "${field.label}" is up to date`);
      }
    }
  }

  if (translations.length > 0) {
    const { shopLocales } = await adminGraphql<{ shopLocales: { locale: string }[] }>(
      env,
      `query Languages { shopLocales { locale } }`,
    );
    const missing = translations.filter(
      (language) => !shopLocales.some(({ locale }) => locale.split("-")[0] === language),
    );
    if (missing.length > 0) {
      throw new Error(
        `Add ${missing.map((language) => language.toUpperCase()).join(", ")} in Shopify → Settings → Languages first, then run this again. Nothing was changed.`,
      );
    }
  }

  // Lists point at their item types, so those come first.
  for (const item of ITEM_TYPES) {
    await setUpDefinition({
      type: item.type,
      name: item.name,
      description: item.description,
      displayNameKey: item.titleField,
      fields: Object.entries(item.fields).map(([key, field]) =>
        toDefinition(key, field.label, fieldHelp(field), field),
      ),
    });
  }
  for (const definition of ENTRIES) {
    const addedKeys = await setUpDefinition({
      type: definition.type,
      name: definition.name,
      description: definition.description,
      fields: fieldsOf(definition).map(({ key, name, help, field }) =>
        toDefinition(key, name, help, field),
      ),
    });
    if (!dryRun) await setUpEntry(definition, addedKeys);
  }
  await setUpDefinition(contactMessage);
  await setUpProductFields();

  if (notes.length > 0)
    log(`\nFor you to look at:\n${notes.map((note) => `- ${note}`).join("\n")}`);
  log(dryRun ? "\nDry run: nothing was changed." : "\nDone.");
}
