import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { main } from "../src/cli.js";
import { serveStatic } from "../src/harness/static-serve.js";
import { findBrowser } from "../src/env/browser.js";
import { parseResults } from "../src/schema.js";
import { docsVersions } from "../docs/.vitepress/versions.js";
import { makeIo, makeTree, reportPath } from "./helpers/fixtures.js";

const root = fileURLToPath(new URL("../", import.meta.url));
const out = join(root, "site");
// docs/src is served as `current`: "next" while a preview exists. Without one, nothing is built from it, and the
// latest release (frozen from the same pages) stands in for it.
const { latest, working, archived } = docsVersions();
const current = working ?? latest;
/** The other versions the site serves. */
const others = [latest, ...archived].filter((key) => key !== current);
const prefix = `/${current}`;
const redirects = JSON.parse(readFileSync(join(root, "docs/.vitepress/redirects.json"), "utf8"));
/** @param {string} route */
const outFile = (route) => (route === "/" ? "index.html" : route.endsWith("/") ? `${route.slice(1)}index.html` : `${route.slice(1)}.html`);
const documented = [
  { source: "docs/src/index.md", route: "/" },
  { source: "docs/src/guide/index.md", route: "/guide/" },
  { source: "docs/src/reference/index.md", route: "/reference/" },
  { source: "docs/src/guide/getting-started/cli.md", route: "/guide/getting-started/cli" },
  { source: "docs/src/guide/getting-started/ci.md", route: "/guide/getting-started/ci" },
  { source: "docs/src/guide/getting-started/ai.md", route: "/guide/getting-started/ai" },
  { source: "docs/src/guide/commands.md", route: "/guide/commands" },
  { source: "docs/src/guide/ci-gates.md", route: "/guide/ci-gates" },
  { source: "docs/src/guide/targets.md", route: "/guide/targets" },
  { source: "docs/src/guide/site-discovery.md", route: "/guide/site-discovery" },
  { source: "docs/src/guide/fixtures.md", route: "/guide/fixtures" },
  { source: "docs/src/guide/fixture-examples.md", route: "/guide/fixture-examples" },
  { source: "docs/src/guide/fixture-options.md", route: "/guide/fixture-options" },
  { source: "docs/src/guide/github-action.md", route: "/guide/github-action" },
  { source: "docs/src/reference/specification/plan-format.md", route: "/reference/specification/plan-format" },
  { source: "docs/src/reference/specification/config-format.md", route: "/reference/specification/config-format" },
  { source: "docs/src/guide/reports.md", route: "/guide/reports" },
  { source: "docs/src/guide/concepts/how-it-works.md", route: "/guide/concepts/how-it-works" },
  { source: "docs/src/guide/concepts/results.md", route: "/guide/concepts/results" },
  { source: "docs/src/guide/concepts/limits.md", route: "/guide/concepts/limits" },
  { source: "docs/src/reference/cli/index.md", route: "/reference/cli/" },
  { source: "docs/src/reference/cli/commands.md", route: "/reference/cli/commands" },
  { source: "docs/src/reference/cli/options.md", route: "/reference/cli/options" },
  { source: "docs/src/reference/cli/exit-codes.md", route: "/reference/cli/exit-codes" },
  { source: "docs/src/reference/cli/environment.md", route: "/reference/cli/environment" },
  { source: "docs/src/reference/targets/syntax.md", route: "/reference/targets/syntax" },
  { source: "docs/src/reference/targets/frameworks.md", route: "/reference/targets/frameworks" },
  { source: "docs/src/reference/targets/plan-json.md", route: "/reference/targets/plan-json" },
  { source: "docs/src/reference/configuration/index.md", route: "/reference/configuration/" },
  { source: "docs/src/reference/configuration/crawler-module.md", route: "/reference/configuration/crawler-module" },
  { source: "docs/src/reference/github-action.md", route: "/reference/github-action" },
  { source: "docs/src/reference/checks/index.md", route: "/reference/checks/" },
  { source: "docs/src/reference/checks/rules.md", route: "/reference/checks/rules" },
  { source: "docs/src/reference/checks/interactions.md", route: "/reference/checks/interactions" },
  { source: "docs/src/reference/checks/computed.md", route: "/reference/checks/computed" },
  { source: "docs/src/reference/checks/conditions.md", route: "/reference/checks/conditions" },
  { source: "docs/src/reference/checks/virtual-screen-reader.md", route: "/reference/checks/virtual-screen-reader" },
  { source: "docs/src/reference/checks/archetypes.md", route: "/reference/checks/archetypes" },
  { source: "docs/src/reference/output/index.md", route: "/reference/output/" },
  { source: "docs/src/reference/output/results-json.md", route: "/reference/output/results-json" },
  { source: "docs/src/reference/output/mapping-json.md", route: "/reference/output/mapping-json" },
  { source: "docs/src/reference/output/report-md.md", route: "/reference/output/report-md" },
  { source: "docs/src/reference/aria-at-fixtures.md", route: "/reference/aria-at-fixtures" },
  { source: "skills/automatica11y-runner/SKILL.md", route: "/reference/agent-steps/" },
  { source: "docs/src/reference/agent-steps/setup.md", route: "/reference/agent-steps/setup" },
  { source: "docs/src/reference/agent-steps/targets.md", route: "/reference/agent-steps/targets" },
  { source: "docs/src/reference/agent-steps/fixtures.md", route: "/reference/agent-steps/fixtures" },
  { source: "docs/src/reference/agent-steps/site-discovery.md", route: "/reference/agent-steps/site-discovery" },
  { source: "docs/src/reference/agent-steps/reporting.md", route: "/reference/agent-steps/reporting" },
  { source: "docs/src/reference/license.md", route: "/reference/license" },
];

