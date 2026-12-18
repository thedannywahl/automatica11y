#!/usr/bin/env node
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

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
 * Freeze the working copy of the documentation as an archived version: a copy of `docs/src` with every included
 * file written into the page, and the sidebar saved beside it.
 * @param {{ series: string, root?: string, sidebar?: unknown }} options
 */
export function freezeDocs({ series, root: base = root, sidebar }) {
  if (!/^\d+(?:\.\d+)?$/.test(series)) throw new Error(`"${series}" isn't a version series such as 0.14 or 1.`);
  const source = join(base, "docs/src");
  const target = join(base, "docs/archive", series);
  if (existsSync(target)) throw new Error(`docs/archive/${series} already exists. A frozen version is never overwritten.`);
  mkdirSync(dirname(target), { recursive: true });
  try {
    cpSync(source, target, { recursive: true });
    for (const file of markdownFiles(target)) {
      const original = join(source, file.slice(target.length + 1));
      writeFileSync(file, inlineIncludes(original, readFileSync(file, "utf8"), dirname(original)));
    }
    mkdirSync(join(target, "snapshot"), { recursive: true });
    if (sidebar) writeFileSync(join(target, "snapshot/sidebar.json"), `${JSON.stringify(sidebar, null, 2)}\n`);
  } catch (error) {
    rmSync(target, { recursive: true, force: true });
    throw error;
  }
  return target;
}

/** @param {string} version A full version such as 0.14.2. */
export function seriesOfVersion(version) {
  const [major, minor] = version.split(".");
  return major === "0" ? `${major}.${minor}` : major;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const release = process.argv[2] === "--release";
  const series = release
    ? seriesOfVersion(JSON.parse(readFileSync(join(root, "package.json"), "utf8")).version)
    : process.argv[2];
  if (!series) {
    console.error("Usage: node scripts/docs-freeze.js <series> | --release");
    process.exit(2);
  }
  if (release && existsSync(join(root, "docs/archive", series))) {
    console.log(`docs/archive/${series} already exists, so this release keeps the frozen documentation.`);
  } else {
    const { sidebar } = await import(pathToFileURL(join(root, "docs/.vitepress/config/sidebar.ts")).href);
    freezeDocs({ series, sidebar });
    console.log(`Froze the documentation as docs/archive/${series}.`);
  }
}
