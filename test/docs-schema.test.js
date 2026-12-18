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
import { makeIo, makeTree } from "./helpers/fixtures.js";

const root = fileURLToPath(new URL("../", import.meta.url));
const planPage = SCHEMAS[0].page;
const npmView = async (/** @type {string} */ spec) => ({ name: spec.replace(/@[^@/]*$/, ""), version: "1.1.0", peerDependencies: { react: "*" } });

/** @param {string[]} argv */
async function writePlan(argv) {
  const cwd = makeTree({ "a/page.html": "", "b/page.html": "" });
  const { io } = makeIo({ npmView });
  assert.equal(await main([...argv, "--plan", "--out", "./out"], { ...io, cwd }), 0);
  return JSON.parse(readFileSync(join(cwd, "out", "plan.json"), "utf8"));
}

test("the committed plan schema matches the code, so npm run docs:schema has been run", () => {
  assert.equal(readFileSync(join(root, "docs/src", planPage), "utf8"), schemaDocument(PlanSchema));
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
    mkdirSync(join(base, "docs/archive/0.12"), { recursive: true }); // predates the schema
    const outDir = join(base, "site");
    publishSchemas({ outDir, base, latest: "0.13", folders: { next: "src", "0.13": "current", "0.12": "archive/0.12" } });
    /** @param {string} path */
    const id = (path) => JSON.parse(readFileSync(join(outDir, path), "utf8")).$id;
    assert.equal(id("schemas/next/plan.schema.json"), "https://automatica11y.dev/schemas/next/plan.schema.json");
    assert.equal(id("schemas/0.13/plan.schema.json"), "https://automatica11y.dev/schemas/0.13/plan.schema.json");
    assert.equal(id("schemas/plan.schema.json"), "https://automatica11y.dev/schemas/plan.schema.json");
    assert.equal(id(`0.13/${planPage}`), "https://automatica11y.dev/schemas/0.13/plan.schema.json");
    assert.equal(existsSync(join(outDir, "schemas/0.12")), false);
    assert.equal(existsSync(join(outDir, "0.12")), false);
  } finally {
    rmSync(base, { recursive: true, force: true });
  }
});
