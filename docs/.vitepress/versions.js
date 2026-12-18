import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const docsRoot = join(dirname(fileURLToPath(import.meta.url)), "..");

/**
 * The version series a package version belongs to. While the major version is 0 the series is the major and minor
 * (`0.13`). From 1.0 on it is the major version alone (`1`), the same rule the runner skill uses.
 * @param {string} version
 */
export function seriesOf(version) {
  const [major, minor] = version.split(".");
  return major === "0" ? `${major}.${minor}` : major;
}

/** @typedef {{ latest: string, next?: string, versions: string[] }} Registry */

/** @param {string} [root] The docs folder. */
const registryPath = (root = docsRoot) => join(root, ".vitepress/versions.json");

/**
 * The release-managed list of documentation versions. `latest` is the newest frozen series, `versions` lists every
 * frozen series (newest first), and `next` names the series being previewed at `/next/`. Without `next`, nothing is
 * published from `docs/src`.
 * @param {string} [root] The docs folder.
 * @returns {Registry}
 */
export function readRegistry(root = docsRoot) {
  const registry = JSON.parse(readFileSync(registryPath(root), "utf8"));
  if (typeof registry.latest !== "string" || !Array.isArray(registry.versions) || registry.versions[0] !== registry.latest) {
    throw new Error("docs/.vitepress/versions.json needs a latest series that heads its versions list.");
  }
  return registry;
}

/**
 * @param {Registry} registry
 * @param {string} [root] The docs folder.
 */
export function writeRegistry(registry, root = docsRoot) {
  const { latest, next, versions } = registry;
  writeFileSync(registryPath(root), `${JSON.stringify({ latest, ...(next ? { next } : {}), versions }, null, 2)}\n`);
}

/**
 * Which documentation versions the site serves, and where each one's pages live.
 *
 * `docs/current` is the latest release and `docs/archive/<series>` holds the older ones. All are frozen. `docs/src`
 * is the working copy. It is published at `/next/` only while the registry names a preview. Otherwise it is
 * published nowhere, and `development` serves it in the latest version's place so edits can be previewed.
 * @param {{ root?: string, development?: boolean }} [options]
 */
export function docsVersions({ root = docsRoot, development = false } = {}) {
  const registry = readRegistry(root);
  const archived = registry.versions.filter((key) => key !== registry.latest);
  const found = existsSync(join(root, "archive"))
    ? readdirSync(join(root, "archive"), { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => entry.name)
    : [];
  if ([...found].sort().join() !== [...archived].sort().join()) {
    throw new Error(`docs/archive holds ${found.join(", ") || "nothing"} but versions.json lists ${archived.join(", ") || "nothing"}.`);
  }
  const preview = registry.next !== undefined;
  const authoring = development && !preview;
  return {
    latest: registry.latest,
    /** The series being previewed at /next/, if any. */
    next: registry.next,
    /** Frozen versions other than the latest, newest first. */
    archived,
    /** Dev only: no preview exists, so docs/src is served as the latest version. */
    authoring,
    /** The version key docs/src is served under, or undefined when it isn't served. */
    working: preview ? "next" : authoring ? registry.latest : undefined,
    /** Where the latest version's pages are, relative to the docs folder. */
    latestDir: authoring ? "src" : "current",
    /** Every version the switcher lists, newest first. */
    versions: [...(preview ? ["next"] : []), registry.latest, ...archived],
  };
}
