import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { Ajv } from "ajv";
import { main } from "../src/cli.js";
import { PlanSchema } from "../src/schema.js";
import { SCHEMAS, publishSchemas, schemaDocument, withId } from "../scripts/docs-schema.js";
import { configJsonSchema } from "../scripts/config-json-schema.js";
import { loadConfig } from "../src/commands/config.js";
import { docsVersions } from "../docs/.vitepress/versions.js";
import { makeIo, makeTree } from "./helpers/fixtures.js";

const root = fileURLToPath(new URL("../", import.meta.url));
const planPage = SCHEMAS[0].file;
const npmView = async (/** @type {string} */ spec) => ({ name: spec.replace(/@[^@/]*$/, ""), version: "1.1.0", peerDependencies: { react: "*" } });

/** @param {string[]} argv */
async function writePlan(argv) {
  const cwd = makeTree({ "a/page.html": "", "b/page.html": "" });
  const { io } = makeIo({ npmView });
  assert.equal(await main([...argv, "--plan", "--out", "./out"], { ...io, cwd }), 0);
  return JSON.parse(readFileSync(join(cwd, "out", "plan.json"), "utf8"));
}

test("the committed schemas match the code, so npm run docs:schema has been run", () => {
  for (const { file, document } of SCHEMAS) assert.equal(readFileSync(join(root, "docs/src", file), "utf8"), document(), file);
});

test("the plan schema describes its fields", () => {
  const schema = JSON.parse(schemaDocument(PlanSchema));
  assert.equal(schema.$schema, "http://json-schema.org/draft-07/schema#");
  assert.ok(schema.title && schema.description);
  assert.ok(schema.properties.options.properties.wcag.description);
  assert.deepEqual(schema.properties.schema.const, 1);
});

test("plans the tool writes validate against the published schema", async () => {
  const validate = new Ajv({ strict: false }).compile(JSON.parse(withId(schemaDocument(PlanSchema), "plan", "next")));
  for (const argv of [
    ["audit", "./a/page.html"],
    ["compare", "./a/page.html", "./b/page.html", "--fail-on-axe", "serious", "--fail-mode", "all", "--engine", "axe,ibm"],
    ["compare", "./a/page.html", "react=npm:react@1.1.0", "--screenshots"],
  ]) {
    const plan = await writePlan(argv);
    assert.ok(validate(plan), `${argv.join(" ")}: ${JSON.stringify(validate.errors)}`);
  }
});

test("the published schema rejects what the tool rejects", async () => {
  const validate = new Ajv({ strict: false }).compile(JSON.parse(schemaDocument(PlanSchema)));
  const plan = await writePlan(["audit", "./a/page.html"]);
  assert.equal(validate({ ...plan, schema: 2 }), false);
  assert.equal(validate({ ...plan, command: "check" }), false);
  assert.equal(validate({ ...plan, options: { ...plan.options, wcag: "3.0" } }), false);
  const { targets, ...withoutTargets } = plan;
  assert.equal(validate(withoutTargets), false);
});

test("each version publishes its own schema under its own ID, and the latest is also the unversioned address", () => {
  const base = mkdtempSync(join(tmpdir(), "automatica11y-schema-"));
  try {
    for (const [folder, text] of [["current", schemaDocument(PlanSchema)], ["src", schemaDocument(PlanSchema)]]) {
      mkdirSync(join(base, "docs", folder, "reference/specification"), { recursive: true });
      writeFileSync(join(base, "docs", folder, planPage), text);
    }
    // A version frozen before the reference section keeps its schemas one folder up.
    mkdirSync(join(base, "docs/archive/0.11/specification"), { recursive: true });
    writeFileSync(join(base, "docs/archive/0.11/specification/config.schema.json"), schemaDocument(configJsonSchema));
    mkdirSync(join(base, "docs/archive/0.12"), { recursive: true }); // has no schema at all
    const outDir = join(base, "site");
    publishSchemas({ outDir, base, latest: "0.13", folders: { next: "src", "0.13": "current", "0.12": "archive/0.12", "0.11": "archive/0.11" } });
    /** @param {string} path */
    const id = (path) => JSON.parse(readFileSync(join(outDir, path), "utf8")).$id;
    assert.equal(id("schemas/next/plan.schema.json"), "https://automatica11y.dev/schemas/next/plan.schema.json");
    assert.equal(id("schemas/0.13/plan.schema.json"), "https://automatica11y.dev/schemas/0.13/plan.schema.json");
    assert.equal(id("schemas/plan.schema.json"), "https://automatica11y.dev/schemas/plan.schema.json");
    assert.equal(id(`0.13/${planPage}`), "https://automatica11y.dev/schemas/0.13/plan.schema.json");
    assert.equal(id("schemas/0.11/config.schema.json"), "https://automatica11y.dev/schemas/0.11/config.schema.json");
    assert.equal(id("0.11/specification/config.schema.json"), "https://automatica11y.dev/schemas/0.11/config.schema.json");
    assert.equal(existsSync(join(outDir, "schemas/0.11/plan.schema.json")), false);
    assert.equal(existsSync(join(outDir, "schemas/0.12")), false);
    assert.equal(existsSync(join(outDir, "0.12")), false);
  } finally {
    rmSync(base, { recursive: true, force: true });
  }
});

