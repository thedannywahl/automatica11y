import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { docsVersions, seriesOf } from "../docs/.vitepress/versions.js";
import { freezeDocs } from "../scripts/docs-freeze.js";

/** @param {Record<string, string>} files */
function makeRoot(files) {
  const root = mkdtempSync(join(tmpdir(), "a11y-docs-"));
  for (const [name, text] of Object.entries(files)) {
    mkdirSync(join(root, name, ".."), { recursive: true });
    writeFileSync(join(root, name), text);
  }
  return root;
}

test("a version series is the major and minor before 1.0 and the major from 1.0 on", () => {
  assert.equal(seriesOf("0.13.4"), "0.13");
  assert.equal(seriesOf("1.0.0"), "1");
  assert.equal(seriesOf("2.7.1"), "2");
});

test("the working copy is the latest version until something is archived, then it is next", () => {
  const empty = makeRoot({ "docs/src/index.md": "# Home\n", "package.json": "{}" });
  assert.deepEqual(docsVersions({ root: join(empty, "docs"), packageVersion: "0.14.2" }), { latest: "0.14", current: "0.14", archived: [], versions: ["0.14"], next: false });
  const archived = makeRoot({ "docs/src/index.md": "# Home\n", "docs/archive/0.9/index.md": "", "docs/archive/0.14/index.md": "", "docs/archive/0.10/index.md": "" });
  assert.deepEqual(docsVersions({ root: join(archived, "docs"), packageVersion: "0.15.0" }), {
    latest: "0.14",
    current: "next",
    archived: ["0.14", "0.10", "0.9"],
    versions: ["next", "0.14", "0.10", "0.9"],
    next: true,
  });
});

test("freezing writes included files into the page and saves the sidebar", () => {
  const root = makeRoot({
    "docs/src/index.md": "# Home\n",
    "docs/src/guide/steps.md": "<!-- @include: ../../../skills/steps.md -->\n",
    "docs/src/guide/skill.md": "Before.\n\n<<< ../../../skills/SKILL.md{skill}\n\nAfter.\n",
    "skills/steps.md": "---\nname: steps\n---\n# The steps\n\nDo this.\n",
    "skills/SKILL.md": "---\nname: kept\n---\n# Skill\n",
  });
  const target = freezeDocs({ series: "0.14", root, sidebar: { "/guide/": [{ text: "Guide", link: "/guide/" }] } });
  assert.equal(readFileSync(join(target, "guide/steps.md"), "utf8"), "# The steps\n\nDo this.\n");
  assert.equal(readFileSync(join(target, "guide/skill.md"), "utf8"), "Before.\n\n```skill\n---\nname: kept\n---\n# Skill\n```\n\nAfter.\n");
  assert.deepEqual(JSON.parse(readFileSync(join(target, "snapshot/sidebar.json"), "utf8")), { "/guide/": [{ text: "Guide", link: "/guide/" }] });
  assert.equal(readFileSync(join(root, "docs/src/guide/steps.md"), "utf8"), "<!-- @include: ../../../skills/steps.md -->\n", "the working copy is untouched");
});

test("freezing refuses a bad series, an existing archive, and includes it can't copy", () => {
  const root = makeRoot({ "docs/src/index.md": "# Home\n", "docs/src/a.md": "<!-- @include: ./missing.md -->\n" });
  assert.throws(() => freezeDocs({ series: "v1", root }), /isn't a version series/);
  assert.throws(() => freezeDocs({ series: "0.14", root }), /missing\.md does not exist/);
  assert.equal(existsSync(join(root, "docs/archive/0.14")), false, "a failed freeze leaves nothing behind");
  const clean = makeRoot({ "docs/src/index.md": "# Home\n", "docs/src/b.md": "<<< ./code.js#region{1-2}\n", "docs/src/code.js": "x\n" });
  assert.throws(() => freezeDocs({ series: "0.14", root: clean }), /region or line range/);
  const ok = makeRoot({ "docs/src/index.md": "# Home\n" });
  freezeDocs({ series: "0.14", root: ok });
  assert.throws(() => freezeDocs({ series: "0.14", root: ok }), /already exists/);
});
