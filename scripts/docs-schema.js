#!/usr/bin/env node
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { toJsonSchema } from "@valibot/to-json-schema";
import { PlanSchema } from "../src/schema.js";
import { configJsonSchema } from "./config-json-schema.js";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const site = "https://automatica11y.dev";

/**
 * The schemas the site publishes. `file` is where each one lives beside the pages of a version. A version frozen
 * before the reference section existed keeps them in `specification/` instead.
 * @typedef {{ name: string, file: string, document: () => string }} SchemaFile
 */

/**
 * The JSON Schema for one format, without an ID. A frozen version keeps this exact text, so each published version
 * describes the format as that release wrote it.
 * @param {import("valibot").GenericSchema | object} schema
 */
export function schemaDocument(schema) {
  const json = "~standard" in schema ? toJsonSchema(/** @type {never} */ (schema), { errorMode: "throw", target: "draft-07" }) : schema;
  return `${JSON.stringify(json, null, 2)}\n`;
}

/** @type {SchemaFile[]} */
export const SCHEMAS = [
  { name: "plan", file: "reference/specification/plan.schema.json", document: () => schemaDocument(PlanSchema) },
  { name: "config", file: "reference/specification/config.schema.json", document: () => schemaDocument(configJsonSchema) },
];

/** Where an older version keeps a schema file: the same name, one folder up. @param {string} file */
const olderFile = (file) => file.replace(/^reference\//, "");

/**
 * Give a schema the ID it is published under. The ID is the address it is served from, so a copy kept somewhere else
 * still says where it came from.
 * @param {string} text The schema without an ID.
 * @param {string} name `plan` or `config`.
 * @param {string} version `0.13`, `next`, or empty for the latest alias.
 */
export function withId(text, name, version) {
  const { $schema, ...rest } = JSON.parse(text);
  return `${JSON.stringify({ $schema, $id: `${site}/schemas/${version ? `${version}/` : ""}${name}.schema.json`, ...rest }, null, 2)}\n`;
}

/** Write the working copy of each schema into `docs/src`. @param {string} [base] */
export function writeWorkingSchemas(base = root) {
  for (const { file, document } of SCHEMAS) {
    const path = join(base, "docs/src", file);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, document());
  }
}

/**
 * Publish every version's schemas into the built site, each under the ID of the version it came from: `schemas/0.13/`,
 * `schemas/next/` while a preview exists, and `schemas/` for the latest. A version that predates a schema has none.
 * A copy also goes beside each version's pages, so the page's download link is a plain relative one.
 * @param {{ outDir: string, folders: Record<string, string>, latest: string, base?: string }} options `folders` maps a
 * version key to the folder holding its pages, relative to `docs`.
 */
export function publishSchemas({ outDir, folders, latest, base = root }) {
  /** @type {string[]} */
  const written = [];
  /** @param {string} path @param {string} text */
  const put = (path, text) => {
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, text);
    written.push(path);
  };
  for (const [version, folder] of Object.entries(folders)) {
    for (const { name, file } of SCHEMAS) {
      const page = [file, olderFile(file)].find((candidate) => existsSync(join(base, "docs", folder, candidate)));
      if (!page) continue;
      const text = readFileSync(join(base, "docs", folder, page), "utf8");
      put(join(outDir, "schemas", version, `${name}.schema.json`), withId(text, name, version));
      put(join(outDir, version, page), withId(text, name, version));
      if (version === latest) put(join(outDir, "schemas", `${name}.schema.json`), withId(text, name, ""));
    }
  }
  return written;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  writeWorkingSchemas();
  console.log(`Wrote ${SCHEMAS.map(({ file }) => `docs/src/${file}`).join(", ")}`);
}
