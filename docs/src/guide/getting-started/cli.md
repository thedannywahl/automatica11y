# CLI Quick Start

The [automatica11y](https://www.npmjs.com/package/automatica11y) npm package provides everything needed to run from the command line.

## Requirements

<ul style="list-style-type: none;">
  <li><span class="instui-icon -icon-nodedotjs" aria-hidden="true"></span> Node 22.15 or newer</li>
  <li><span class="instui-icon -icon-googlechrome" aria-hidden="true"></span> A recent Chrome or Chromium (within two major versions of the one Playwright ships)</li>
</ul>

If `doctor` finds an outdated browser, you can use it with `audit` or `compare --allow-old-browser`, or download a current Chromium with `automatica11y doctor --install-browser`. If the download fails, the installed browser remains an option. Outdated-browser runs carry a warning in the report header and `results.json`: results may be unreliable and should be confirmed with a current browser. The flag does not bypass missing browsers, launch failures, or engine self-tests.

## Installation

You can install `automatica11y` and run it as a linked node.js binary, or you can invoke it with your package manager's script runner.

### Invocation

The preferred method of running `automatica11y` is to use your package manager's script runner and directly invoke the script. This prevents  drift and allows you to always use the latest version.

::: code-group

```bash [<span class="instui-icon -icon-vite-plus" aria-hidden="true"></span> vp]
vpx automatica11y audit ./dist
```

```bash [<span class="instui-icon -icon-pnpm" aria-hidden="true"></span> pnpm]
pnpm dlx automatica11y audit ./dist
```

```bash [<span class="instui-icon -icon-bun" aria-hidden="true"></span> bun]
bunx automatica11y audit ./dist
```

```bash [<span class="instui-icon -icon-npm" aria-hidden="true"></span> npm]
npx -y automatica11y audit ./dist
```

```bash [<span class="instui-icon -icon-deno" aria-hidden="true"></span> deno]
deno run npm:automatica11y audit ./dist
```

```bash [<span class="instui-icon -icon-yarn" aria-hidden="true"></span> yarn]
yarn dlx automatica11y audit ./dist
```

:::

### Global install

A global install doesn't update itself, so run `npm i -g automatica11y@latest` (or whichever package manager you use) to upgrade and `automatica11y --version` to see what you have.

Install it once with `npm i -g automatica11y`; Make sure that `automatica11y` is on your `$PATH` and then run:

::: code-group

```bash [<span class="instui-icon -icon-vite-plus" aria-hidden="true"></span> vp]
vp install -g automatica11y
```

```bash [<span class="instui-icon -icon-pnpm" aria-hidden="true"></span> pnpm]
pnpm add -g automatica11y
```

```bash [<span class="instui-icon -icon-bun" aria-hidden="true"></span> bun]
bun add -g automatica11y
```

```bash [<span class="instui-icon -icon-npm" aria-hidden="true"></span> npm]
npm i -g automatica11y
```

```bash [<span class="instui-icon -icon-deno" aria-hidden="true"></span> deno]
deno install -g -A npm:automatica11y
```

```bash [<span class="instui-icon -icon-yarn" aria-hidden="true"></span> yarn]
# Yarn v2 has no `global` command; use `yarn dlx automatica11y <command>`.
yarn dlx automatica11y <command>
```

:::

### Alias

When you install `automatica11y` it also provides an alias `a11y` with the exact same functionality.

```bash
a11y audit ./dist
```

## Next

Run [`audit`, `compare`, and `doctor`](/guide/commands), then [read the report](/guide/reports).
