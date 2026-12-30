---
name: hydrogen-starter
description: Create a new Shopify headless storefront project (Hydrogen + React Router on Oxygen) on the newest working Hydrogen release, from a plain unbranded template — home, shop, collections, product, cart, search, wishlist, account, about, contact, FAQ, blog, policies, newsletter, SEO, optional Arabic (RTL) and other languages. Every text, picture and section is edited in Shopify through clearly named fields that one command creates. Use when the user starts a new Shopify / Hydrogen store project, says "hydrogen-starter", "the Shopify starter", "initialize a Shopify project", or wants to save an improvement back into this starter.
---

# Hydrogen starter

Creates a storefront from Shopify's own starter for the **newest** Hydrogen release, plus our layer:
the missing pages, languages, and a content system that makes everything editable in Shopify.
It looks plain on purpose. Each project gets its own design; never reuse a former client's.

## 1. Ask — `reference/interview.md`
Two short rounds in plain words. Skip what the user already said.

## 2. Create
```bash
node "<this skill>/scripts/create-project.mjs" "<new empty folder>" --brand "Nova" --locales en-AE,ar-AE
```
`--locales`: language-COUNTRY, the main one first (it gets the clean addresses, the others `/ar-ae`).
The country decides the currency. It finds the newest release, builds the project, installs, and runs
types, content check, unit tests and build. It takes a few minutes, mostly `npm install`: run it in
the background. It refuses a folder that has files.

- **Exit 0:** go on.
- **Exit 2:** it lists what fails. Follow `reference/fix-new-hydrogen.md`. Never hand over a project
  whose checks fail, and never switch to an older Hydrogen without telling the user.

Then the browser tests: `npx playwright install chromium webkit` (once per computer) and
`npm run test:e2e`. Open the site yourself too: home, a product, the cart, phone width, and `/ar-ae`
if there is Arabic.

## 3. Fit it to the project
- **Pages they don't want:** delete the route file, its entry in `app/content/pages.ts`, its line in
  `staticPaths` (`app/lib/sitemap.ts`) and its tests; then `npm run content:guide`. The content check
  finds leftovers.
- **Pages or sections they do want:** describe the fields in `app/content` first, then build the
  component on them. `reference/content.md` has the naming rules. This is the heart of the starter: read it before
  adding any text to a page.
- **Design:** `app/tokens.css`, then the components. Without a design, leave it neutral.
- **Other languages than English and Arabic:** `app/content` has no built-in texts for them, so
  English shows until they are translated in Shopify. Say so.

Finish with `npm run check`, and an entry in `PROJECT_LOG.md`.

## 4. Hand over — `reference/shopify-setup.md`
Tell the user what is left for them: connect the store, `npm run shopify:setup`, menus, products.
Point whoever fills in the store to `EDITOR_GUIDE.md`. Say honestly what was tested and what wasn't.
Don't commit or push unless asked.

## Improving the starter itself
A fix or component worth having in every future project: make it in a project that **still looks
plain** (fresh from step 2), run every check, and after the user agrees:
```bash
node "<this skill>/scripts/save-template.mjs" "<that project>"
```
Never save from a project that already has a client's design or texts. The version before is kept in
`template-previous/`.

## What's inside
| Path | What |
| --- | --- |
| `template/starter.patch` | Our changes to Shopify's starter files |
| `template/overlay/` | Our own files, copied as they are |
| `template/package.json` | Scripts and packages we add |
| `template/PROJECT_LOG.md` | Blank log for the new project (edited here by hand) |
| `template/base.json` | The Hydrogen release the template was last saved on |
