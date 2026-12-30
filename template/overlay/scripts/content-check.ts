/**
 * Checks that the content stays easy to edit: `npm run content:check`.
 * - every field has a clear name and help text, within Shopify's limits;
 * - every built-in text exists in each of the site's languages;
 * - every field is used by the site;
 * - no text a visitor reads is written in the components;
 * - EDITOR_GUIDE.md is up to date.
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import ts from "typescript";

import { ENTRIES, ITEM_TYPES, PRODUCT_FIELDS } from "~/content";
import { fieldHelp, fieldsOf, type Field } from "~/content/fields";

import { editorGuide } from "./guide";
import { siteLanguages } from "./setup";

// Shopify's limits.
const MAX_FIELDS = 40;
const MAX_NAME = 255;
const MAX_HELP = 255;
const KEY = /^[a-z][a-z0-9_]{1,63}$/;

const problems: string[] = [];
const languages = siteLanguages();
const tokensIn = (value: string) => [...new Set(value.match(/\{\w+\}/g))].sort().join(" ");

function checkField(where: string, key: string, name: string, field: Field) {
  const at = `${where} → ${name}`;
  if (!KEY.test(key)) problems.push(`${at}: "${key}" can't be a Shopify key`);
  if (!field.label.trim() || /_|^[a-z]/.test(field.label)) {
    problems.push(`${at}: write the name as an editor would read it`);
  }
  if (name.length > MAX_NAME) problems.push(`${at}: the name is too long`);
  if (field.help.trim().length < 5) problems.push(`${at}: needs a help text`);
  if (fieldHelp(field).length > MAX_HELP) problems.push(`${at}: the help text is too long`);
  const tokens = Object.keys(field.tokens ?? {})
    .map((token) => `{${token}}`)
    .sort()
    .join(" ");
  for (const language of ["en", "ar"] as const) {
    const value = field[language];
    if (value !== undefined && tokensIn(value) !== tokens) {
      problems.push(
        `${at}: the ${language} text and its {words} don't match (${tokens || "none"})`,
      );
    }
  }
  // Addresses are the same in every language.
  const isLink = field.en?.startsWith("/");
  if (field.en && !isLink) {
    for (const language of languages) {
      if (!field[language]) problems.push(`${at}: no ${language} text`);
    }
  }
}

const seen = new Set<string>();
for (const definition of ENTRIES) {
  const fields = fieldsOf(definition);
  if (seen.has(definition.type)) problems.push(`${definition.name}: its type is used twice`);
  seen.add(definition.type);
  if (fields.length > MAX_FIELDS) {
    problems.push(`${definition.name}: ${fields.length} fields; Shopify allows ${MAX_FIELDS}`);
  }
  for (const part of ["key", "name"] as const) {
    const values = fields.map((field) => field[part]);
    for (const value of new Set(values.filter((item, index) => values.indexOf(item) !== index))) {
      problems.push(`${definition.name}: "${value}" is used twice`);
    }
  }
  for (const { key, name, field } of fields) {
    checkField(definition.name, key, name, field);
    if (definition.empty === "default" && !field.en) {
      problems.push(`${definition.name} → ${name}: needs a built-in text`);
    }
  }
}
for (const item of ITEM_TYPES) {
  for (const [key, field] of Object.entries(item.fields)) {
    checkField(item.name, key, field.label, field);
  }
}
for (const [key, field] of Object.entries(PRODUCT_FIELDS)) {
  checkField("Product", key, field.label, field);
}

// ── The components ──────────────────────────────────────────────────────────
const files = readdirSync("app", { recursive: true, encoding: "utf8" })
  .map((file) => join("app", file))
  .filter((file) => /\.tsx?$/.test(file) && !/^app[\\/]content[\\/]/.test(file));
const sources = files.map((file) => ({ file, code: readFileSync(file, "utf8") }));

const words = sources.map(({ code }) => new Set(code.match(/\w+/g)));
const used = (...names: string[]) => words.some((set) => names.every((name) => set.has(name)));
for (const definition of ENTRIES) {
  for (const { sectionId, fieldId, name } of fieldsOf(definition)) {
    if (!used(fieldId) || !used(sectionId)) {
      problems.push(`${definition.name} → ${name}: the site doesn't use this field`);
    }
  }
}
for (const [key, field] of Object.entries(PRODUCT_FIELDS)) {
  if (!used(key, "metafield")) problems.push(`Product → ${field.label}: the site doesn't use it`);
}

const TEXT_ATTRIBUTES = new Set(["aria-label", "alt", "title", "placeholder", "label"]);
const LETTERS = /\p{L}{2,}/u;
for (const { file, code } of sources.filter((source) => source.file.endsWith(".tsx"))) {
  const source = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const report = (node: ts.Node, value: string) => {
    const { line } = source.getLineAndCharacterOfPosition(node.getStart());
    problems.push(`${file}:${line + 1}: "${value.trim()}" belongs in app/content`);
  };
  const visit = (node: ts.Node) => {
    if (ts.isJsxText(node) && LETTERS.test(node.text)) report(node, node.text);
    if (
      ts.isJsxAttribute(node) &&
      TEXT_ATTRIBUTES.has(node.name.getText()) &&
      node.initializer &&
      ts.isStringLiteral(node.initializer) &&
      LETTERS.test(node.initializer.text)
    ) {
      report(node, node.initializer.text);
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
}

const guide = existsSync("EDITOR_GUIDE.md") ? readFileSync("EDITOR_GUIDE.md", "utf8") : "";
if (guide.replaceAll("\r\n", "\n") !== editorGuide()) {
  problems.push("EDITOR_GUIDE.md is out of date: run `npm run content:guide`");
}

if (problems.length > 0) {
  console.error(problems.map((problem) => `✗ ${problem}`).join("\n"));
  process.exit(1);
}
console.log("Content check passed.");
