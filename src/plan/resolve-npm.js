import { execFile, execFileSync } from "node:child_process";
import { existsSync, readFileSync, realpathSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { isAsset } from "../frameworks/html.js";
import { ADAPTERS } from "../frameworks/index.js";
import { checkExports, notExportedMessage } from "./subpath.js";

const FIELDS = ["name", "version", "peerDependencies", "dependencies", "keywords", "customElements", "deprecated", "exports", "style", "unpkg", "jsdelivr"];
const OTHER_FRAMEWORKS = {
  "solid-js": "Solid",
  preact: "Preact",
  "@builder.io/qwik": "Qwik",
  "ember-source": "Ember",
};
const WEB_COMPONENT_BASES = ["lit", "lit-element", "@lit/reactive-element", "@stencil/core", "@microsoft/fast-element", "@polymer/polymer"];

/** @param {unknown} value @returns {value is Record<string, unknown>} */
function isRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Read a package's registry metadata without installing it.
 * @param {string} spec `name`, `name@version`, or `name@range`
 * @param {{ timeoutMs?: number, cwd?: string, run?: typeof runMetadataCommand }} [options]
 * @returns {Promise<unknown>} The metadata. Throws an Error with a plain reason when the package can't be read.
 */
export async function npmView(spec, { timeoutMs = 60_000, cwd = process.cwd(), run = runMetadataCommand } = {}) {
  /** @param {string} command @param {string[]} args */
  const execute = (command, args) => run(command, args, { cwd, timeoutMs });

  let command = "npm";
  let output;
  try {
    output = await execute(command, ["view", spec, ...FIELDS, "--json"]);
  } catch (error) {
    const text = `${error.stdout ?? ""}\n${error.stderr ?? ""}`;
    const manager = /Invalid name "([^"]+)" does not match "npm" for "packageManager"/.exec(text)?.[1]
      ?? /devEngines\.packageManager "([^"]+)" is not supported/.exec(text)?.[1];
    if (!manager) throw viewError(spec, command, error);
    command = manager;
    /** @type {Record<string, string[]>} */
    const args = {
      pnpm: ["view", spec, ...FIELDS, "--json", "--no-lockfile"],
      yarn: ["npm", "info", spec, "--fields", FIELDS.join(","), "--json"],
      bun: ["pm", "view", spec, ...FIELDS, "--json"],
      deno: ["info", "--no-lock", "--node-modules-dir=none", "--json", `npm:${spec}`],
      "vite-plus": ["info", spec, "--json"],
    };
    if (!args[manager]) throw viewError(spec, "npm", error);
    if (manager === "vite-plus") command = "vp";
    try {
      if (manager === "yarn") {
        const version = (await execute("yarn", ["--version"])).trim();
        if (/^1\./.test(version)) return await yarnClassicView(spec, execute);
      }
      output = await execute(command, args[manager]);
    } catch (fallbackError) {
      throw viewError(spec, command, fallbackError);
    }
    if (manager === "deno") {
      try {
        const info = JSON.parse(output);
        const root = info.redirects?.[info.roots?.[0]] ?? info.roots?.[0];
        const module = info.modules?.find((/** @type {{ specifier: string }} */ item) => item.specifier === root);
        const path = info.npmPackages?.[module?.npmPackage]?.localPath;
        if (typeof path !== "string") throw new Error("Missing package cache path.");
        return JSON.parse(readFileSync(join(path, "package.json"), "utf8"));
      } catch (error) {
        throw new Error(`deno couldn't read cached metadata for "${spec}": ${error instanceof Error ? error.message : String(error)}`);
      }
    }
  }
  try {
    const parsed = JSON.parse(output);
    return Array.isArray(parsed) ? parsed[parsed.length - 1] : parsed;
  } catch {
    throw new Error(`${command} returned something unreadable for "${spec}".`);
  }
}

/** @param {string} spec @param {(command: string, args: string[]) => Promise<string>} execute */
async function yarnClassicView(spec, execute) {
  const separator = spec.lastIndexOf("@");
  const name = separator > 0 ? spec.slice(0, separator) : spec;
  const range = separator > 0 ? spec.slice(separator + 1) : "latest";
  const raw = JSON.parse(await execute("yarn", ["info", name, "--json"]));
  const data = raw?.type === "inspect" ? raw.data : null;
  if (!isRecord(data) || !Array.isArray(data.versions) || !isRecord(data["dist-tags"])) {
    throw new Error(`yarn returned unreadable metadata for "${spec}".`);
  }
  const tags = data["dist-tags"];
  const tag = tags[range];
  const { maxSatisfying } = await import("semver");
  const version = typeof tag === "string" ? tag : maxSatisfying(data.versions, range);
  if (!version) throw new Error(`No matching version found for "${spec}".`);
  if (data.version === version) return data;
  const exact = JSON.parse(await execute("yarn", ["info", `${name}@${version}`, "--json"]));
  if (exact?.type !== "inspect" || !isRecord(exact.data) || exact.data.version !== version) {
    throw new Error(`yarn returned unreadable metadata for "${spec}".`);
  }
  return exact.data;
}