// The API pages are generated, so their list comes from what was written. The module list, modules.md, isn't published.
const apiPages = listFiles(join(root, "docs/src/api"))
  .filter((name) => name.endsWith(".md") && name !== "modules.md")
  .sort()
  .map((name) => ({ source: `docs/src/api/${name}`, route: `/api/${name.replace(/(^|\/)index\.md$/, "$1").replace(/\.md$/, "")}` }));
const pageList = [...documented, ...apiPages].map((page) => ({ ...page, out: outFile(page.route) }));

/** @param {string} dir @returns {string[]} */
function listFiles(dir, base = dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? listFiles(path, base) : [path.slice(base.length + 1)];
  });
}

execFileSync(process.execPath, ["node_modules/vitepress/bin/vitepress.js", "build", "docs"], { cwd: root, stdio: "pipe" });
writeFileSync(join(out, "CNAME"), "automatica11y.dev\n");
// Pages are keyed by their unversioned path. Each one is read from the working copy's folder.
const html = Object.fromEntries(pageList.map((page) => [page.out, readFileSync(join(out, current, page.out), "utf8")]));
const { browser: available } = await findBrowser();
const skip = available ? false : "No Chrome or Chromium found";

test("all documentation sources build at clean VitePress routes", () => {
  const docsRoot = join(root, "docs/src");
  const sources = listFiles(docsRoot)
    .filter((name) => name.endsWith(".md") && !name.startsWith("node_modules") && !["404.md", "reference/agent-steps/index.md", "api/modules.md"].includes(name))
    .map((name) => `docs/src/${name}`)
    .sort();
  assert.deepEqual(pageList.filter((page) => page.source.startsWith("docs/src/")).map((page) => page.source).sort(), sources);
  const built = listFiles(out).filter((name) => name.endsWith(".html"));
  const inArchive = (/** @type {string} */ name) => others.some((key) => name.startsWith(`${key}/`));
  assert.deepEqual(
    built.filter((name) => name.startsWith(`${current}/`)).sort(),
    [...pageList.map((page) => `${current}/${page.out}`), `${current}/404.html`].sort(),
  );
  assert.ok(["404.html", "index.html"].every((name) => built.includes(name)));
  // A page's address without a version, and an old address, redirect to the latest version.
  const unversioned = built.filter((name) => !name.startsWith(`${current}/`) && !inArchive(name) && !["404.html", "index.html"].includes(name));
  for (const name of unversioned) assert.match(readFileSync(join(out, name), "utf8"), /http-equiv="refresh"/, `${name} redirects`);
  if (current === latest) {
    assert.deepEqual(unversioned.sort(), [...pageList.filter((page) => page.out !== "index.html").map((page) => page.out), ...Object.keys(redirects).map((route) => outFile(route))].sort());
  }
  assert.ok(readdirSync(out).includes(".nojekyll"));
  const docsWorkflow = readFileSync(join(root, ".github/workflows/docs.yml"), "utf8");
  assert.match(docsWorkflow, /workflows: \[Changesets\]/);
  assert.match(docsWorkflow, /printf 'automatica11y\.dev\\n' > site\/CNAME/);
  for (const page of pageList) {
    assert.ok(html[page.out], `${page.route} was built`);
    const hrefs = [...html[page.out].matchAll(/\shref="([^"]*)"/g)].map((match) => match[1]).join("\n");
    assert.doesNotMatch(hrefs, /\.html(?:#|"|$)/, `${page.route} uses clean URLs`);
    assert.match(html[page.out], /Skip to content/);
    assert.match(html[page.out], /id="VPContent"[^>]*tabindex="-1"/);
    if (page.route === "/") assert.match(html[page.out], /id="VPContent" role="main" tabindex="-1"/);
    else assert.match(html[page.out], /<aside class="VPSidebar" aria-label="Documentation navigation"/);
    assert.match(html[page.out], /<html[^>]*lang="en"[^>]*data-pantoken-color="plum"/);
    assert.equal((html[page.out].match(/<h1\b/g) ?? []).length, 1, `${page.route} has one h1`);
    const ids = [...html[page.out].matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]);
    assert.equal(new Set(ids).size, ids.length, `${page.route} has unique ids`);
  }
  for (const page of pageList.slice(1)) assert.ok(html[page.out].includes(page.route), `${page.route} appears in documentation navigation`);
  assert.match(html["index.html"], /<title>automatica11y: Accessibility Testing and Comparison<\/title>/);
  for (const anchor of ["cli", "ci", "ai"]) {
    assert.ok(html["index.html"].includes(`href="${prefix}/guide/getting-started/${anchor}"`), `home action links to ${anchor}`);
    assert.match(html[`guide/getting-started/${anchor}.html`], /<h1\b/, `${anchor} guide has a heading`);
    assert.ok(readFileSync(join(root, "docs/.vitepress/theme/custom.css"), "utf8").includes(`[href$="getting-started/${anchor}"]`), `${anchor} retains its hero icon selector`);
  }
  assert.ok(html["index.html"].includes('href="/llms.txt"'));
  assert.ok(html["index.html"].includes('class="brand-main">automatic</span>'));
  assert.ok(html["index.html"].includes('class="brand-accent">a11y</span>'));
  assert.ok(html["index.html"].includes('class="brand-mark" aria-hidden="true"'));
  assert.doesNotMatch(html["index.html"], /<footer\b/);
  assert.match(html["index.html"], /Accessibility testing,<br\s*\/?>with evidence\./);
  assert.match(html["index.html"], /Across different frameworks/);
  assert.match(html["index.html"], /React, Vue 3, Angular 22\+, Svelte 5\+, plain HTML, and web components\./);
});

test("each page has canonical, social, and application metadata", () => {
  const version = JSON.parse(readFileSync(join(root, "package.json"), "utf8")).version;
  for (const page of pageList) {
    const text = html[page.out];
    const canonical = `https://automatica11y.dev${prefix}${page.route}`;
    assert.ok(text.includes(`<link rel="canonical" href="${canonical}">`), `${page.route} has a clean canonical URL`);
    assert.match(text, /<meta property="og:site_name" content="automatica11y">/);
    assert.match(text, /<meta property="og:image" content="https:\/\/automatica11y\.dev\/og\.png">/);
    assert.match(text, /<meta property="og:image:alt" content="automatica11y: test accessibility and compare results for web pages, Storybook builds, and npm components\."/);
    assert.match(text, /<meta name="twitter:card" content="summary_large_image">/);
    assert.match(text, /<meta name="twitter:image" content="https:\/\/automatica11y\.dev\/og\.png">/);
    assert.match(text, /<link rel="icon" type="image\/svg\+xml" href="\/favicon\.svg">/);
    const match = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(text);
    assert.ok(match, `${page.route} has JSON-LD`);
    /** @type {{ "@graph": Record<string, unknown>[] }} */
    const data = JSON.parse(match[1]);
    const application = data["@graph"].find((item) => item["@type"] === "SoftwareApplication");
    const webpage = data["@graph"].find((item) => item["@type"] === "WebPage");
    assert.equal(application.softwareVersion, version);
    assert.equal(webpage.url, canonical);
    assert.deepEqual(webpage.about, { "@id": "https://automatica11y.dev/#software" });
  }
  for (const asset of ["og.png", "og-light.png", "home-light.svg", "home-dark.svg", "favicon.ico", "favicon.svg"]) {
    assert.deepEqual(readFileSync(join(out, asset)), readFileSync(join(root, "docs/public", asset)));
  }
});

test("internal links resolve to built clean routes and existing sections", () => {
  for (const page of pageList) {
    for (const [, href] of html[page.out].matchAll(/\shref="([^"]*)"/g)) {
      if (/^(https?:|mailto:|\/\/)/.test(href) || href.endsWith(".css")) continue;
      const pageUrl = new URL(`${prefix}${page.route}`, "https://automatica11y.dev");
      const targetUrl = new URL(href, pageUrl);
      const route = targetUrl.pathname;
      const hash = targetUrl.hash.slice(1);
      if (html[page.out].includes(`<link href="${href}" rel="alternate" type="text/markdown">`)) {
        assert.ok(existsSync(join(out, route.slice(1))), `${href} is generated Markdown`);
        continue;
      }
      assert.doesNotMatch(href, /\.md(?:#|$)/, `${page.route} does not link to Markdown`);
      if (/^\/(?:assets|fonts)\//.test(route) || /\.(?:svg|png|ico|woff2|css|js|txt|json)$/i.test(route)) {
        assert.ok(existsSync(join(out, route.slice(1))), `${href} is a built asset`);
        continue;
      }
      if (others.some((key) => route === `/${key}` || route.startsWith(`/${key}/`))) {
        assert.ok(existsSync(join(out, outFile(route))), `${page.route} links to the other version's page ${route}`);
        continue;
      }
      const target = outFile(route.startsWith(`${prefix}/`) || route === prefix ? route.slice(prefix.length) || "/" : route);
      assert.ok(html[target], `${page.route} links to built route ${route}`);
      if (hash) assert.ok(html[target].includes(`id="${hash}"`), `${page.route} links to existing anchor ${href}`);
    }
  }
});

test("old page URLs redirect to built routes and keep the visitor's anchor", () => {
  for (const [from, to] of Object.entries(redirects)) {
    assert.ok(html[outFile(to)], `${from} redirects to built route ${to}`);
    // Until the working copy is the latest version, an old address is a page of the archived latest version.
    if (current !== latest) continue;
    const text = readFileSync(join(out, outFile(from)), "utf8");
    assert.ok(text.includes(`<meta http-equiv="refresh" content="0; url=${prefix}${to}">`), `${from} refreshes to ${prefix}${to}`);
    assert.ok(text.includes(`<link rel="canonical" href="https://automatica11y.dev${prefix}${to}">`), `${from} names its canonical page`);
    assert.ok(text.includes("location.hash"), `${from} keeps the anchor`);
    assert.ok(text.includes(`<a href="${prefix}${to}">`), `${from} has a visible link`);
  }
});

test("skill pages stay synchronized with their canonical sources", () => {
  const steps = readFileSync(join(root, "skills/automatica11y-runner/SKILL.md"), "utf8");
  const sentence = /This skill turns a request into an `automatica11y` command, runs it, and writes a report from the results\./.exec(steps)[0];
  assert.ok(html["reference/agent-steps/index.html"].includes(sentence.replace(/`([^`]+)`/g, "<code>$1</code>")));
  assert.doesNotMatch(html["reference/agent-steps/index.html"], /compatibility: Needs Node/);
  const fixtures = readFileSync(join(root, "skills/automatica11y-runner/references/fixtures.md"), "utf8");
  assert.ok(fixtures.startsWith("# Writing fixtures"));
  assert.ok(html["guide/fixtures.html"].includes("<h1 id=\"write-fixtures\""));
  assert.ok(html["reference/agent-steps/fixtures.html"].includes("<h1 id=\"writing-fixtures\""), "the agent steps still show the fixtures reference");
  for (const [topic, page] of [["setup", "setup"], ["targets", "targets"], ["fixtures", "fixtures"], ["site", "site-discovery"], ["reporting", "reporting"]]) {
    assert.equal(readFileSync(join(root, "docs/src/reference/agent-steps", `${page}.md`), "utf8").trim(), `<!-- @include: ../../../../skills/automatica11y-runner/references/${topic}.md -->`);
    const heading = /^# (.+)$/m.exec(readFileSync(join(root, `skills/automatica11y-runner/references/${topic}.md`), "utf8"))?.[1] ?? "";
    assert.ok(html[`reference/agent-steps/${page}.html`].includes(heading), `${page} shows ${topic}.md`);
  }
});

test("scrollable tables have keyboard-focusable, uniquely labelled regions", () => {
  const text = html["reference/agent-steps/index.html"];
  const labels = [...text.matchAll(/<div class="scroll" role="region" tabindex="0" aria-label="([^"]+)"/g)].map((match) => match[1]);
  assert.ok(labels.length > 0);
  assert.equal(new Set(labels).size, labels.length);
  assert.equal((text.match(/<table>/g) ?? []).length, labels.length);
});

test("code-group radios have contextually labelled groups without changing their controls", () => {
  /** @type {[string, string[]][]} */
  const cases = [
    ["guide/getting-started/cli.html", ["Invocation", "Global install"]],
    ["guide/commands.html", ["`audit` command", "`compare` command", "`doctor` command"]],
    ["guide/getting-started/ci.html", ["`ci` command"]],
  ];
  for (const [page, headings] of cases) {
    const groups = [...html[page].matchAll(/<div class="vp-code-group"><div class="tabs" role="radiogroup" aria-label="([^"]+)">([\s\S]*?)<\/div><div class="blocks">/g)];
    assert.equal(groups.length, headings.length, `${page} groups have radio semantics`);
    assert.equal((html[page].match(/class="vp-code-group"/g) ?? []).length, groups.length);
    assert.deepEqual(groups.map((group) => group[1]), headings.map((heading) => `Code examples: ${heading}`));
    for (const [, , tabs] of groups) {
      const inputs = [...tabs.matchAll(/<input type="radio" name="([^"]+)" id="([^"]+)"([^>]*)>/g)];
      assert.equal(inputs.length, 6);
      assert.equal(new Set(inputs.map((input) => input[1])).size, 1);
      assert.equal(inputs.filter((input) => /\bchecked\b/.test(input[3])).length, 1);
      assert.match(inputs[0][3], /\bchecked\b/);
      for (const [, , id] of inputs) assert.ok(tabs.includes(`for="${id}"`), `${id} retains its label`);
    }
  }
});

test("Pantoken plum styling and responsive pattern are included", () => {
  const styles = readdirSync(join(out, "assets"))
    .filter((name) => name.endsWith(".css"))
    .map((name) => readFileSync(join(out, "assets", name), "utf8"))
    .join("\n");
  assert.match(styles, /:root\[data-pantoken-color=plum\]/);
  assert.match(styles, /--brand-mark-image:url\(["']?\/favicon\.svg/);
  assert.doesNotMatch(styles, /object-position:-100px/);
  assert.match(styles, /--vp-c-text-1:var\(--instui-color-text-base\)/);
  assert.match(styles, /--vp-c-brand-1:var\(--instui-color-institutional-brand-primary\)/);
  assert.match(styles, /--vp-button-brand-bg:var\(--instui-primitive-color-plum-plum150\)/);
  assert.match(styles, /radial-gradient\(circle at 16px 16px/);
  assert.match(styles, /background-size:32px 32px/);
  assert.doesNotMatch(styles, /repeating-linear-gradient/);
  assert.match(styles, /background-position:(?:100% 0|right top)/);
  assert.match(styles, /mask-composite:intersect/);
  assert.match(styles, /linear-gradient\((?:270deg|to left),\s*(?:#000|black),\s*(?:#0000|transparent) 66\.666\d*%\)/);
  assert.match(styles, /linear-gradient\((?:(?:180deg|to bottom),\s*)?(?:#000|black),\s*(?:#0000|transparent) 66\.666\d*%\)/);
  assert.match(styles, /--vp-code-bg:var\(--instui-color-background-muted\)/);
  for (const name of ["home-light.svg", "home-dark.svg"]) {
    const background = readFileSync(join(out, name), "utf8");
    assert.match(background, /<stop offset="0\.333" stop-color="black"\/>/);
    assert.match(background, /<pattern id="dots" width="32" height="32"/);
    assert.match(background, /<circle cx="16" cy="16" r="2\.5"/);
    assert.doesNotMatch(background, /viewBox=/);
  }
  assert.match(styles, /--vp-nav-home-bg-color:var\(--vp-c-bg\)/);
  assert.match(styles, /html\[data-pantoken-color=plum\]\s+\.VPNavBar\.home:{1,2}before\{background-color:var\(--vp-c-bg\)/);
  assert.doesNotMatch(styles, /VPHomeHero::before/);
  assert.match(styles, /prefers-reduced-motion:\s*reduce/);
  assert.match(styles, /@pantoken\/vitepress|--vp-c-text-1:var\(--instui-color-text-base\)/);
});

test("README preview and public domain remain correct", () => {
  const readme = readFileSync(join(root, "README.md"), "utf8");
  assert.match(readme, /^\[\!\[automatica11y Open Graph preview\]\(https:\/\/automatica11y\.dev\/og\.png\)\]\(https:\/\/automatica11y\.dev\/\)/);
  assert.match(readme, /\(https:\/\/automatica11y\.dev\/\)/);
  assert.match(readFileSync(join(out, "404.html"), "utf8"), /<title>Page not found - automatica11y<\/title>/);
  const llms = readFileSync(join(out, "llms.txt"), "utf8");
  assert.match(llms, /^# .+/m);
  // llms.txt documents the latest release only: the newest archive once one exists, else the working copy.
  const latestRoutes = latest === current
    ? pageList.slice(1).map((page) => page.route)
    : listFiles(join(root, "docs/current")).filter((name) => name.endsWith(".md") && !["index.md", "404.md"].includes(name) && !name.startsWith("snapshot/")).map((name) => `/${name.replace(/\.md$/, "")}`);
  for (const route of latestRoutes) assert.ok(llms.includes(`${route.replace(/\/$/, "")}.md`), `llms.txt lists ${route}`);
  if (latest !== current) assert.ok(!llms.includes("/reference/"), "llms.txt leaves out the unreleased pages");
  assert.ok(existsSync(join(out, "llms-full.txt")));
  const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
  assert.equal(pkg.homepage, "https://automatica11y.dev");
  assert.equal(pkg.devDependencies["@pantoken/vitepress"], "0.3.0");
  for (const file of [join(root, "README.md"), join(root, "AGENTS.md"), join(root, "package.json"), join(root, "docs/.vitepress/config.ts"), ...listFiles(join(root, "docs")).filter((name) => name.endsWith(".md") && !name.startsWith("node_modules")).map((name) => join(root, "docs", name))]) {
    assert.doesNotMatch(readFileSync(file, "utf8"), /github\.io/, `${file} has no old address`);
  }
});

test("the home, quick-start, runner, and API pages pass the tool's accessibility checks", { skip, timeout: 400_000 }, async () => {
  const server = await serveStatic(out);
  try {
  for (const page of ["index.html", "guide/getting-started/cli.html", "guide/commands.html", "guide/getting-started/ci.html", "guide/getting-started/ai.html", "reference/agent-steps/index.html", "api/index.html", "api/plan/interfaces/Plan.html", "api/results/interfaces/TargetResult.html"]) {
      const cwd = makeTree();
      const { io } = makeIo({ cwd, env: process.env });
      const code = await main(["audit", `${server.origin}/${current}/${page}`, "--tiers", "rules,conditions"], io);
      assert.equal(code, 0);
      const results = parseResults(JSON.parse(readFileSync(reportPath(cwd, "results.json"), "utf8")));
      const tiers = results.targets[0].archetypes.page.configs[0].tiers;
      for (const [engine, result] of Object.entries(tiers.rules.engines)) assert.deepEqual(result.violations.map((violation) => violation.ruleId), [], `${page}: ${engine} violations`);
      assert.deepEqual(tiers.conditions.checks.filter((check) => check.result === "fail" || check.result === "error").map((check) => `${check.name}: ${check.detail}`), [], `${page}: conditions`);
    }
  } finally {
    await server.close();
  }
});