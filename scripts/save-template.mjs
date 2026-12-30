/**
 * Saves a project back as the template: `node save-template.mjs <project>`.
 *
 * Only from a project that still looks plain (fresh from create-project.mjs,
 * plus the fix to keep). A client's design or texts would end up in every
 * later project. The brand, languages, .env and log are left out.
 */
import { execFileSync } from "node:child_process";
import { copyFileSync, cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

import {
  cloneStarter, fail, fillSiteConfig, git, OVERLAY, parseLocales, PATCH, readJson, resolveWorkspace, STARTER, TEMPLATE,
} from "./lib.mjs";

const project = resolve(process.argv[2] ?? fail("Usage: node save-template.mjs <project>"));
const packageJson = readJson(join(project, "package.json"));
const hydrogen = packageJson.dependencies["@shopify/hydrogen"];
if (!/^\d+\.\d+\.\d+$/.test(hydrogen)) fail(`Pin Hydrogen to an exact version first (it is "${hydrogen}").`);

// Made per project, never part of the template.
const SKIP = /^(package(-lock)?\.json|PROJECT_LOG\.md|EDITOR_GUIDE\.md|\.env|(\.claude|\.agents|\.shopify)\/.*)$/;
const files = git(project, "ls-files", "-z", "--cached", "--others", "--exclude-standard")
  .split("\0")
  .filter((file) => file && !SKIP.test(file) && existsSync(join(project, file)));
if (files.length < 50) fail(`Only ${files.length} files found in ${project}: is it a project made by create-project.mjs?`);

const { folder, repo, starter } = cloneStarter(hydrogen);
const theirs = git(repo, "ls-files", STARTER).split("\n").filter(Boolean).map((file) => file.slice(STARTER.length + 1));
const theirPackage = readJson(join(starter, "package.json"));

// Written next to the template and swapped in at the end, so a failure leaves the old one whole.
const next = mkdtempSync(join(TEMPLATE, "..", "template-new-"));
const lf = (file) => {
  const bytes = readFileSync(file);
  return bytes.includes(0) ? bytes : bytes.toString("utf8").replaceAll("\r\n", "\n");
};
const save = (root, file, content) => {
  mkdirSync(dirname(join(root, file)), { recursive: true });
  writeFileSync(join(root, file), content);
};
for (const file of files) {
  const ours = !theirs.includes(file) || file === "README.md";
  let content = lf(join(project, file));
  if (file === "app/site.config.ts") content = fillSiteConfig(content, parseLocales("en-US"), hydrogen);
  save(ours ? join(next, "overlay") : starter, file, content);
}
for (const file of theirs) {
  if (file !== "README.md" && !SKIP.test(file) && !files.includes(file)) rmSync(join(starter, file));
}
const patch = execFileSync("git", ["diff", "--full-index", "--binary", `--relative=${STARTER}`, "HEAD"], { cwd: repo, maxBuffer: 1 << 28 });
writeFileSync(join(next, "starter.patch"), patch);

// Only what we add to or change in Shopify's package.json.
const theirDependencies = { ...resolveWorkspace(repo, "HEAD", theirPackage.dependencies), "@shopify/hydrogen": hydrogen };
const added = (mine = {}, base = {}) => Object.fromEntries(Object.entries(mine).filter(([name, value]) => base[name] !== value));
save(next, "package.json", `${JSON.stringify({
  scripts: added(packageJson.scripts, theirPackage.scripts),
  dependencies: added(packageJson.dependencies, theirDependencies),
  devDependencies: added(packageJson.devDependencies, resolveWorkspace(repo, "HEAD", theirPackage.devDependencies)),
  prettier: packageJson.prettier,
}, null, 2)}\n`);
save(next, "base.json", `${JSON.stringify({ hydrogen }, null, 2)}\n`);
// The log's blank form is edited by hand, in the template.
copyFileSync(join(TEMPLATE, "PROJECT_LOG.md"), join(next, "PROJECT_LOG.md"));

const old = `${resolve(TEMPLATE)}-previous`;
rmSync(old, { recursive: true, force: true });
try {
  renameSync(resolve(TEMPLATE), old);
  renameSync(next, resolve(TEMPLATE));
} catch {
  // Windows refuses to rename a folder that is open somewhere.
  if (!existsSync(old)) cpSync(TEMPLATE, old, { recursive: true });
  rmSync(OVERLAY, { recursive: true, force: true });
  cpSync(next, TEMPLATE, { recursive: true });
  rmSync(next, { recursive: true, force: true });
}
rmSync(folder, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
console.log(`Saved on Hydrogen ${hydrogen}: ${files.length} files, ${PATCH}. The version before is in ${old}.`);
