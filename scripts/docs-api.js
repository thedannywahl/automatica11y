// Writes the API pages in docs/src/api from the types in tools/typedoc. The pages are committed, so only the people
// who change the schemas run this. It installs the tool's own dependencies first when they're missing, because
// TypeDoc needs TypeScript 6 or older and the main package uses 7.
import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const tool = join(root, "tools/typedoc");
const typedoc = join(tool, "node_modules/typedoc/bin/typedoc");

if (!existsSync(typedoc)) {
  execFileSync("npm", ["ci", "--no-audit", "--no-fund"], { cwd: tool, stdio: "inherit" });
}
execFileSync(process.execPath, [typedoc, "--options", join(tool, "typedoc.json")], { cwd: root, stdio: "inherit" });
