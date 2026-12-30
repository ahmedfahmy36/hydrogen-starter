# When a new Hydrogen release needs work

`create-project.mjs` always starts from the newest release. If Shopify changed the same starter files as
we did, it uses the starter files we last tested with the new release's packages, and the
checks decide whether that works. Exit 2 means they don't yet.

## Fix the project
1. Read the first type error; most failures share one cause. The release's own guides are in the
   project: `.claude/skills/hydrogen-*`, and `migrate-to-hydrogen-*` for a big change. Prefer them to memory:
   Hydrogen changes faster than what you know.
2. The code that touches Hydrogen is mostly in `app/lib` and `app/root.tsx`. Fix it there, not in every
   component. Compare with Shopify's starter for that release:
   `github.com/Shopify/hydrogen`, `templates/react-router`, tag `@shopify/hydrogen@<version>`.
3. `npm run check`, `npm run build`, `npm run test:e2e`.
4. Tell the user what changed, and offer to save the fix (`save-template.mjs`), so the next project
   starts right.

If it can't be fixed in reasonable time, say what fails and offer the last tested release:
`--hydrogen <version in template/base.json>` in a new folder. The user decides.

## Refresh the template
Worth doing when the script says it used the tested starter files: Shopify's improvements are missing.
1. `create-project.mjs <temporary folder> --brand Plain --locales en-US --merge`
2. Resolve the `<<<<<<<` marks: Shopify's new code, with our texts (`useTexts()`), `Link` and languages put back.
   Compare the files it lists as doubled.
3. `npm run content:guide`, `npm run check`, `npm run build`, `npm run test:e2e`. Repeat with Arabic added to
   `app/site.config.ts`.
4. With the user's yes: `save-template.mjs <temporary folder>`.

## If the starter itself moved
"Shopify moved its starter": find where it is now in the repository, and change `STARTER` or `REPOSITORY`
in `scripts/lib.mjs`.
