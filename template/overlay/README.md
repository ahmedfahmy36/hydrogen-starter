# Storefront

A Shopify store with its own website: [Hydrogen](https://hydrogen.shopify.dev) and React Router on Oxygen. Products, prices and every text and picture are edited in the Shopify admin.

- **Editing the website:** [EDITOR_GUIDE.md](EDITOR_GUIDE.md), for whoever fills in the store. No code needed.
- **What was built and why:** [PROJECT_LOG.md](PROJECT_LOG.md).

## Run it

Node.js 22 (22.22 or later) or 24.

```bash
npm install
npm run dev          # http://localhost:5173, on Shopify's demo store until one is connected
```

| Command | What it does |
| --- | --- |
| `npm run check` | Types, GraphQL, unit tests and the content check. Run before every commit. |
| `npm run test:e2e` | Browser tests: desktop, Android, iPhone (`npx playwright install` once) |
| `npm run content:guide` | Rewrites EDITOR_GUIDE.md from `app/content` |
| `npm run shopify:setup` | Creates or corrects the editable fields in the store. Add `-- --dry-run` to only look |
| `npm run dev:https` | Local HTTPS, needed for customer accounts |

## Connect the store

1. In the Shopify admin, install the **Hydrogen** sales channel and create a storefront.
2. `npx shopify hydrogen link`, then `npx shopify hydrogen env pull` (writes `.env`).
3. In the [Dev Dashboard](https://dev.shopify.com/dashboard), create an app with the scopes listed in `.env.example`, install it on the store, and put its client ID and secret in `.env`.
4. `npm run shopify:setup -- --dry-run`, then `npm run shopify:setup`.
5. In the Hydrogen channel, connect the GitHub repository: Shopify then deploys every push. Add the variables of `.env.example` that Oxygen doesn't set itself, and a long random `SESSION_SECRET`.

## Where things are

| Folder | What |
| --- | --- |
| `app/content` | Every editable field: its name, help text and starting text |
| `app/routes` | One file per page |
| `app/components` | The building blocks of the pages |
| `app/lib` | Connections to Shopify: cart, search, content, forms, SEO |
| `app/tokens.css` | Colours, type, spacing |
| `app/site.config.ts` | Languages and countries |
| `scripts` | Store setup, content check, editor guide |

### Add an editable text

1. Add the field to its section in `app/content/pages.ts` (or `settings.ts`, `texts.ts`): a name, a help text, a starting text.
2. Use it in the component: `loaderData.page.hero.title` or `useTexts().cart.empty`.
3. `npm run content:guide`, then `npm run shopify:setup`.
