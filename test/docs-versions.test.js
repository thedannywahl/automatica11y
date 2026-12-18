import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { docsVersions, readRegistry, seriesOf } from "../docs/.vitepress/versions.js";
import { freezeDocs, promoteDocs, releaseDocs, startPreview } from "../scripts/docs-freeze.js";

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

/** A docs folder with a registry, a latest release, one archive, and a working copy. @param {{ next?: string }} [options] */
function makeDocs({ next } = {}) {
  return makeRoot({
    "docs/.vitepress/versions.json": JSON.stringify({ latest: "0.13", ...(next ? { next } : {}), versions: ["0.13", "0.12"] }),
    "docs/current/index.md": "# 0.13\n",
    "docs/current/snapshot/sidebar.json": "{}",
    "docs/archive/0.12/index.md": "# 0.12\n",
    "docs/src/index.md": "# Working copy\n",
    "docs/src/guide/steps.md": "<!-- @include: ../../../skills/steps.md -->\n",
    "docs/src/guide/skill.md": "Before.\n\n<<< ../../../skills/SKILL.md{skill}\n\nAfter.\n",
    "skills/steps.md": "---\nname: steps\n---\n# The steps\n\nDo this.\n",
    "skills/SKILL.md": "---\nname: kept\n---\n# Skill\n",
  });
}

test("the working copy is published at next only while a preview exists", () => {
  const preview = docsVersions({ root: join(makeDocs({ next: "0.14" }), "docs") });
  assert.deepEqual(preview, { latest: "0.13", next: "0.14", archived: ["0.12"], authoring: false, working: "next", latestDir: "current", versions: ["next", "0.13", "0.12"] });
  const published = docsVersions({ root: join(makeDocs(), "docs") });
  assert.deepEqual(published, { latest: "0.13", next: undefined, archived: ["0.12"], authoring: false, working: undefined, latestDir: "current", versions: ["0.13", "0.12"] });
  const authoring = docsVersions({ root: join(makeDocs(), "docs"), development: true });
  assert.deepEqual(authoring, { latest: "0.13", next: undefined, archived: ["0.12"], authoring: true, working: "0.13", latestDir: "src", versions: ["0.13", "0.12"] });
  assert.equal(docsVersions({ root: join(makeDocs({ next: "0.14" }), "docs"), development: true }).authoring, false, "a preview is served at next in development too");
});

test("the registry and the archive folders must agree", () => {
  const root = makeDocs();
  writeFileSync(join(root, "docs/.vitepress/versions.json"), JSON.stringify({ latest: "0.13", versions: ["0.13", "0.12", "0.11"] }));
  assert.throws(() => docsVersions({ root: join(root, "docs") }), /versions\.json lists 0\.12, 0\.11/);
  writeFileSync(join(root, "docs/.vitepress/versions.json"), JSON.stringify({ latest: "0.12", versions: ["0.13", "0.12"] }));
  assert.throws(() => readRegistry(join(root, "docs")), /heads its versions list/);
});

test("freezing writes included files into the page and saves the sidebar and navigation", () => {
  const root = makeDocs();
  const target = freezeDocs({ to: "frozen", root, sidebar: { "/guide/": [{ text: "Guide", link: "/guide/" }] }, nav: [{ text: "Guide", link: "/guide/" }] });
  assert.equal(readFileSync(join(target, "guide/steps.md"), "utf8"), "# The steps\n\nDo this.\n");
  assert.equal(readFileSync(join(target, "guide/skill.md"), "utf8"), "Before.\n\n```skill\n---\nname: kept\n---\n# Skill\n```\n\nAfter.\n");
  assert.deepEqual(JSON.parse(readFileSync(join(target, "snapshot/sidebar.json"), "utf8")), { "/guide/": [{ text: "Guide", link: "/guide/" }] });
  assert.deepEqual(JSON.parse(readFileSync(join(target, "snapshot/nav.json"), "utf8")), [{ text: "Guide", link: "/guide/" }]);
  assert.equal(readFileSync(join(root, "docs/src/guide/steps.md"), "utf8"), "<!-- @include: ../../../skills/steps.md -->\n", "the working copy is untouched");
});

