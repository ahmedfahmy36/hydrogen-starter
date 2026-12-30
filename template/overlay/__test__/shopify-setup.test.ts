import assert from "node:assert/strict";
import { afterEach, test } from "node:test";

import { ENTRIES, ITEM_TYPES, PAGES, PRODUCT_FIELDS } from "../app/content/index.ts";
import { fieldsOf } from "../app/content/fields.ts";
import { setUpStore } from "../scripts/setup.ts";

const env = {
  SHOPIFY_ADMIN_STORE_DOMAIN: "test-store.myshopify.com",
  SHOPIFY_ADMIN_CLIENT_ID: "id",
  SHOPIFY_ADMIN_CLIENT_SECRET: "secret",
};
const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

type Field = {
  key: string;
  name: string;
  description: string;
  type: string;
  validations?: { name: string; value: string }[];
};
type Definition = {
  id: string;
  type: string;
  name: string;
  description: string;
  access: unknown;
  fieldDefinitions: Field[];
};
type Entry = {
  id: string;
  type: string;
  handle: string;
  fields: Map<string, string>;
  translations: Map<string, string>;
};
/* eslint-disable-next-line @typescript-eslint/no-explicit-any -- GraphQL variables of any operation. */
type Variables = any;

/** A Shopify store in memory, for the Admin API calls the setup makes. */
function fakeStore(locales = ["en"]) {
  const definitions = new Map<string, Definition>();
  const entries: Entry[] = [];
  const productFields = new Map<string, Field>();
  const writes: string[] = [];
  let ids = 0;
  const withType = (field: Field) => ({ ...field, type: { name: field.type } });
  const find = (id: string) => entries.find((entry) => entry.id === id);

  const operations: Record<string, (variables: Variables) => unknown> = {
    Languages: () => ({ shopLocales: locales.map((locale) => ({ locale })) }),
    Definition: ({ type }) => {
      const found = definitions.get(type);
      return {
        metaobjectDefinitionByType: found
          ? { ...found, fieldDefinitions: found.fieldDefinitions.map(withType) }
          : null,
      };
    },
    CreateDefinition: ({ definition }) => {
      assert.ok(!definitions.has(definition.type));
      assert.ok(definition.fieldDefinitions.length <= 40);
      const id = `definition-${++ids}`;
      definitions.set(definition.type, { ...definition, id });
      return { metaobjectDefinitionCreate: { metaobjectDefinition: { id }, userErrors: [] } };
    },
    UpdateDefinition: ({ id, definition }) => {
      const stored = [...definitions.values()].find((item) => item.id === id);
      assert.ok(stored);
      const before = new Map(stored.fieldDefinitions.map((field) => [field.key, field]));
      const submitted: Field[] = definition.fieldDefinitions.map(
        ({ create, update }: { create?: Field; update?: Field }) => {
          if (create) assert.ok(!before.has(create.key));
          return create ?? { ...before.get(update?.key ?? ""), ...update };
        },
      );
      const keys = new Set(submitted.map(({ key }) => key));
      stored.name = definition.name;
      stored.description = definition.description;
      stored.fieldDefinitions = [
        ...submitted,
        ...stored.fieldDefinitions.filter(({ key }) => !keys.has(key)),
      ];
      return { metaobjectDefinitionUpdate: { metaobjectDefinition: { id }, userErrors: [] } };
    },
    Entry: ({ handle }) => {
      const entry = entries.find(
        (item) => item.type === handle.type && item.handle === handle.handle,
      );
      return { metaobjectByHandle: entry ? { id: entry.id } : null };
    },
    Items: ({ type }) => ({
      metaobjects: {
        nodes: entries.filter((entry) => entry.type === type).map(({ id }) => ({ id })),
      },
    }),
    CreateEntry: ({ metaobject: { type, handle, fields } }) => {
      const known = new Set(definitions.get(type)?.fieldDefinitions.map(({ key }) => key));
      for (const { key } of fields) assert.ok(known.has(key), `${type} has no field ${key}`);
      const id = `entry-${++ids}`;
      const values = new Map<string, string>(
        fields.map(({ key, value }: { key: string; value: string }) => [key, value]),
      );
      entries.push({ id, type, handle, fields: values, translations: new Map() });
      return { metaobjectCreate: { metaobject: { id }, userErrors: [] } };
    },
    FillEntry: ({ id, metaobject }) => {
      for (const { key, value } of metaobject.fields) find(id)?.fields.set(key, value);
      return { metaobjectUpdate: { userErrors: [] } };
    },
    Translatable: ({ id }) => {
      const entry = find(id);
      return {
        translatableResource: {
          translatableContent: [...(entry?.fields ?? [])].map(([key, value]) => ({
            key,
            value,
            digest: `digest of ${value}`,
          })),
          translations: [...(entry?.translations.keys() ?? [])].map((key) => ({ key })),
        },
      };
    },
    Translate: ({ id, translations }) => {
      for (const { key, value, translatableContentDigest } of translations) {
        assert.equal(translatableContentDigest, `digest of ${find(id)?.fields.get(key)}`);
        find(id)?.translations.set(key, value);
      }
      return { translationsRegister: { userErrors: [] } };
    },
    ProductFields: () => ({
      metafieldDefinitions: { nodes: [...productFields.values()].map(withType) },
    }),
    CreateProductField: ({ definition }) => {
      productFields.set(definition.key, definition);
      return { metafieldDefinitionCreate: { userErrors: [] } };
    },
    UpdateProductField: ({ definition }) => {
      assert.equal(definition.type, undefined, "a type can't be changed");
      const stored = productFields.get(definition.key);
      assert.ok(stored);
      productFields.set(definition.key, { ...stored, ...definition });
      return { metafieldDefinitionUpdate: { userErrors: [] } };
    },
  };

  globalThis.fetch = async (input, init) => {
    if (String(input).endsWith("/access_token")) {
      return Response.json({ access_token: "token", expires_in: 86400 });
    }
    const { query, variables } = JSON.parse(String(init?.body));
    const [, kind, name] = /(query|mutation) (\w+)/.exec(query) ?? [];
    const operation = operations[name ?? ""];
    assert.ok(operation, `unexpected operation ${name}`);
    if (kind === "mutation") writes.push(name ?? "");
    return Response.json({ data: operation(variables) });
  };
  const entry = (type: string) => entries.find((item) => item.type === type);
  return { definitions, entries, entry, productFields, writes };
}

