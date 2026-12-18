import { existsSync, readFileSync, readdirSync } from "node:fs";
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

/**
 * Which documentation versions the site serves.
 *
 * `docs/src` holds the working copy. Each folder in `docs/archive` is a frozen release series. Before the first
 * archive exists, `docs/src` is the latest version and carries the package's own series as its label. Once an
 * archive exists, the newest one is the latest version and `docs/src` is served as `next`.
 * @param {{ root?: string, packageVersion?: string }} [options]
 * @returns {{ latest: string, current: string, archived: string[], versions: string[], next: boolean }}
 */
export function docsVersions({ root = docsRoot, packageVersion } = {}) {
  const version = packageVersion ?? JSON.parse(readFileSync(join(root, "..", "package.json"), "utf8")).version;
  const archive = join(root, "archive");
  const archived = existsSync(archive)
    ? readdirSync(archive, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map((entry) => entry.name)
        .sort((a, b) => b.localeCompare(a, "en", { numeric: true }))
    : [];
  if (!archived.length) {
    const series = seriesOf(version);
    return { latest: series, current: series, archived, versions: [series], next: false };
  }
  return { latest: archived[0], current: "next", archived, versions: ["next", ...archived], next: true };
}
