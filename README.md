# Hydrogen Starter: a Claude Code skill

Type `/hydrogen-starter`, answer a few questions, and get a working Shopify storefront project.

- **Latest Hydrogen:** every project starts from the newest stable release, then runs type checks, unit tests and a build.
- **Plain on purpose:** home, shop, collections, product, cart, search, wishlist, account, about, contact, FAQ, blog and policies, with a neutral look ready for your own design.
- **Easy to edit in Shopify:** texts, images and sections are clearly named fields such as "Hero – Title", each with a help text. One command creates them in your store.
- **Made for handover:** each project includes a guide for whoever fills in the store.
- **Languages:** English and Arabic (right-to-left) built in. Others can be added and translated in Shopify.

> Unofficial project, not affiliated with or endorsed by Shopify.
> The store setup command (`npm run shopify:setup`) has not been tried on a live store yet. Run it with `--dry-run` first.

## You need

- [Claude Code](https://claude.com/claude-code)
- Node.js 22 (22.22 or later) or 24, and Git

No Shopify store is needed to begin: projects start on Shopify's demo store.

## Install

Clone it into your Claude Code skills folder.

macOS, Linux or Git Bash:

```bash
git clone https://github.com/ahmedfahmy36/hydrogen-starter.git ~/.claude/skills/hydrogen-starter
```

Windows PowerShell:

```powershell
git clone https://github.com/ahmedfahmy36/hydrogen-starter.git "$HOME\.claude\skills\hydrogen-starter"
```

Start a new Claude Code session. To update later, run `git pull` in that folder.

## Use

In Claude Code, type `/hydrogen-starter`. It asks about the brand, languages, pages and design, creates the project, installs it and runs the checks.

It also works without Claude Code, to a **new, empty** folder:

```bash
node scripts/create-project.mjs ../my-store --brand "My Store" --locales en-US
```

`--locales` takes `language-COUNTRY` pairs, the main one first: `en-AE,ar-AE`.

## How it works

It takes Shopify's own [Hydrogen starter](https://github.com/Shopify/hydrogen/tree/main/templates/react-router) for the release, applies `template/starter.patch`, and adds the files of `template/overlay`. If Shopify has changed the same files since the template was saved, it uses the starter files that were last tested, with the new release's packages, and the checks decide whether that works.

If a check fails, the project is still created and the script says what needs work. `reference/fix-new-hydrogen.md` explains how to fix it.

## License

MIT, see [LICENSE](LICENSE). Contains code from Shopify's Hydrogen starter, © Shopify Inc., also MIT. Shopify and Hydrogen are trademarks of Shopify Inc.
