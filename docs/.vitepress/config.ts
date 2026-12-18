import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type MarkdownIt from "markdown-it";
import type { Plugin } from "vite";
import { defineConfig, type DefaultTheme } from "vitepress";
import llmstxt from "vitepress-plugin-llms";
import redirects from "./redirects.json" with { type: "json" };

const hostname = "https://automatica11y.dev";
const description = "Test and compare the accessibility of web pages, Storybook builds, and npm component libraries.";
const repo = "https://github.com/thedannywahl/automatica11y";
const root = fileURLToPath(new URL("../../", import.meta.url));
const referencesDir = resolve(root, "skills/automatica11y-runner/references");
const skillFiles = [
  resolve(root, "skills/automatica11y-runner/SKILL.md"),
  ...readdirSync(referencesDir).filter((name) => name.endsWith(".md")).map((name) => resolve(referencesDir, name)),
];

const docsContentPlugin: Plugin = {
  name: "automatica11y-doc-content",
  configureServer(server) {
    server.watcher.add(skillFiles);
    server.watcher.on("change", (changedFile) => {
      if (!skillFiles.includes(resolve(changedFile))) return;
      server.ws.send({ type: "full-reload" });
    });
  },
};

const pantokenRootPlugin: Plugin = {
  name: "automatica11y-pantoken-root",
  transformIndexHtml(html) {
    return html.replace(/<html([^>]*)>/, (tag) =>
      tag.includes("data-pantoken-color") ? tag : tag.replace(/>$/, ' data-pantoken-color="plum">'),
    );
  },
};

function installAccessibleMarkdown(md: MarkdownIt) {
  const renderHeading = md.renderer.rules.heading_open;
  const renderCodeGroup = md.renderer.rules["container_code-group_open"];
  if (!renderCodeGroup) throw new Error("VitePress code-group renderer is unavailable");

  md.renderer.rules.heading_open = (tokens, index, options, env, self) => {
    env.automatica11ySectionHeading = tokens[index + 1]?.content || "this page";
    return renderHeading ? renderHeading(tokens, index, options, env, self) : self.renderToken(tokens, index, options);
  };
  md.renderer.rules.table_open = (tokens, index, options, env, self) => {
    const heading = env.automatica11ySectionHeading || "this page";
    const counts = env.automatica11yTableCounts ??= new Map();
    const count = (counts.get(heading) ?? 0) + 1;
    counts.set(heading, count);
    const label = `Table: ${heading.replace(/\.$/, "")}${count > 1 ? ` (${count})` : ""}`;
    return `<div class="scroll" role="region" tabindex="0" aria-label="${md.utils.escapeHtml(label)}">\n<table>\n`;
  };
  md.renderer.rules.table_close = () => "</table>\n</div>\n";
  md.renderer.rules["container_code-group_open"] = (tokens, index, options, env, self) => {
    const label = md.utils.escapeHtml(`Code examples: ${env.automatica11ySectionHeading || "this page"}`);
    const html = renderCodeGroup(tokens, index, options, env, self);
    if (!html.includes('<div class="tabs">')) throw new Error("VitePress code-group tabs markup has changed");
    return html.replace('<div class="tabs">', `<div class="tabs" role="radiogroup" aria-label="${label}">`);
  };
}