/** @param {string} dir @param {unknown} config Whether the tool's own loader accepts it. */
function loads(dir, config) {
  writeFileSync(join(dir, "c.yml"), JSON.stringify(config));
  try {
    loadConfig("c.yml", dir);
    return true;
  } catch {
    return false;
  }
}

test("the configuration schema gives the same answer as the loader", () => {
  const dir = mkdtempSync(join(tmpdir(), "automatica11y-config-"));
  const validate = new Ajv({ strict: false }).compile(configJsonSchema);
  const server = { command: "npm start", url: "http://localhost:3000" };
  const cases = [
    { version: 1 },
    { version: 1, targets: ["site=./dist"], summary: true },
    { version: 1, options: { wcag: "2.2", level: "AA", tiers: ["rules", "vsr"], engines: ["axe"], libA11y: ["on"], maxStories: 10, generate: false, out: "./r", sitemaps: ["https://a.test/s.xml"], maxPages: 5, maxDepth: 0, crawlDelay: 0.5, discoveryScope: "origin", crawl: true, ignoreRobots: false, crawlerConfig: "./c.js", mapping: "m.json", archetypes: ["button"], screenshots: true } },
    { version: 1, fail: { axe: "serious", ibm: 1, mode: "all", incomplete: true, review: false, checks: false } },
    { version: 1, fail: { axe: null, ibm: null } },
    { version: 1, localPackages: { "@scope/pkg": "./pkg", react: "./r.tgz" } },
    { version: 1, server },
    { version: 1, server: { ...server, timeoutSeconds: 30, cwd: "./app", url: "https://127.0.0.1:8080/ready" } },
    { version: 1, server: { ...server, url: "http://[::1]:3000" } },
    { version: 1, artifacts: { enabled: true, name: "report", retentionDays: 90 } },
    {},
    { version: 2 },
    { version: 1, extra: true },
    { version: 1, targets: [] },
    { version: 1, targets: ["  "] },
    { version: 1, options: { unknown: 1 } },
    { version: 1, options: { tiers: [] } },
    { version: 1, options: { maxStories: 0 } },
    { version: 1, options: { maxPages: 0 } },
    { version: 1, options: { maxDepth: -1 } },
    { version: 1, options: { crawlDelay: -1 } },
    { version: 1, options: { crawl: "yes" } },
    { version: 1, options: { out: "" } },
    { version: 1, fail: { axe: "severe" } },
    { version: 1, fail: { ibm: 4 } },
    { version: 1, fail: { mode: "some" } },
    { version: 1, fail: { review: "yes" } },
    { version: 1, localPackages: { "Bad Name": "./x" } },
    { version: 1, localPackages: { react: "" } },
    { version: 1, server: { command: "npm start" } },
    { version: 1, server: { ...server, url: "http://example.com" } },
    { version: 1, server: { ...server, url: "http://user:pw@localhost:3000" } },
    { version: 1, server: { ...server, timeoutSeconds: 0 } },
    { version: 1, artifacts: { retentionDays: 91 } },
    { version: 1, artifacts: { name: " " } },
    { version: 1, summary: "yes" },
  ];
  try {
    for (const config of cases) assert.equal(validate(config), loads(dir, config), JSON.stringify(config));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("the example configuration in the reference validates", () => {
  const validate = new Ajv({ strict: false }).compile(configJsonSchema);
  const page = readFileSync(join(root, "docs/src/reference/configuration/index.md"), "utf8");
  const yaml = /```yaml\n([\s\S]*?)```/.exec(page)?.[1] ?? "";
  const dir = mkdtempSync(join(tmpdir(), "automatica11y-config-"));
  try {
    writeFileSync(join(dir, "c.yml"), yaml);
    assert.ok(validate(loadConfig("c.yml", dir)), JSON.stringify(validate.errors));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("every released documentation version publishes both schemas, back-ported ones included", () => {
  const { latest, archived } = docsVersions();
  const folders = { [latest]: "current", ...Object.fromEntries(archived.map((key) => [key, `archive/${key}`])) };
  const outDir = mkdtempSync(join(tmpdir(), "automatica11y-site-"));
  try {
    publishSchemas({ outDir, folders, latest });
    for (const version of Object.keys(folders)) {
      for (const { name } of SCHEMAS) {
        const file = join(outDir, "schemas", version, `${name}.schema.json`);
        assert.ok(existsSync(file), `${version} has no ${name} schema`);
        const published = JSON.parse(readFileSync(file, "utf8"));
        assert.equal(published.$id, `https://automatica11y.dev/schemas/${version}/${name}.schema.json`);
        assert.equal(published.$schema, "http://json-schema.org/draft-07/schema#");
      }
    }
    assert.ok(existsSync(join(outDir, "schemas/plan.schema.json")) && existsSync(join(outDir, "schemas/config.schema.json")));
  } finally {
    rmSync(outDir, { recursive: true, force: true });
  }
});
