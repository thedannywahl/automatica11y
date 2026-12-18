---
url: /guide/commands.md
---
# Commands

`automatica11y` includes three main commands: `audit`, `compare`, and `doctor`.

Each run writes `report.md`, `results.json`, and `plan.json` to its own folder under `./a11y-report` by default, preserving earlier runs. The terminal prints the exact paths. An explicit `--out` folder is used directly and can overwrite an earlier run there. [Read a report](/guide/reports) to understand the results.

## `audit` command

The `audit` command takes an input which can be a static file or folder, a live website, an npm package, or a Storybook. `audit` knows how to install, build, and test npm packages that have a UI including: html, web components, React, Svelte, Vue, and Angular.

::: code-group

```bash [<span class="instui-icon -icon-vite-plus" aria-hidden="true"></span> vp]
vpx automatica11y audit ./path/to/file.html
```

```bash [<span class="instui-icon -icon-pnpm" aria-hidden="true"></span> pnpm]
pnpm dlx automatica11y audit ./path/to/file.html
```

```bash [<span class="instui-icon -icon-bun" aria-hidden="true"></span> bun]
bunx automatica11y audit ./path/to/file.html
```

```bash [<span class="instui-icon -icon-npm" aria-hidden="true"></span> npm]
npx -y automatica11y audit ./path/to/file.html
```

```bash [<span class="instui-icon -icon-deno" aria-hidden="true"></span> deno]
deno run npm:automatica11y audit ./path/to/file.html
```

```bash [<span class="instui-icon -icon-yarn" aria-hidden="true"></span> yarn]
yarn dlx automatica11y audit ./path/to/file.html
```

:::

You can also use `check` as an alias for `audit`. The audit will generate a `plan.json`, `mapping.json` when needed, and when it's complete it will save `results.json` (machine readable) and `report.md` (human readable) in a unique timestamped folder under `./a11y-report`. Screenshots and other artifacts stay in that same run folder.

To audit built packages in a workspace, build them first and map each npm package to its output directory:

```bash
automatica11y ci ui=npm:@scope/components,@scope/interactions \
  --local-package @scope/components=./packages/components/dist \
  --local-package @scope/interactions=./packages/interactions/dist
```

Use the same package-name-to-path mapping in root-level `.automatica11y.yml` for repeatable CI runs.

## `compare` command

The `compare` command performs two or more audits and provides a comparative report. You can compare across multiple sources and frameworks.

::: code-group

```bash [<span class="instui-icon -icon-vite-plus" aria-hidden="true"></span> vp]
vpx automatica11y compare npm:react-aria-components npm:@instructure/ui-buttons
```

```bash [<span class="instui-icon -icon-pnpm" aria-hidden="true"></span> pnpm]
pnpm dlx automatica11y compare npm:react-aria-components npm:@instructure/ui-buttons
```

```bash [<span class="instui-icon -icon-bun" aria-hidden="true"></span> bun]
bunx automatica11y compare npm:react-aria-components npm:@instructure/ui-buttons
```

```bash [<span class="instui-icon -icon-npm" aria-hidden="true"></span> npm]
npx -y automatica11y compare npm:react-aria-components npm:@instructure/ui-buttons
```

```bash [<span class="instui-icon -icon-deno" aria-hidden="true"></span> deno]
deno run automatica11y compare npm:react-aria-components npm:@instructure/ui-buttons
```

```bash [<span class="instui-icon -icon-yarn" aria-hidden="true"></span> yarn]
yarn dlx automatica11y compare npm:react-aria-components npm:@instructure/ui-buttons
```

:::

## `doctor` command

`doctor` checks your setup to make sure your system meets the [requirements](/guide/getting-started/cli#requirements). If it can't find a browser, it prints the command to install one. If the browser is too old, it tells you to update it. Add `--install-browser` to download Chromium when the check fails. Add `--json` to print the result as one JSON object, with a `state` (`ok`, `node-unsupported`, `browser-missing`, `browser-outdated`, `install-failed-no-browser`, `install-failed-outdated`, or `other`), the Node and browser it found, the download result, and each problem with its fix. Scripts and AI agents can act on the state without reading the text. The exit codes are the same.

::: code-group

```bash [<span class="instui-icon -icon-vite-plus" aria-hidden="true"></span> vp]
vpx automatica11y doctor
```

```bash [<span class="instui-icon -icon-pnpm" aria-hidden="true"></span> pnpm]
pnpm dlx automatica11y doctor
```

```bash [<span class="instui-icon -icon-bun" aria-hidden="true"></span> bun]
bunx automatica11y doctor
```

```bash [<span class="instui-icon -icon-npm" aria-hidden="true"></span> npm]
npx -y automatica11y doctor
```

```bash [<span class="instui-icon -icon-deno" aria-hidden="true"></span> deno]
deno run automatica11y doctor
```

```bash [<span class="instui-icon -icon-yarn" aria-hidden="true"></span> yarn]
yarn dlx automatica11y doctor
```

:::