function redirectPage(target: string) {
  const escaped = target.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>Page moved - automatica11y</title>
<meta name="robots" content="noindex">
<link rel="canonical" href="${hostname}${escaped}">
<meta http-equiv="refresh" content="0; url=${escaped}">
<script>location.replace(${JSON.stringify(target)} + location.hash);</script>
</head>
<body>
<p>This page moved to <a href="${escaped}">${hostname}${escaped}</a>.</p>
</body>
</html>
`;
}

const sectionLink = (text: string, link: string): DefaultTheme.SidebarItem => ({ items: [{ text, link }] });

// Setting `collapsed` makes a group collapsible. Groups start open so the whole section is visible.
const open = (groups: DefaultTheme.SidebarItem[]): DefaultTheme.SidebarItem[] => groups.map((group) => ({ ...group, collapsed: false }));

const guideGroups: DefaultTheme.SidebarItem[] = open([
  { text: "Concepts", items: [
    { text: "How it works", link: "/guide/concepts/how-it-works" },
    { text: "What a result means", link: "/guide/concepts/results" },
    { text: "Limits", link: "/guide/concepts/limits" },
  ] },
  { text: "Get started", items: [
    { text: "From the command line", link: "/guide/getting-started/cli" },
    { text: "In CI/CD", link: "/guide/getting-started/ci" },
    { text: "With an AI agent", link: "/guide/getting-started/ai" },
    { text: "Agent setup details", link: "/guide/agents" },
  ] },
  { text: "Run an audit", items: [
    { text: "Audit, compare, and doctor", link: "/guide/commands" },
    { text: "Choose targets", link: "/guide/targets" },
    { text: "Discover a site", link: "/guide/site-discovery" },
    { text: "Use the GitHub Action", link: "/guide/github-action" },
    { text: "Choose what fails the build", link: "/guide/ci-gates" },
    { text: "Read a report", link: "/guide/reports" },
  ] },
  { text: "Fixtures", items: [
    { text: "Write fixtures", link: "/guide/fixtures" },
    { text: "Fixture examples", link: "/guide/fixture-examples" },
    { text: "Fixture options", link: "/guide/fixture-options" },
  ] },
]);

const referenceGroups: DefaultTheme.SidebarItem[] = open([
  { text: "Command line", link: "/reference/cli/", items: [
    { text: "Commands", link: "/reference/cli/commands" },
    { text: "Options", link: "/reference/cli/options" },
    { text: "Exit codes", link: "/reference/cli/exit-codes" },
    { text: "Environment", link: "/reference/cli/environment" },
  ] },
  { text: "Targets and plans", items: [
    { text: "Target syntax", link: "/reference/targets/syntax" },
    { text: "Supported frameworks", link: "/reference/targets/frameworks" },
    { text: "plan.json", link: "/reference/targets/plan-json" },
  ] },
  { text: "Checks", link: "/reference/checks/", items: [
    { text: "Rules", link: "/reference/checks/rules" },
    { text: "Interactions", link: "/reference/checks/interactions" },
    { text: "Computed checks", link: "/reference/checks/computed" },
    { text: "Conditions", link: "/reference/checks/conditions" },
    { text: "Virtual screen reader", link: "/reference/checks/virtual-screen-reader" },
    { text: "Archetypes", link: "/reference/checks/archetypes" },
  ] },
  { text: "Configuration", link: "/reference/configuration/", items: [
    { text: "Crawler config module", link: "/reference/configuration/crawler-module" },
  ] },
  { text: "Output files", link: "/reference/output/", items: [
    { text: "results.json", link: "/reference/output/results-json" },
    { text: "mapping.json", link: "/reference/output/mapping-json" },
    { text: "report.md", link: "/reference/output/report-md" },
  ] },
  { text: "The tool", items: [
    { text: "GitHub Action inputs and outputs", link: "/reference/github-action" },
    { text: "ARIA-AT fixtures", link: "/reference/aria-at-fixtures" },
    { text: "License and attribution", link: "/reference/license" },
  ] },
  { text: "Agent steps", link: "/reference/agent-steps/", items: [
    { text: "Fixing the setup", link: "/reference/agent-steps/setup" },
    { text: "Writing targets", link: "/reference/agent-steps/targets" },
    { text: "Writing fixtures", link: "/reference/agent-steps/fixtures" },
    { text: "Discovering a site", link: "/reference/agent-steps/site-discovery" },
    { text: "Writing the report", link: "/reference/agent-steps/reporting" },
  ] },
]);

// llms.txt lists each page once. The site sidebars repeat the section links, and a group that has its own page
// would otherwise list only its children.
const llmsSidebar: DefaultTheme.SidebarItem[] = [
  { text: "Guide", items: [{ text: "What is automatica11y?", link: "/guide/" }, ...guideGroups] },
  {
    text: "Reference",
    items: [
      { text: "Reference", link: "/reference/" },
      ...referenceGroups.map((group) =>
        group.link ? { ...group, link: undefined, items: [{ text: group.text, link: group.link }, ...(group.items ?? [])] } : group,
      ),
    ],
  },
];

export default defineConfig({
  lang: "en",
  title: "automatica11y",
  titleTemplate: false,
  description,
  outDir: "../site",
  cleanUrls: true,
  sitemap: { hostname },
  srcExclude: ["engineering-log.md"],
  head: [
    ["link", { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" }],
    ["link", { rel: "icon", href: "/favicon.ico" }],
    ["meta", { property: "og:type", content: "website" }],
    ["meta", { property: "og:site_name", content: "automatica11y" }],
    ["meta", { property: "og:image", content: `${hostname}/og.png` }],
    ["meta", { property: "og:image:width", content: "1200" }],
    ["meta", { property: "og:image:height", content: "630" }],
    ["meta", { property: "og:image:alt", content: "automatica11y: test accessibility and compare results for web pages, Storybook builds, and npm components." }],
    ["meta", { name: "twitter:card", content: "summary_large_image" }],
    ["meta", { name: "twitter:image", content: `${hostname}/og.png` }],
  ],
  transformHead({ pageData }) {
    const title = pageData.title;
    const pageDescription = pageData.description || description;
    const path = pageData.relativePath.replace(/index\.md$/, "").replace(/\.md$/, "");
    const url = `${hostname}/${path}`;
    const version = JSON.parse(readFileSync(resolve(root, "package.json"), "utf8")).version;
    const structuredData = JSON.stringify({
      "@context": "https://schema.org",
      "@graph": [
        { "@type": "WebSite", "@id": `${hostname}/`, url: `${hostname}/`, name: "automatica11y" },
        {
          "@type": "SoftwareApplication",
          "@id": `${hostname}/#software`,
          name: "automatica11y",
          description,
          url: `${hostname}/`,
          applicationCategory: "DeveloperApplication",
          applicationSubCategory: "Accessibility testing",
          operatingSystem: "macOS, Windows, Linux",
          softwareVersion: version,
          license: "https://opensource.org/licenses/MIT",
          codeRepository: `${repo}.git`,
          downloadUrl: "https://www.npmjs.com/package/automatica11y",
        },
        {
          "@type": "WebPage",
          "@id": url,
          url,
          name: title,
          description: pageDescription,
          isPartOf: { "@id": `${hostname}/` },
          about: { "@id": `${hostname}/#software` },
        },
      ],
    }).replace(/</g, "\\u003c");
    return [
      ["link", { rel: "canonical", href: url }],
      ["meta", { name: "description", content: pageDescription }],
      ["meta", { property: "og:title", content: title }],
      ["meta", { property: "og:description", content: pageDescription }],
      ["meta", { property: "og:url", content: url }],
      ["meta", { name: "twitter:title", content: title }],
      ["meta", { name: "twitter:description", content: pageDescription }],
      ["script", { type: "application/ld+json" }, structuredData],
    ];
  },
  transformPageData(pageData) {
    if (pageData.relativePath === "index.md") {
      return { title: "automatica11y: Accessibility Testing and Comparison" };
    }
    return { title: `${pageData.title.replace(/\.$/, "")} - automatica11y` };
  },
  transformHtml(html) {
    return html
      .replace(/<html([^>]*)>/, (tag) =>
        tag.includes("data-pantoken-color") ? tag : tag.replace(/>$/, ' data-pantoken-color="plum">'),
      )
      .replace(/<div class="VPContent([^\"]*)" id="VPContent"/, (tag, classes) =>
        `${tag}${classes.includes("is-home") ? ' role="main"' : ""} tabindex="-1"`,
      )
      .replace('<aside class="VPSidebar"', '<aside class="VPSidebar" aria-label="Documentation navigation"');
  },
  markdown: {
    languageAlias: {
      ai: "txt",
      AI: "txt",
      prompt: "bash",
      skill: "markdown"
    },
    config: installAccessibleMarkdown,
  },
  vite: {
    plugins: [docsContentPlugin, pantokenRootPlugin, llmstxt({ sidebar: llmsSidebar })],
    build: { cssTarget: "chrome130" },
  },
  buildEnd(siteConfig) {
    mkdirSync(siteConfig.outDir, { recursive: true });
    writeFileSync(resolve(siteConfig.outDir, ".nojekyll"), "");
    for (const [from, to] of Object.entries(redirects)) {
      const file = resolve(siteConfig.outDir, `${from.slice(1)}.html`);
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, redirectPage(to));
    }
  },
  themeConfig: {
    search: { provider: "local" },
    siteTitle: '<span class="brand-mark" aria-hidden="true"></span><span class="brand-main">automatic</span><span class="brand-accent">a11y</span>',
    nav: [
      { text: "Guide", link: "/guide/", activeMatch: "/guide/" },
      { text: "Reference", link: "/reference/", activeMatch: "/reference/" },
    ],
    sidebar: {
      "/guide/": [
        sectionLink("Guide", "/guide/"),
        ...guideGroups,
        sectionLink("Reference", "/reference/"),
      ],
      "/reference/": [
        sectionLink("Guide", "/guide/"),
        sectionLink("Reference", "/reference/"),
        ...referenceGroups,
      ],
    },
    footer: {
      message: "Released under the MIT License",
      copyright: `automatica11y. Source on <a href="${repo}">GitHub</a>; install from <a href="https://www.npmjs.com/package/automatica11y">npm</a>.`,
    },
    socialLinks: [
      {
        icon: {
          svg: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M12 8V4H8"/><rect width="16" height="12" x="4" y="8" rx="2"/><path d="M2 14h2"/><path d="M20 14h2"/><path d="M15 13v2"/><path d="M9 13v2"/></svg>',
        },
        link: "/llms.txt",
        ariaLabel: "llms.txt - documentation for AI agents",
      },
      { icon: "github", link: repo },
    ],
  },
});