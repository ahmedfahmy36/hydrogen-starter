# Making things editable in Shopify

The client fills in the store, not a developer. A stranger to the project must be able to open an
entry and know what each field does without asking.

`app/content` is the one description of every field. The site, `npm run shopify:setup`,
`EDITOR_GUIDE.md` and `npm run content:check` all read it, so they can't disagree. Never create a
definition by hand in the admin, and never write visible text in a component.

## What goes where
| What | Where |
| --- | --- |
| A page's titles, paragraphs, pictures, buttons | `pages.ts`: one entry per page, "Page: Home" |
| Logo, top bar, contact details, social, footer | `settings.ts`: "Site settings" |
| Buttons, labels, messages used across pages | `texts.ts`: "Texts: …" |
| Something there can be many of (question, value, team member) | `items.ts`: its own type, picked in a list field |
| Something each product has | `PRODUCT_FIELDS` in `items.ts` |
| Products, prices, menus, policies, blog posts, simple pages | Shopify's own screens. Don't duplicate them |

## Names
- Shopify shows **"Section – Label"**. The section is what a visitor would call that part of the page
  (Hero, Story, Footer). The label is what the field is: Title, Text, Button text, Button link, Picture,
  Picture on phones. Not `heading_2`, not "CTA", not "Eyebrow".
- Same thing, same word, on every page. Fields in the order of the page, top to bottom.
- **Help text on every field:** where it shows, how long or what size, and what happens when it's
  empty. "The big picture behind the title, wide (2400 × 1200). Empty: the picture of your newest collection."
- A starting text in English (and Arabic if the site has it), so a new store is never blank.
- Words the site fills in are `{count}`, with `tokens` saying what each becomes.

## Choices
- A section that can go gets `show("the row of products")` as its first field. Editors hide sections,
  they don't reorder them.
- An empty field in a page or in Site settings hides that part, so the component must cope with
  an empty text or no picture. An empty field in "Texts" shows the built-in text.
- Numbered fields (`value_1_title`, `value_2_title`) mean it should be a list: use `items()`.
- Shopify allows 40 fields per entry. Near that, split the entry.
- Once a store is live, a `type`, a section key or a field key never changes: the site would lose
  what was written there. Labels and help texts can change freely; the setup corrects them.

## After any change
`npm run content:guide` → `npm run check` → `npm run shopify:setup -- --dry-run` → show the user what
it would do → `npm run shopify:setup`.
