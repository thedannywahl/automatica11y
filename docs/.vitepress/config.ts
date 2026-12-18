import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type MarkdownIt from "markdown-it";
import type { Plugin } from "vite";
import { defineVersionedConfig } from "@viteplus/versions";
import type { DefaultTheme, UserConfig } from "vitepress";
import llmstxt from "vitepress-plugin-llms";
import redirects from "./redirects.json" with { type: "json" };
import { docsVersions } from "./versions.js";
import { publishSchemas } from "../../scripts/docs-schema.js";
import { banner, type BannerThemeConfig } from "vitepress-plugin-banner";
import { frozenLlmsSidebar, frozenNavs, frozenSidebars, llmsSidebar, navSnapshot, sidebar } from "./config/sidebar.ts";

const hostname = "https://automatica11y.dev";
/** The switcher shows the version being read. Its name starts with that text, so a screen reader hears what's on screen. */
const switcher = (key: string) => ({
  component: "VersionSwitcher",
  props: { label: `Version: ${key === versions.latest ? `${key} (latest)` : key}` },
});
const description = "Test and compare the accessibility of web pages, Storybook builds, and npm component libraries.";
const repo = "https://github.com/thedannywahl/automatica11y";
const root = fileURLToPath(new URL("../../", import.meta.url));
// `vitepress build` and `vitepress preview` publish the registry as it is. Anything else is local development, where a
// working copy without a preview is served in the latest version's place.
const development = !["build", "preview"].includes(process.argv[2] ?? "");
const versions = docsVersions({ development });
// The version keys whose pages were frozen, and so keep their own sidebar and navigation.
const frozenKeys = versions.authoring ? versions.archived : [versions.latest, ...versions.archived];
// The version keys that show the working copy's own look: the preview, or the latest while it's being written.
const workingKeys = [versions.working].filter((key): key is string => key !== undefined);
// llms.txt documents the latest release only.
const llmsSource = versions.authoring
  ? { workDir: resolve(root, "docs/src"), sidebar: llmsSidebar }
  : { workDir: resolve(root, "docs/current"), sidebar: frozenLlmsSidebar(versions.latest) };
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
  md.renderer.rules.table_open = (_tokens, _index, _options, env) => {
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

type VersionsConfig = {
  current: string;
  latest: string;
  sources: string;
  archive: string;
  versions: Record<string, { label: string; path?: string }>;
  canonical: boolean;
  versionSwitcher: false;
};

/** The plugin's own config type is too deep for TypeScript to check. This is the shape this site passes it. */
const defineSiteConfig = defineVersionedConfig as unknown as (
  configuration: Omit<UserConfig<BannerThemeConfig>, "themeConfig"> & {
    versionsConfig: VersionsConfig;
    themeConfig: Record<string, unknown>;
  },
) => UserConfig<DefaultTheme.Config>;

export default defineSiteConfig({
  lang: "en",
  versionsConfig: {
    current: versions.latest,
    latest: versions.latest,
    sources: versions.latestDir,
    archive: "archive",
    versions: versions.next ? { next: { label: "next", path: "src" } } : {},
    // The plugin writes its own canonical link on archived pages. Latest pages get theirs from transformHead.
    canonical: true,
    versionSwitcher: false,
  },
  title: "automatica11y",
  titleTemplate: false,
  description,
  outDir: "../site",
  cleanUrls: true,
  sitemap: { hostname },
  // The working copy is published only as a preview, and the frozen latest release is hidden while it is being edited.
  srcExclude: ["engineering-log.md", "**/api/modules.md", ...(versions.authoring ? ["current/**"] : versions.next ? [] : ["src/**"])],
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
    const isLatest = [versions.latest, ...workingKeys].some((key) => path === key || path.startsWith(`${key}/`)) && pageData.relativePath !== "404.md";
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
      ...(isLatest ? [["link", { rel: "canonical", href: url }] as [string, Record<string, string>]] : []),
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
    if ([versions.latest, ...workingKeys].some((key) => pageData.relativePath === `${key}/index.md`)) {
      return { title: "automatica11y: Accessibility Testing and Comparison" };
    }
    return { title: `${pageData.title.replace(/\.$/, "")} - automatica11y` };
  },
  transformHtml(html) {
    return html
      // The versions plugin renders the site's root 404 page itself, with VitePress's default title.
      .replace("<title>404</title>", "<title>Page not found - automatica11y</title>")
      .replace(/<html([^>]*)>/, (tag) =>
        tag.includes("data-pantoken-color") ? tag : tag.replace(/>$/, ' data-pantoken-color="plum">'),
      )
      .replace(/<div class="VPContent([^"]*)" id="VPContent"/, (tag, classes) =>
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
    plugins: [banner(), docsContentPlugin, pantokenRootPlugin, llmstxt(llmsSource)],
    build: { cssTarget: "chrome130" },
  },
  buildEnd(siteConfig) {
    mkdirSync(siteConfig.outDir, { recursive: true });
    writeFileSync(resolve(siteConfig.outDir, ".nojekyll"), "");
    const write = (from: string, to: string) => {
      const file = resolve(siteConfig.outDir, from === "/" ? "index.html" : from.endsWith("/") ? `${from.slice(1)}index.html` : `${from.slice(1)}.html`);
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, redirectPage(to));
    };
    // Old page URLs go straight to the latest version of the page they became.
    // A page's address without a version opens the latest version of that page.
    const source = `${versions.latestDir}/`;
    const latestRoutes = new Set<string>();
    for (const page of siteConfig.pages) {
      if (!page.startsWith(source) || page === `${source}index.md` || page === `${source}404.md`) continue;
      const route = `/${page.slice(source.length).replace(/\.md$/, "").replace(/(^|\/)index$/, "$1")}`;
      latestRoutes.add(route);
      write(route, `/${versions.latest}${route}`);
    }
    // An old address goes to the page it became, once the latest version has that page. Until then the old
    // address is a page of its own in the latest version, and the loop above already covers it.
    for (const [from, to] of Object.entries(redirects)) {
      if (!latestRoutes.has(from) && latestRoutes.has(to)) write(from, `/${versions.latest}${to}`);
    }
    // Each version's schemas are served from /schemas/<version>/, and again beside that version's pages.
    publishSchemas({
      outDir: siteConfig.outDir,
      latest: versions.latest,
      folders: {
        ...(versions.next ? { next: "src" } : {}),
        [versions.latest]: versions.latestDir,
        ...Object.fromEntries(versions.archived.map((key) => [key, `archive/${key}`])),
      },
    });
  },
  themeConfig: {
    search: { provider: "local" },
    siteTitle: '<span class="brand-mark" aria-hidden="true"></span><span class="brand-main">automatic</span><span class="brand-accent">a11y</span>',
    nav: {
      root: [
        ...navSnapshot,
        ...(versions.versions.length > 1 ? [switcher(versions.working ?? versions.latest)] : []),
      ],
      // An archived version keeps the navigation it was frozen with, plus the switcher.
      ...Object.fromEntries(Object.entries(frozenNavs(frozenKeys, versions.latest)).map(([key, items]) => [key, [...items, switcher(key)]])),
    },
    // Tells the page whether /next/ is a live preview or one that has been released.
    preview: versions.next !== undefined,
    banner: {
      position: "nav-bottom",
      role: false,
      rules: [
        {
          id: "next",
          label: "Preview",
          message: "You're viewing documentation for the next release.",
          color: "important",
          link: { text: "View the current release.", href: "/" },
        },
        {
          id: "archive",
          label: "Archived",
          message: "You're viewing documentation for an older release.",
          color: "warning",
          link: { text: "View the current release.", href: "/" },
        },
      ],
    },
    sidebar: { ...sidebar, ...frozenSidebars(frozenKeys, versions.latest) },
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