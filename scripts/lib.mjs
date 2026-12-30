import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

export const TEMPLATE = fileURLToPath(new URL("../template/", import.meta.url));
export const OVERLAY = join(TEMPLATE, "overlay");
export const PATCH = join(TEMPLATE, "starter.patch");
/** Where Shopify keeps its starter, in its Hydrogen repository. */
export const STARTER = "templates/react-router";
const REPOSITORY = "https://github.com/Shopify/hydrogen.git";
const PACKAGE = "@shopify/hydrogen";

export const tagOf = (version) => `${PACKAGE}@${version}`;
export const readJson = (file) => JSON.parse(readFileSync(file, "utf8"));
export const savedBase = () => readJson(join(TEMPLATE, "base.json")).hydrogen;

export function fail(message) {
  console.error(`\n✗ ${message}`);
  process.exit(1);
}

export const git = (cwd, ...args) =>
  execFileSync("git", args, { cwd, encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "pipe"] });

/** npm is a .cmd file on Windows, which only starts through a shell. */
export const npm = (command, options = {}) =>
  execFileSync(`npm ${command}`, { encoding: "utf8", shell: true, ...options });

/** The newest finished release: previews and betas are never the `latest` tag, checked anyway. */
export function latestHydrogen() {
  const version = JSON.parse(npm(`view ${PACKAGE} dist-tags.latest --json`));
  if (!/^\d+\.\d+\.\d+$/.test(version)) fail(`npm's latest Hydrogen is "${version}", not a finished release.`);
  return version;
}

/** Shopify's repository at one Hydrogen release, with only the starter's files. */
export function cloneStarter(version, extraVersions = []) {
  const folder = mkdtempSync(join(tmpdir(), "hydrogen-starter-"));
  const tag = tagOf(version);
  try {
    // LF everywhere, or the patch doesn't match on Windows.
    git(folder, "clone", "-q", "--depth=1", "--filter=blob:none", "--no-checkout", "--branch", tag,
      "-c", "core.autocrlf=false", "-c", "core.eol=lf", "-c", "core.longpaths=true", REPOSITORY, "repo");
    const repo = join(folder, "repo");
    git(repo, "sparse-checkout", "set", STARTER);
    git(repo, "checkout", "-q");
    for (const extra of extraVersions) {
      git(repo, "fetch", "-q", "--depth=1", "--filter=blob:none", "origin", `refs/tags/${tagOf(extra)}:refs/tags/${tagOf(extra)}`);
    }
    if (!existsSync(join(repo, STARTER, "package.json"))) {
      fail(`Hydrogen ${version} has no ${STARTER}: Shopify moved its starter. See reference/fix-new-hydrogen.md.`);
    }
    return { folder, repo, starter: join(repo, STARTER) };
  } catch (error) {
    fail(`Couldn't get Shopify's starter for ${tag}:\n${error.stderr || error.message}`);
  }
}

/** Packages Shopify links inside its repository ("workspace:*"), at the versions of that release. */
export function resolveWorkspace(repo, release, dependencies = {}) {
  const linked = Object.keys(dependencies).filter((name) => dependencies[name].startsWith("workspace:"));
  if (linked.length === 0) return dependencies;
  const versions = new Map();
  for (const file of git(repo, "ls-tree", "-r", "--name-only", release, "packages").split("\n")) {
    if (!/^packages\/[^/]+\/package\.json$/.test(file)) continue;
    const { name, version } = JSON.parse(git(repo, "show", `${release}:${file}`));
    versions.set(name, version);
  }
  return Object.fromEntries(
    Object.entries(dependencies).map(([name, range]) => {
      if (!linked.includes(name)) return [name, range];
      if (!versions.has(name)) fail(`No version found for ${name} in Shopify's repository.`);
      return [name, versions.get(name)];
    }),
  );
}

/** "en-AE,ar-AE" → the languages and countries of the site, the main one first. */
export function parseLocales(value) {
  const locales = value.split(",").map((item) => {
    const match = /^\s*([a-z]{2})-([a-z]{2})\s*$/i.exec(item);
    if (!match) fail(`"${item}" is not language-COUNTRY, e.g. en-AE`);
    return { language: match[1].toUpperCase(), country: match[2].toUpperCase() };
  });
  return locales.map(({ language, country }) => {
    const code = language.toLowerCase();
    const name = new Intl.DisplayNames([code], { type: "language" }).of(code);
    const label = name.charAt(0).toUpperCase() + name.slice(1);
    const several = locales.filter((other) => other.language === language).length > 1;
    const place = new Intl.DisplayNames([code], { type: "region" }).of(country);
    return { language, country, label: several ? `${label} (${place})` : label };
  });
}

/** Writes the languages and the Admin API version into app/site.config.ts. */
export function fillSiteConfig(source, locales, hydrogen) {
  const line = ({ language, country, label }) =>
    `{ language: "${language}", country: "${country}", label: ${JSON.stringify(label)} }`;
  const [main, ...others] = locales;
  const list = others.length ? `[\n${others.map((locale) => `  ${line(locale)},\n`).join("")}]` : "[]";
  const [year, month] = hydrogen.split(".");
  const replace = (text, pattern, value) => {
    if (!pattern.test(text)) fail(`app/site.config.ts: nothing matches ${pattern}`);
    return text.replace(pattern, () => value);
  };
  let text = replace(source, /defaultLocale: SiteLocale = \{[^}]*\};/, `defaultLocale: SiteLocale = ${line(main)};`);
  text = replace(text, /otherLocales: SiteLocale\[\] = \[[^\]]*\];/, `otherLocales: SiteLocale[] = ${list};`);
  return replace(text, /ADMIN_API_VERSION = "[^"]*"/, `ADMIN_API_VERSION = "${year}-${month.padStart(2, "0")}"`);
}

/** `--name value` options, and what is left. */
export function parseArguments(argv, allowed) {
  const options = {};
  const rest = [];
  for (let index = 0; index < argv.length; index += 1) {
    if (!argv[index].startsWith("--")) {
      rest.push(argv[index]);
      continue;
    }
    const name = argv[index].slice(2);
    if (!(name in allowed)) fail(`Unknown option --${name}`);
    if (allowed[name] === Boolean) options[name] = true;
    else {
      index += 1;
      options[name] = argv[index] ?? fail(`--${name} needs a value`);
    }
  }
  return { options, rest };
}
