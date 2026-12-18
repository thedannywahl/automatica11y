#!/usr/bin/env node
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { readRegistry, seriesOf, writeRegistry } from "../docs/.vitepress/versions.js";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

/** @param {string} dir @returns {string[]} */
function markdownFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? markdownFiles(path) : entry.name.endsWith(".md") ? [path] : [];
  });
}

/** @param {string} source */
const stripFrontmatter = (source) => source.replace(/^---\n[\s\S]*?\n---\n/, "");

/**
 * Replace the two VitePress ways of pulling in another file with the file's text, so a frozen page doesn't change
 * when the file it came from does. Only plain paths are supported. Any other form is an error.
 * @param {string} file The markdown file, from its original location.
 * @param {string} text Its text.
 * @param {string} base The folder its relative paths started from.
 */
export function inlineIncludes(file, text, base) {
  const read = (/** @type {string} */ path) => {
    const source = resolve(base, path);
    if (!existsSync(source)) throw new Error(`${file}: ${path} does not exist.`);
    return readFileSync(source, "utf8");
  };
  return text
    .split("\n")
    .map((line) => {
      const include = /^<!--\s*@include:\s*(.+?)\s*-->\s*$/.exec(line);
      if (include) {
        if (/[#{]/.test(include[1])) throw new Error(`${file}: the include "${include[1]}" has a region or line range. Freezing only supports a plain path.`);
        return stripFrontmatter(read(include[1])).trimEnd();
      }
      if (line.startsWith("<<<")) {
        const code = /^<<<\s+(\S+?)(?:\{(\w+)\})?\s*$/.exec(line);
        if (!code || /[#{]/.test(code[1])) throw new Error(`${file}: the code import "${line}" has a region or line range. Freezing only supports a plain path with an optional language.`);
        return `\`\`\`${code[2] ?? ""}\n${read(code[1]).trimEnd()}\n\`\`\``;
      }
      return line;
    })
    .join("\n");
}

/**
 * Freeze the working copy of the documentation: a copy of `docs/src` at `docs/<to>` with every included file written
 * into the page, and the sidebar and navigation saved beside it.
 * @param {{ to: string, root?: string, sidebar?: unknown, nav?: unknown }} options
 */
export function freezeDocs({ to, root: base = root, sidebar, nav }) {
  const source = join(base, "docs/src");
  const target = join(base, "docs", to);
  if (existsSync(target)) throw new Error(`docs/${to} already exists. A frozen version is never overwritten.`);
  mkdirSync(dirname(target), { recursive: true });
  try {
    cpSync(source, target, { recursive: true });
    for (const file of markdownFiles(target)) {
      const original = join(source, file.slice(target.length + 1));
      writeFileSync(file, inlineIncludes(original, readFileSync(file, "utf8"), dirname(original)));
    }
    mkdirSync(join(target, "snapshot"), { recursive: true });
    if (sidebar) writeFileSync(join(target, "snapshot/sidebar.json"), `${JSON.stringify(sidebar, null, 2)}\n`);
    if (nav) writeFileSync(join(target, "snapshot/nav.json"), `${JSON.stringify(nav, null, 2)}\n`);
  } catch (error) {
    rmSync(target, { recursive: true, force: true });
    throw error;
  }
  return target;
}

/**
 * Make a release's documentation the latest version. The working copy becomes `docs/current`, the previous latest
 * moves to `docs/archive`, and the preview that was being written is over. A patch to the latest series refreshes
 * `docs/current` from the working copy, unless a preview is in progress, because then the working copy is the preview.
 * @param {{ series: string, root?: string, sidebar?: unknown, nav?: unknown }} options
 * @returns {string} What happened.
 */
export function promoteDocs({ series, root: base = root, sidebar, nav }) {
  if (!/^\d+(?:\.\d+)?$/.test(series)) throw new Error(`"${series}" isn't a version series such as 0.14 or 1.`);
  const docs = join(base, "docs");
  const registry = readRegistry(docs);
  if (series === registry.latest) {
    if (registry.next) return `A preview of ${registry.next} is in progress, so docs/current stays as released.`;
    rmSync(join(docs, "current"), { recursive: true, force: true });
    freezeDocs({ to: "current", root: base, sidebar, nav });
    return `Refreshed docs/current for ${series} from docs/src.`;
  }
  if (registry.next && registry.next !== series) {
    throw new Error(`docs/src is the preview of ${registry.next}, so it can't be frozen as ${series}.`);
  }
  if (existsSync(join(docs, "archive", registry.latest))) throw new Error(`docs/archive/${registry.latest} already exists.`);
  mkdirSync(join(docs, "archive"), { recursive: true });
  renameSync(join(docs, "current"), join(docs, "archive", registry.latest));
  try {
    freezeDocs({ to: "current", root: base, sidebar, nav });
  } catch (error) {
    renameSync(join(docs, "archive", registry.latest), join(docs, "current"));
    throw error;
  }
  writeRegistry({ latest: series, versions: [series, ...registry.versions] }, docs);
  return `Froze docs/src as docs/current (${series}) and moved ${registry.latest} to docs/archive/${registry.latest}.`;
}

/**
 * What a release of this package version does to the documentation. A prerelease (`0.14.0-rc.1`) previews its series
 * at /next/ and leaves the latest release alone. A stable version promotes its series.
 * @param {{ version: string, root?: string, sidebar?: unknown, nav?: unknown }} options
 * @returns {string} What happened.
 */
export function releaseDocs({ version, root: base = root, sidebar, nav }) {
  const [core, prerelease] = version.split("-");
  const series = seriesOf(core);
  if (!prerelease) return promoteDocs({ series, root: base, sidebar, nav });
  const docs = join(base, "docs");
  const registry = readRegistry(docs);
  if (registry.versions.includes(series)) return `${version} is a prerelease of ${series}, which is already released, so the documentation stays as it is.`;
  if (registry.next === series) return `docs/src stays published at /next/ as the preview of ${series}.`;
  writeRegistry({ ...registry, next: series }, docs);
  return `docs/src is now published at /next/ as the preview of ${series}.`;
}

/**
 * Start a preview: from now on docs/src is published at /next/.
 * @param {{ series: string, root?: string }} options
 */
export function startPreview({ series, root: base = root }) {
  const docs = join(base, "docs");
  const registry = readRegistry(docs);
  if (!/^\d+(?:\.\d+)?$/.test(series)) throw new Error(`"${series}" isn't a version series such as 0.14 or 1.`);
  if (registry.next) throw new Error(`A preview of ${registry.next} already exists.`);
  if (registry.versions.includes(series)) throw new Error(`${series} is already released.`);
  writeRegistry({ ...registry, next: series }, docs);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [mode, value] = process.argv.slice(2);
  const usage = "Usage: node scripts/docs-freeze.js --release | --snapshot | --preview <series>";
  if (mode === "--preview" && value) {
    startPreview({ series: value });
    console.log(`docs/src is now published at /next/ as the preview of ${value}.`);
  } else if (mode === "--release" || mode === "--snapshot") {
    const { sidebar, navSnapshot } = await import(pathToFileURL(join(root, "docs/.vitepress/config/sidebar.ts")).href);
    const version = JSON.parse(readFileSync(join(root, "package.json"), "utf8")).version;
    if (mode === "--release") {
      console.log(releaseDocs({ version, sidebar, nav: navSnapshot }));
      process.exit(0);
    }
    const series = readRegistry(join(root, "docs")).latest;
    if (mode === "--snapshot" && readRegistry(join(root, "docs")).next) {
      console.error("A preview is in progress, so docs/src isn't the latest release. Edit docs/current directly.");
      process.exit(1);
    }
    console.log(promoteDocs({ series, sidebar, nav: navSnapshot }));
  } else {
    console.error(usage);
    process.exit(2);
  }
}