function run(options: { dryRun?: boolean; languages?: ("en" | "ar")[] } = {}) {
  const lines: string[] = [];
  return setUpStore({
    env,
    languages: ["en"],
    log: (line) => lines.push(line),
    ...options,
  }).then(() => lines.join("\n"));
}

test("a dry run changes nothing", async () => {
  const store = fakeStore();
  const output = await run({ dryRun: true });
  assert.deepEqual(store.writes, []);
  assert.match(output, /Would create "Page: Home"/);
});

test("an empty store gets every type, named and in order, with starting texts", async () => {
  const store = fakeStore();
  await run();

  assert.equal(store.definitions.size, ENTRIES.length + ITEM_TYPES.length + 1);
  const home = store.definitions.get("page_home");
  assert.deepEqual(
    home?.fieldDefinitions.map(({ name }) => name),
    fieldsOf(PAGES.home).map(({ name }) => name),
  );
  assert.equal(
    store.entry("page_home")?.fields.get("hero_title"),
    PAGES.home.sections.hero.fields.title.en,
  );
  assert.deepEqual([...store.productFields.keys()], Object.keys(PRODUCT_FIELDS));
  assert.deepEqual(store.definitions.get("contact_message")?.access, { storefront: "NONE" });

  // Lists accept only their own item type, and start with the examples.
  const questions = store.definitions
    .get("page_faq")
    ?.fieldDefinitions.find(({ key }) => key === "list_questions");
  assert.deepEqual(questions?.validations, [
    { name: "metaobject_definition_id", value: store.definitions.get("faq_question")?.id },
  ]);
  assert.equal(JSON.parse(store.entry("page_faq")?.fields.get("list_questions") ?? "[]").length, 2);
});

test("running it again writes nothing", async () => {
  const store = fakeStore();
  await run();
  store.writes.length = 0;
  await run();
  assert.deepEqual(store.writes, []);
});

test("names and order are corrected, new fields filled in, editors' texts kept", async () => {
  const store = fakeStore();
  await run();
  const home = store.definitions.get("page_home");
  const entry = store.entry("page_home");
  assert.ok(home && entry);
  entry.fields.set("hero_text", "Written by an editor");
  entry.fields.delete("hero_button_text"); // emptied on purpose
  entry.fields.delete("story_title");
  home.fieldDefinitions = home.fieldDefinitions
    .filter(({ key }) => key !== "story_title")
    .map((field) => (field.key === "hero_title" ? { ...field, name: "hero title 2" } : field))
    .reverse();
  home.fieldDefinitions.push({ key: "old", name: "Old", description: "", type: "boolean" });

  const output = await run();
  assert.deepEqual(
    home.fieldDefinitions.map(({ name }) => name),
    [...fieldsOf(PAGES.home).map(({ name }) => name), "Old"],
  );
  assert.equal(entry.fields.get("hero_text"), "Written by an editor");
  assert.equal(entry.fields.has("hero_button_text"), false);
  assert.equal(entry.fields.get("story_title"), PAGES.home.sections.story.fields.title.en);
  assert.match(output, /fields the site doesn't use: Old/);
});

test("reports a field whose type differs instead of failing", async () => {
  const store = fakeStore();
  store.productFields.set("badge", {
    key: "badge",
    name: "Badge",
    description: "",
    type: "boolean",
  });
  assert.match(await run(), /"Badge" \(custom\.badge\) is a boolean/);
});

test("Arabic is added once, and not over a text an editor changed", async () => {
  const store = fakeStore(["en", "ar"]);
  await run();
  store.entry("page_home")?.fields.set("hero_title", "Changed");
  await run({ languages: ["en", "ar"] });
  const home = store.entry("page_home");
  assert.equal(home?.translations.has("hero_title"), false);
  assert.equal(home?.translations.get("hero_text"), PAGES.home.sections.hero.fields.text.ar);

  store.writes.length = 0;
  await run({ languages: ["en", "ar"] });
  assert.deepEqual(store.writes, []);
});

test("stops before any change when the store doesn't have the language", async () => {
  const store = fakeStore(["en"]);
  await assert.rejects(run({ languages: ["en", "ar"] }), /Add AR in Shopify/);
  assert.deepEqual(store.writes, []);
});
