import assert from "node:assert/strict";
import test from "node:test";

import { PAGES, TEXTS } from "../app/content/index.ts";
import { fieldKey, fieldsOf } from "../app/content/fields.ts";
import { builtInSiteContent, fill, toContent } from "../app/lib/content.ts";

test("names fields the way editors see them", () => {
  const [first] = fieldsOf(PAGES.home);
  assert.equal(first?.name, "Hero – Title");
  assert.equal(first?.key, "hero_title");
  assert.equal(fieldKey("topBar", "buttonText"), "top_bar_button_text");
});

test("a store without the entry shows the built-in texts, in the visitor's language", () => {
  assert.equal(
    toContent(PAGES.home, null, "en").hero.title,
    PAGES.home.sections.hero.fields.title.en,
  );
  assert.equal(
    toContent(PAGES.home, null, "ar").hero.title,
    PAGES.home.sections.hero.fields.title.ar,
  );
  assert.equal(toContent(PAGES.faq, null, "en").list.questions.length, 2);
});

test("an empty field hides a page's text but keeps a small text", () => {
  const home = toContent(PAGES.home, [{ key: "hero_title", value: "Hello" }], "en");
  assert.equal(home.hero.title, "Hello");
  assert.equal(home.hero.text, "");
  assert.equal(home.products.show, true, "a section shows until it is turned off");

  const cart = toContent(TEXTS.cart, [{ key: "cart_checkout", value: "  " }], "en");
  assert.equal(cart.cart.checkout, TEXTS.cart.sections.cart.fields.checkout.en);
});

test("reads switches, pictures, videos and lists", () => {
  const home = toContent(
    PAGES.home,
    [
      { key: "products_show", value: "false" },
      { key: "products_collection", reference: { handle: "summer" } },
      { key: "hero_image", reference: { image: { url: "https://cdn/x.jpg", altText: "A tree" } } },
      {
        key: "video_video",
        reference: { sources: [{ url: "https://cdn/v.mp4", mimeType: "video/mp4" }] },
      },
      { key: "categories_collections", references: { nodes: [{ id: "gid://1" }] } },
    ],
    "en",
  );
  assert.equal(home.products.show, false);
  assert.equal(home.products.collection, "summer");
  assert.equal(home.hero.image?.altText, "A tree");
  assert.equal(home.video.video?.sources.length, 1);
  assert.deepEqual(home.categories.collections, ["gid://1"]);

  const faq = toContent(
    PAGES.faq,
    [
      {
        key: "list_questions",
        references: { nodes: [{ id: "q1", fields: [{ key: "question", value: "Why?" }] }] },
      },
    ],
    "en",
  );
  assert.deepEqual(faq.list.questions, [{ id: "q1", question: "Why?", answer: "", topic: "" }]);
});

test("fills the words in braces and leaves unknown ones", () => {
  assert.equal(fill("{count} of {total}", { count: 2 }), "2 of {total}");
});

test("every small text is there in both languages", () => {
  for (const language of ["en", "ar"] as const) {
    for (const [section, fields] of Object.entries(builtInSiteContent(language).texts)) {
      for (const [field, value] of Object.entries(fields)) {
        assert.ok(value, `${language} ${section}.${field}`);
      }
    }
  }
});
