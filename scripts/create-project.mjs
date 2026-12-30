/**
 * Creates a storefront project on the newest Hydrogen:
 *
 *   node create-project.mjs <folder> --brand "Nova" --locales en-AE,ar-AE
 *
 * Shopify's own starter + starter.patch (our changes to its files) + overlay/
 * (our own files). Then installs and runs the checks.
 *
 * When Shopify changed the same starter files since our template was saved, the
 * project gets the starter files we tested, with the new release's packages.
 *
 *   --hydrogen 2026.10.5   that release instead of the newest
 *   --merge                keep the clashes with Shopify's new starter files as
 *                          <<<<<<< marks, to update the template (reference/)
 *   --no-install           only writes the files
 *
 * Exit code: 0 all good; 2 the project exists but needs work (it says what).
 */
import { exec } from "node:child_process";
import { randomBytes } from "node:crypto";
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { basename, join, resolve } from "node:path";

import {
  cloneStarter, fail, fillSiteConfig, git, latestHydrogen, npm, OVERLAY, parseArguments, parseLocales,
  PATCH, readJson, resolveWorkspace, savedBase, STARTER, tagOf, TEMPLATE,
} from "./lib.mjs";

const { options, rest } = parseArguments(process.argv.slice(2), {
  brand: String, locales: String, hydrogen: String, merge: Boolean, "no-install": Boolean,
});
if (rest.length !== 1 || !options.brand || !options.locales) {
  fail('Usage: node create-project.mjs <folder> --brand "Nova" --locales en-AE,ar-AE');
}
const target = resolve(rest[0]);
const locales = parseLocales(options.locales);
const contents = existsSync(target) ? readdirSync(target).filter((name) => name !== ".git") : [];
if (contents.length > 0) fail(`${target} already has files: ${contents.slice(0, 5).join(", ")}. Choose an empty folder.`);

const base = savedBase();
const hydrogen = options.hydrogen ?? latestHydrogen();
console.log(`Hydrogen ${hydrogen}${hydrogen === base ? "" : ` (our template was last saved on ${base})`}`);

// ── Shopify's starter with our changes ──────────────────────────────────────
const { folder, repo, starter } = cloneStarter(hydrogen, hydrogen === base ? [] : [base]);
const release = git(repo, "rev-parse", "HEAD").trim();
const theirPackage = JSON.parse(git(repo, "show", `${release}:${STARTER}/package.json`));
const starterFiles = (...args) => git(repo, ...args).split("\n")
  .filter((file) => file.startsWith(`${STARTER}/`)).map((file) => file.slice(STARTER.length + 1));

// Our changes, as a commit on the release they were made for.
if (hydrogen !== base) git(repo, "checkout", "-q", `refs/tags/${tagOf(base)}`);
git(repo, "apply", "--index", "--whitespace=nowarn", `--directory=${STARTER}`, PATCH);
const as = ["-c", "user.name=starter", "-c", "user.email=starter@localhost", "-c", "commit.gpgsign=false"];
git(repo, ...as, "commit", "-q", "--no-verify", "-m", "Our changes");
const ourStarter = git(repo, "rev-parse", "HEAD").trim();

let conflicts = [];
let doubles = [];
let tested = {};
if (hydrogen !== base) {
  git(repo, "checkout", "-q", release);
  try {
    git(repo, ...as, "cherry-pick", "--no-commit", ourStarter);
  } catch {
    conflicts = [...new Set(starterFiles("diff", "--name-only", "--diff-filter=U"))];
    if (conflicts.length === 0) fail(`Our changes can't be merged with Hydrogen ${hydrogen}'s starter.`);
  }
  // Files Shopify added under the same name as one of ours. README.md is ours on purpose.
  doubles = [...new Set(starterFiles("ls-files", STARTER))]
    .filter((file) => file !== "README.md" && existsSync(join(OVERLAY, file)));
  const clashes = [...conflicts, ...doubles];
  if (clashes.length > 0 && !options.merge) {
    git(repo, "reset", "-q", "--hard", ourStarter);
    console.log(
      `Shopify also changed ${clashes.length} of the starter files we change: using the tested ones (${base}) with Hydrogen ${hydrogen}'s packages.`,
    );
    conflicts = [];
    doubles = [];
    tested = JSON.parse(git(repo, "show", `${ourStarter}:${STARTER}/package.json`));
  }
}