test("freezing refuses an existing folder and includes it can't copy, and leaves nothing behind", () => {
  const root = makeRoot({ "docs/src/index.md": "# Home\n", "docs/src/a.md": "<!-- @include: ./missing.md -->\n" });
  assert.throws(() => freezeDocs({ to: "current", root }), /missing\.md does not exist/);
  assert.equal(existsSync(join(root, "docs/current")), false);
  const clean = makeRoot({ "docs/src/index.md": "# Home\n", "docs/src/b.md": "<<< ./code.js#region{1-2}\n", "docs/src/code.js": "x\n" });
  assert.throws(() => freezeDocs({ to: "current", root: clean }), /region or line range/);
  const ok = makeRoot({ "docs/src/index.md": "# Home\n" });
  freezeDocs({ to: "current", root: ok });
  assert.throws(() => freezeDocs({ to: "current", root: ok }), /already exists/);
});

test("a release that starts a new series promotes the preview and archives the old latest", () => {
  const root = makeDocs({ next: "0.14" });
  assert.match(promoteDocs({ series: "0.14", root }), /Froze docs\/src as docs\/current \(0\.14\)/);
  assert.deepEqual(readRegistry(join(root, "docs")), { latest: "0.14", versions: ["0.14", "0.13", "0.12"] });
  assert.equal(readFileSync(join(root, "docs/archive/0.13/index.md"), "utf8"), "# 0.13\n", "the old latest moved to the archive");
  assert.equal(readFileSync(join(root, "docs/current/index.md"), "utf8"), "# Working copy\n");
  assert.equal(docsVersions({ root: join(root, "docs") }).working, undefined, "the preview is over");
});

test("a patch refreshes the latest release unless a preview is in progress", () => {
  const preview = makeDocs({ next: "0.14" });
  assert.match(promoteDocs({ series: "0.13", root: preview }), /preview of 0\.14 is in progress/);
  assert.equal(readFileSync(join(preview, "docs/current/index.md"), "utf8"), "# 0.13\n");
  const quiet = makeDocs();
  assert.match(promoteDocs({ series: "0.13", root: quiet }), /Refreshed docs\/current/);
  assert.equal(readFileSync(join(quiet, "docs/current/index.md"), "utf8"), "# Working copy\n");
  assert.deepEqual(readRegistry(join(quiet, "docs")).versions, ["0.13", "0.12"]);
});

test("a series can't be frozen from another series' preview, and a preview needs a new series", () => {
  assert.throws(() => promoteDocs({ series: "0.15", root: makeDocs({ next: "0.14" }) }), /preview of 0\.14/);
  assert.throws(() => promoteDocs({ series: "v1", root: makeDocs() }), /isn't a version series/);
  const root = makeDocs();
  startPreview({ series: "0.14", root });
  assert.equal(readRegistry(join(root, "docs")).next, "0.14");
  assert.throws(() => startPreview({ series: "0.15", root }), /already exists/);
  assert.throws(() => startPreview({ series: "0.12", root: makeDocs() }), /already released/);
});

test("a prerelease previews its series and a stable release promotes it", () => {
  const root = makeDocs();
  assert.match(releaseDocs({ version: "0.14.0-rc.1", root }), /preview of 0\.14/);
  assert.equal(readRegistry(join(root, "docs")).next, "0.14");
  assert.equal(readFileSync(join(root, "docs/current/index.md"), "utf8"), "# 0.13\n", "a prerelease leaves the latest release alone");
  assert.match(releaseDocs({ version: "0.14.0-rc.2", root }), /stays published/);
  assert.match(releaseDocs({ version: "0.13.5-rc.1", root: makeDocs() }), /already released/);
  assert.match(releaseDocs({ version: "0.14.0", root }), /Froze docs\/src as docs\/current \(0\.14\)/);
  assert.equal(readRegistry(join(root, "docs")).next, undefined);
});
