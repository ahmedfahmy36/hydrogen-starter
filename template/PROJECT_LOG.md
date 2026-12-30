# Project log

What has been built, why, and what's next. Update it with every change: add a dated entry under **History**, and keep the other parts accurate.

## Current state

- **Stack:** Shopify Hydrogen {{HYDROGEN}} (pinned) · React Router · TypeScript · Tailwind · Oxygen.
- **Started from:** Shopify's own Hydrogen starter plus the `hydrogen-starter` skill's content system, on {{DATE}}.
- **Data:** Shopify's demo store (mock.shop) until the real one is connected (README, "Connect the store").
- **Languages:** {{LANGUAGES}}.
- **Design:** neutral placeholder. Replace `app/tokens.css` and the components' look with the project's design.

## Conventions

The rules are in `AGENTS.md`. In short: every visible text is a field in `app/content`, named for the person who fills it in; `npm run check` before every commit.

## Next up

1. The project's design: tokens, fonts, logo, pages.
2. Connect the real store and run `npm run shopify:setup`.

## Decisions

| Decision | Reason |
| --- | --- |
| Content in Shopify metaobjects, described in `app/content` | One place to edit for the client; site, setup, guide and check can't disagree |
| Sections can be hidden, not reordered | Editors can't break the page's design |
| An empty page field hides its part; an empty small text shows the built-in one | A page can be shortened, but a button never loses its name |
| Hydrogen pinned to an exact version | Updates happen on purpose, tested |

## History

### {{DATE}}: Project created

- {{BRAND}}, from Shopify's Hydrogen {{HYDROGEN}} starter.