mkdirSync(target, { recursive: true });
cpSync(starter, target, { recursive: true });
cpSync(OVERLAY, target, { recursive: true });

// ── This project's own values ───────────────────────────────────────────────
const ours = readJson(join(TEMPLATE, "package.json"));
/** The release's packages, plus any the tested starter files need that it no longer lists. */
const packages = (kind) => {
  const theirs = theirPackage[kind] ?? {};
  const listed = { ...theirPackage.dependencies, ...theirPackage.devDependencies };
  const missing = Object.entries(tested[kind] ?? {})
    .filter(([name]) => !(name in listed))
    // React Router's packages only work together at one version.
    .map(([name, range]) => [name, name.startsWith("@react-router/") ? listed["react-router"] : range]);
  return { ...resolveWorkspace(repo, release, theirs), ...Object.fromEntries(missing), ...ours[kind] };
};
const edit = (file, change) => {
  const path = join(target, file);
  writeFileSync(path, change(readFileSync(path, "utf8")));
};
edit("package.json", () => {
  const { packageManager: _, ...theirs } = theirPackage;
  const name = basename(target).toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, "");
  const project = {
    ...theirs,
    ...ours,
    name: name || "storefront",
    version: "0.1.0",
    private: true,
    scripts: { ...theirs.scripts, ...ours.scripts },
    dependencies: packages("dependencies"),
    devDependencies: packages("devDependencies"),
  };
  project.dependencies["@shopify/hydrogen"] = hydrogen;
  return `${JSON.stringify(project, null, 2)}\n`;
});
edit("app/site.config.ts", (text) => fillSiteConfig(text, locales, hydrogen));
const values = {
  BRAND: options.brand,
  DATE: new Date().toISOString().slice(0, 10),
  HYDROGEN: hydrogen,
  LANGUAGES: locales.map(({ label, language, country }) => `${label} (${language}-${country})`).join(", "),
};
writeFileSync(
  join(target, "PROJECT_LOG.md"),
  readFileSync(join(TEMPLATE, "PROJECT_LOG.md"), "utf8").replace(/\{\{(\w+)\}\}/g, (_, name) => values[name]),
);
const secret = randomBytes(32).toString("hex");
writeFileSync(
  join(target, ".env"),
  readFileSync(join(target, ".env.example"), "utf8").replace(/^SESSION_SECRET=.*$/m, () => `SESSION_SECRET=${secret}`),
);
if (!existsSync(join(target, ".git"))) git(target, "init", "-q", "-b", "main");
// Our own temporary folder, made by cloneStarter.
rmSync(folder, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
console.log(`Created ${target}`);

const problems = [];
if (conflicts.length) problems.push(`Shopify changed what we change too. Resolve the <<<<<<< marks in:\n${conflicts.map((file) => `    ${file}`).join("\n")}`);
if (doubles.length) problems.push(`Shopify's starter now has its own version of these; ours was kept. Compare them:\n${doubles.map((file) => `    ${file}`).join("\n")}`);

// ── Install and check ───────────────────────────────────────────────────────
if (!options["no-install"]) {
  console.log("Installing…");
  npm("install --no-audit --no-fund --loglevel=error", { cwd: target, stdio: "inherit" });
  npm("exec -- hydrogen skills sync", { cwd: target, stdio: "ignore" });
  if (conflicts.length === 0) {
    npm("run content:guide", { cwd: target, stdio: "ignore" });
    console.log("Checking…");
    const run = (script) =>
      new Promise((done) => {
        exec(`npm run ${script}`, { cwd: target, maxBuffer: 1 << 26 }, (error, stdout, stderr) => {
          console.log(`  ${error ? "✗" : "✓"} ${script}`);
          if (error) problems.push(`npm run ${script} fails:\n${`${stdout}\n${stderr}`.trim().slice(-3000)}`);
          done();
        });
      });
    // Each writes the generated route types, so the build waits for the first three.
    await Promise.all(["typecheck", "content:check", "test"].map(run));
    await run("build");
  }
}

if (problems.length > 0) {
  console.log(`\nNeeds work:\n${problems.map((problem) => `- ${problem}`).join("\n")}`);
  process.exit(2);
}
console.log(`\nReady: ${target}`);