/** @param {string} command @param {string[]} args @param {{ cwd: string, timeoutMs: number }} options @returns {Promise<string>} */
function runMetadataCommand(command, args, { cwd, timeoutMs }) {
  return new Promise((resolve, reject) => {
    const shell = process.platform === "win32" && ["npm", "pnpm", "yarn"].includes(command);
    if (shell && args.some((arg) => /["%!\r\n]/.test(arg))) return reject(new Error("The package specification contains characters unsupported on Windows."));
    const executable = shell ? `${command}.cmd` : command;
    const safeArgs = shell ? args.map((arg) => `"${arg}"`) : args;
    execFile(executable, safeArgs, { cwd, timeout: timeoutMs, maxBuffer: 10 * 1024 * 1024, shell }, (error, stdout, stderr) => {
      if (error) reject(Object.assign(error, { stdout, stderr }));
      else resolve(stdout);
    });
  });
}

/** @param {string} spec @param {string} command @param {{ stdout?: string, stderr?: string, killed?: boolean, message: string }} error */
function viewError(spec, command, error) {
  const text = `${error.stdout ?? ""}\n${error.stderr ?? ""}`;
  if (/E404|404 Not Found|is not in this registry/.test(text)) return new Error(`"${spec}" wasn't found on npm.`);
  if (/ENOTFOUND|EAI_AGAIN|ECONNREFUSED|ETIMEDOUT|network/i.test(text)) return new Error("The npm registry couldn't be reached.");
  if (error.killed) return new Error("The npm registry didn't answer in time.");
  return new Error(`${command} couldn't read "${spec}": ${text.split("\n").find((line) => line.trim())?.trim() ?? error.message}`);
}

/**
 * Guess how a package renders from its metadata alone. React wins when both signals appear, then a custom elements manifest, then Vue, then Angular.
 * `npm` means the metadata can't say, so the run decides after it installs and loads the package.
 * @param {unknown} meta
 * @returns {{ kind: "npm-react" | "npm-vue" | "npm-angular" | "npm-svelte" | "npm-html" | "npm-wc" | "npm-unsupported" | "npm", framework: string | null, reason: string }}
 */
export function detectFlavor(meta) {
  const data = isRecord(meta) ? meta : {};
  const peers = isRecord(data.peerDependencies) ? data.peerDependencies : {};
  const deps = isRecord(data.dependencies) ? data.dependencies : {};
  const react = ADAPTERS.react.detect(data);
  if (react) return react;
  if (data.customElements) return { kind: "npm-wc", framework: "Web components", reason: "The package has a customElements manifest." };
  const vue = ADAPTERS.vue.detect(data);
  if (vue) return vue;
  const angular = ADAPTERS.angular.detect(data);
  if (angular) return angular;
  const svelte = ADAPTERS.svelte.detect(data);
  if (svelte) return svelte;
  for (const [name, label] of Object.entries(OTHER_FRAMEWORKS)) {
    if (name in peers) return { kind: "npm-unsupported", framework: label, reason: `The package needs ${label}.` };
  }
  const base = WEB_COMPONENT_BASES.find((name) => name in deps || name in peers);
  if (base) return { kind: "npm-wc", framework: "Web components", reason: `The package builds on ${base}.` };
  const html = ADAPTERS.html.detect(data);
  if (html) return html;
  return { kind: "npm", framework: null, reason: "The metadata doesn't say. The run decides after it loads the package." };
}

/** @param {string} name @param {string} source @param {string} cwd */
function readLocalPackage(name, source, cwd) {
  const requestedPath = resolve(cwd, source);
  if (!existsSync(requestedPath)) throw new Error(`Local source for ${name} wasn't found: ${requestedPath}`);
  const path = realpathSync(requestedPath);
  const stats = statSync(path);
  let text;
  let sourceType;
  if (stats.isDirectory()) {
    sourceType = "directory";
    try {
      text = readFileSync(resolve(path, "package.json"), "utf8");
    } catch {
      throw new Error(`Local source for ${name} has no readable package.json: ${path}`);
    }
  } else if (stats.isFile() && /\.t(ar\.)?gz$/i.test(path)) {
    sourceType = "tarball";
    try {
      text = execFileSync("tar", ["-xOf", path, "package/package.json"], { encoding: "utf8", maxBuffer: 1024 * 1024 });
    } catch {
      throw new Error(`Local tarball for ${name} has no readable package/package.json: ${path}`);
    }
  } else {
    throw new Error(`Local source for ${name} must be a package directory or .tgz/.tar.gz file: ${path}`);
  }
  let metadata;
  try {
    metadata = JSON.parse(text);
  } catch {
    throw new Error(`Local source for ${name} has invalid package metadata: ${path}`);
  }
  if (!isRecord(metadata) || metadata.name !== name || typeof metadata.version !== "string") {
    throw new Error(`Local source at ${path} must declare package name ${name} and a string version.`);
  }
  return { metadata: /** @type {Record<string, unknown>} */ (metadata), path, sourceType };
}

/** @param {Record<string, unknown>} metadata @param {{ name: string, requested: string | null, subpath: string | null }} entry */
function validateLocalPackage(metadata, entry) {
  if (entry.requested && entry.requested !== metadata.version) {
    throw new Error(`Local ${entry.name} is version ${metadata.version}, but the target requested ${entry.requested}. Local sources require an exact version match.`);
  }
  if (entry.subpath) {
    const result = checkExports(metadata.exports, entry.subpath);
    if (result.checked && !result.ok) throw new Error(notExportedMessage({ name: entry.name, version: typeof metadata.version === "string" ? metadata.version : null, subpath: entry.subpath, exact: result.exact, patterns: result.patterns }));
  }
}

/**
 * Fill in a classified npm target: the concrete version and the framework guess.
 * @param {import("./classify.js").ClassifiedTarget} target
 * @param {(spec: string) => Promise<unknown>} view
 * @param {Record<string, string>} [localPackages]
 * @param {string} [cwd]
 * @returns {Promise<import("./classify.js").ClassifiedTarget>}
 */
export async function resolveNpmTarget(target, view, localPackages = {}, cwd = process.cwd()) {
  if (target.status !== "ok" || target.kind !== "npm" || !target.resolved) return target;
  const { name, requested, subpath } = /** @type {{ name: string, requested: string | null, subpath: string | null }} */ (target.resolved);
  try {
    const local = localPackages[name] ? readLocalPackage(name, localPackages[name], cwd) : null;
    const metadata = local?.metadata ?? await view(`${name}@${requested ?? "latest"}`);
    if (!isRecord(metadata)) throw new Error("npm returned package metadata in an unreadable shape.");
    const meta = metadata;
    if (local) validateLocalPackage(meta, { name, requested, subpath });
    // The registry lists a package's exports, so a wrong sub-path is caught here, before anything is installed.
    if (subpath) {
      const result = checkExports(meta.exports, subpath);
      if (result.checked && !result.ok) throw new Error(notExportedMessage({ name, version: typeof meta.version === "string" ? meta.version : null, subpath, exact: result.exact, patterns: result.patterns }));
    }
    let flavor = detectFlavor(meta);
    // A list that names a stylesheet or a script (`npm:a/components.css,b/interactions.iife.js`) is plain HTML when the metadata names no framework.
    if (flavor.kind === "npm" && [target.resolved.subpath, ...(target.companions ?? []).map((c) => c.subpath)].some(isAsset)) {
      flavor = { kind: "npm-html", framework: "HTML", reason: "The target names a stylesheet or a script to load." };
    }
    // Each companion is looked up the same way, so a wrong name, version, or sub-path fails here, before anything is installed.
    /** @type {Array<{ name: string, requested: string | null, version: string | null, subpath: string | null }>} */
    const companions = [];
    for (const companion of target.companions ?? []) {
      const companionLocal = localPackages[companion.name] ? readLocalPackage(companion.name, localPackages[companion.name], cwd) : null;
      const found = companionLocal?.metadata ?? await view(`${companion.name}@${companion.requested ?? "latest"}`);
      if (!isRecord(found)) throw new Error(`npm returned metadata for ${companion.name} in an unreadable shape.`);
      const version = typeof found.version === "string" ? found.version : null;
      if (companionLocal) validateLocalPackage(found, companion);
      if (companion.subpath) {
        const result = checkExports(found.exports, companion.subpath);
        if (result.checked && !result.ok) throw new Error(notExportedMessage({ name: companion.name, version, subpath: companion.subpath, exact: result.exact, patterns: result.patterns }));
      }
      companions.push({ ...companion, version, ...(companionLocal ? { sourceType: companionLocal.sourceType, sourcePath: companionLocal.path } : {}) });
    }
    return {
      ...target,
      kind: flavor.kind,
      resolved: { ...target.resolved, version: typeof meta.version === "string" ? meta.version : null, framework: flavor.framework, detectedBy: flavor.reason, ...(local ? { sourceType: local.sourceType, sourcePath: local.path } : {}) },
      ...(companions.length ? { companions } : {}),
    };
  } catch (error) {
    return { ...target, status: "failed", reason: error instanceof Error ? error.message : String(error), kind: null, evidenceLevel: null, resolved: null };
  }
}
