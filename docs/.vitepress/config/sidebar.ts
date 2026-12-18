import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { DefaultTheme } from "vitepress";

const docsRoot = join(dirname(fileURLToPath(import.meta.url)), "../..");

export const sectionLink = (text: string, link: string): DefaultTheme.SidebarItem => ({ items: [{ text, link }] });

// Setting `collapsed` makes a group collapsible. Groups start open so the whole section is visible.
const open = (groups: DefaultTheme.SidebarItem[]): DefaultTheme.SidebarItem[] => groups.map((group) => ({ ...group, collapsed: false }));

export const guideGroups: DefaultTheme.SidebarItem[] = open([
  { text: "Concepts", items: [
    { text: "How it works", link: "/guide/concepts/how-it-works" },
    { text: "What a result means", link: "/guide/concepts/results" },
    { text: "Limits", link: "/guide/concepts/limits" },
  ] },
  { text: "Get started", items: [
    { text: "From the command line", link: "/guide/getting-started/cli" },
    { text: "In CI/CD", link: "/guide/getting-started/ci" },
    { text: "With an AI agent", link: "/guide/getting-started/ai" },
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

export const referenceGroups: DefaultTheme.SidebarItem[] = open([
  { text: "Command line", items: [
    { text: "Overview", link: "/reference/cli/" },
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
  { text: "Checks", items: [
    { text: "Overview", link: "/reference/checks/" },
    { text: "Rules", link: "/reference/checks/rules" },
    { text: "Interactions", link: "/reference/checks/interactions" },
    { text: "Computed checks", link: "/reference/checks/computed" },
    { text: "Conditions", link: "/reference/checks/conditions" },
    { text: "Virtual screen reader", link: "/reference/checks/virtual-screen-reader" },
    { text: "Archetypes", link: "/reference/checks/archetypes" },
  ] },
  { text: "Configuration", items: [
    { text: "Overview", link: "/reference/configuration/" },
    { text: "Crawler config module", link: "/reference/configuration/crawler-module" },
  ] },
  { text: "Output files", items: [
    { text: "Overview", link: "/reference/output/" },
    { text: "results.json", link: "/reference/output/results-json" },
    { text: "mapping.json", link: "/reference/output/mapping-json" },
    { text: "report.md", link: "/reference/output/report-md" },
  ] },
  { text: "Specification", items: [
    { text: "plan.json schema", link: "/reference/specification/plan-format" },
    { text: "Configuration schema", link: "/reference/specification/config-format" },
  ] },
  { text: "The tool", items: [
    { text: "GitHub Action inputs and outputs", link: "/reference/github-action" },
    { text: "ARIA-AT fixtures", link: "/reference/aria-at-fixtures" },
    { text: "License and attribution", link: "/reference/license" },
  ] },
  { text: "Agent steps", items: [
    { text: "Overview", link: "/reference/agent-steps/" },
    { text: "Fixing the setup", link: "/reference/agent-steps/setup" },
    { text: "Writing targets", link: "/reference/agent-steps/targets" },
    { text: "Writing fixtures", link: "/reference/agent-steps/fixtures" },
    { text: "Discovering a site", link: "/reference/agent-steps/site-discovery" },
    { text: "Writing the report", link: "/reference/agent-steps/reporting" },
  ] },
]);

/** What TypeDoc writes about a module, before the site reshapes it. */
type GeneratedItem = { text: string; link?: string; items?: GeneratedItem[] };

/** TypeDoc links to `.md` files, and the site's routes don't have the extension. */
const route = (link: string | undefined) => link?.replace(/\.md$/, "");

/**
 * The API pages, as sidebar groups. TypeDoc writes `typedoc-sidebar.json` with a group for each kind of
 * declaration inside each module. These modules only hold interfaces, so that level is dropped and a module lists
 * its interfaces directly. A group is a heading that collapses, not a page.
 */
export function apiGroups(file = join(docsRoot, "src/api/typedoc-sidebar.json")): DefaultTheme.SidebarItem[] {
  if (!existsSync(file)) throw new Error("The API pages are missing. Generate them with npm run docs:api.");
  const modules = JSON.parse(readFileSync(file, "utf8")) as GeneratedItem[];
  return open(
    modules.map((module) => ({
      text: module.text.charAt(0).toUpperCase() + module.text.slice(1),
      items: (module.items ?? []).flatMap((kind) => kind.items ?? []).map((item) => ({ text: item.text, link: route(item.link) })),
    })),
  );
}

export const apiItems: DefaultTheme.SidebarItem[] = apiGroups();

// llms.txt lists each page once. The site sidebars repeat the section links.
export const llmsSidebar: DefaultTheme.SidebarItem[] = [
  { text: "Guide", items: [{ text: "What is automatica11y?", link: "/guide/" }, ...guideGroups] },
  {
    text: "Reference",
    items: [
      { text: "Reference", link: "/reference/" },
      ...referenceGroups,
    ],
  },
  { text: "API", items: [{ text: "API", link: "/api/" }, ...apiItems] },
];

/** The site sidebar, keyed by section. The release step freezes it into each archived version. */
export const sidebar: DefaultTheme.Sidebar = {
  "/guide/": [sectionLink("Guide", "/guide/"), ...guideGroups, sectionLink("Reference", "/reference/"), sectionLink("API", "/api/")],
  "/reference/": [sectionLink("Guide", "/guide/"), sectionLink("Reference", "/reference/"), ...referenceGroups, sectionLink("API", "/api/")],
  "/api/": [sectionLink("Guide", "/guide/"), sectionLink("Reference", "/reference/"), sectionLink("API", "/api/"), ...apiItems],
};

/** Where a frozen version lives: the latest release is `docs/current`, and older ones are in `docs/archive`. */
const frozenDir = (key: string, latest: string) => (key === latest ? join(docsRoot, "current") : join(docsRoot, "archive", key));

/** The top navigation of the working copy, which a frozen version saves as `snapshot/nav.json`. */
export const navSnapshot: DefaultTheme.NavItem[] = [
  { text: "Guide", link: "/guide/", activeMatch: "/guide/" },
  { text: "Reference", link: "/reference/", activeMatch: "/reference/" },
  { text: "API", link: "/api/", activeMatch: "/api/" },
];

/**
 * Each frozen version keeps the sidebar it had when it was frozen, because the pages it links to may have moved
 * or gone away since. The current sidebar applies to the working copy.
 */
export function frozenSidebars(versions: string[], latest: string): DefaultTheme.Sidebar {
  const frozen: Record<string, DefaultTheme.SidebarItem[]> = {};
  for (const key of versions) {
    const file = join(frozenDir(key, latest), "snapshot/sidebar.json");
    if (!existsSync(file)) throw new Error(`The ${key} documentation has no snapshot/sidebar.json. Freeze it with scripts/docs-freeze.js.`);
    for (const [route, items] of Object.entries(JSON.parse(readFileSync(file, "utf8")) as Record<string, DefaultTheme.SidebarItem[]>)) {
      frozen[`/${key}${route}`] = items;
    }
  }
  return frozen;
}

/**
 * The navigation each frozen version had when it was frozen, keyed by version. The plugin prefixes these links
 * with the version, and a version without an entry uses the working copy's navigation.
 */
export function frozenNavs(versions: string[], latest: string): Record<string, DefaultTheme.NavItem[]> {
  const frozen: Record<string, DefaultTheme.NavItem[]> = {};
  for (const key of versions) {
    const file = join(frozenDir(key, latest), "snapshot/nav.json");
    if (existsSync(file)) frozen[key] = JSON.parse(readFileSync(file, "utf8"));
  }
  return frozen;
}

/** The sidebar the latest release was frozen with, flattened for the llms.txt table of contents. */
export function frozenLlmsSidebar(latest: string): DefaultTheme.SidebarItem[] {
  const file = join(frozenDir(latest, latest), "snapshot/sidebar.json");
  const frozen = JSON.parse(readFileSync(file, "utf8")) as Record<string, DefaultTheme.SidebarItem[]>;
  return Object.values(frozen).flat();
}
