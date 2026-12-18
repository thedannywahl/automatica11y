---
url: /guide/targets.md
---
# Choose targets

A target is `[label=]<spec>`. The label is optional and names the target in the report. This page shows how to point the tool at what you want to test. [Target syntax](/reference/targets/syntax) lists every form, how targets are classified, and the rules for sub-paths and local packages.

## Test a page, a build, or a Storybook

```bash
automatica11y audit https://example.com/page
automatica11y audit ./dist
automatica11y audit storybook=https://example.com/storybook
```

A path with no prefix is relative to the working folder, so `dist` means `./dist`. A live or local page gives **page** evidence. To audit more than one page of a site, see [Discover a site](/guide/site-discovery).

## Test an npm package

```bash
automatica11y audit npm:@radix-ui/react-dialog
automatica11y audit npm:@scope/pkg@1.2.3/button
```

An npm package gives **component** evidence: each archetype runs from a fixture that marks the control to exercise. A bare word such as `button` is a folder, so write `npm:button` to pick the package. See [Write fixtures](/guide/fixtures) when the tool can't build a component on its own, and [Supported frameworks](/reference/targets/frameworks) for what it can run.

## Test local workspace packages

Build the package first, then map its package name to the directory that contains its built `package.json`, or to a packed `.tgz` file. The mapping applies to primary and companion packages by exact package name. Unmapped packages continue to resolve from npm; a mapped path or package identity error fails instead of falling back to the registry.

```bash
automatica11y audit ui=npm:@scope/components,@scope/interactions \
  --local-package @scope/components=./packages/components/dist \
  --local-package @scope/interactions=./packages/interactions/dist \
  --plan
automatica11y audit ui=npm:@scope/components,@scope/interactions \
  --local-package @scope/components=./packages/components/dist \
  --local-package @scope/interactions=./packages/interactions/dist
```

`--plan` reads local package metadata without installing packages or launching a browser. It reports each mapped package's resolved path and version. A requested npm version must exactly match the local package version. Relative paths use the command working directory.

For CI, the same mapping can be checked in as root-level YAML:

```yaml
version: 1
targets:
  - ui=npm:@scope/components,@scope/interactions
localPackages:
  "@scope/components": ./packages/components/dist
  "@scope/interactions": ./packages/interactions/dist
```

## Compare libraries that come in pieces

Targets are separated by spaces. Packages inside one target are separated by commas, with no spaces. This compares a design system's plain HTML build (a stylesheet package and a script package) with its React build and its web component build:

```bash
automatica11y compare \
  pantoken-html=npm:@pantoken/components,@pantoken/interactions \
  instui=npm:@instructure/ui \
  pantoken-wc=npm:@pantoken/web-components
```

An agent reading "compare A, B and C and D" treats the comma as joining packages and "and" as separating targets, so that is three targets: `A,B`, `C`, and `D`. It shows that grouping and asks you to confirm it when the sentence could be read another way.

## Compare two versions of one component

A sub-path tests one entry of a package, so you can compare two versions or two components side by side:

```bash
automatica11y compare v1=npm:@scope/ui-buttons/button v2=npm:@scope/ui-buttons/button/v2
```

The sub-path has to be something the package exports. `--plan` checks it against the registry before anything installs. See [Sub-paths](/reference/targets/syntax#sub-paths).
