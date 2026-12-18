---
url: /reference/targets/syntax.md
---
# Target syntax

A target is `[label=]<spec>`. The label is optional and names the target in the report. Its id, used for folders such as `fixtures/<target id>/`, comes from the label, or from the package name with `/` turned into `-`. The report's **Targets** list and `plan.json` show each id.

| What you test | Spec |
|---|---|
| A live page | `https://example.com/page` |
| A local page or site | `./page.html` or `./dist`. A path with no prefix is relative to the working folder, so `dist` means `./dist`. The prefixes `../`, `/`, `~`, and `file:` work too. |
| A Storybook | Its URL, or a local folder with `index.json` or `stories.json`. |
| An npm package | `npm:name`, `npm:@scope/name`, or `npm:name@version`. Add a sub-path to test one entry: `npm:@scope/pkg/button` or `npm:@scope/pkg@1.2.3/button/v2`. |
| An npm package in pieces | Join the packages with commas and no spaces: `npm:@scope/components,@scope/interactions`. The first is the primary and names the target. The others install beside it into the same folder. |

Targets are separated by spaces. Packages inside one target are separated by commas, with no spaces.

## Bare words are paths

A bare word such as `button` is a path: the folder or file `./button`. Write `npm:button` to pick the package. The prefix chooses a package, so a folder with the same name never gets in the way. A bare word that isn't a path fails with a hint, such as "If you meant the npm package, write npm:react."

## Local files

A local `.html` file is served over `http://localhost`, never `file://`. A static directory audits its `index.html` only. To audit more pages of a site, see [Discover a site](/guide/site-discovery).

## Target kinds

The plan records each target's `kind` and its evidence level. [How it works](/guide/concepts/how-it-works#page-evidence-and-component-evidence) explains what the two levels mean.

| Kind | Evidence | What it is |
|---|---|---|
| `url` | page | A live `http(s)` page. |
| `html-file` | page | A local `.html` file. |
| `static-dir` | page | A local folder, audited through its `index.html`. |
| `site` | page | One `http(s)` root with `--crawl` or `--sitemap`. |
| `storybook` | component | A Storybook, by URL or local folder. Its stories run as components. |
| `npm-react`, `npm-vue`, `npm-angular`, `npm-svelte`, `npm-html`, `npm-wc` | component | An npm package for that framework. See [Supported frameworks](/reference/targets/frameworks). |
| `npm-unsupported` | component | A package for a framework the tool can't run. The plan keeps it, and the result is `unsupported` with the framework named. |
| `npm` | component | The package metadata can't say what it is. The run decides after it installs and loads the package. |

A comparison that mixes page and component evidence opens with a warning, because the evidence isn't equivalent.

## Sub-paths

`npm:name[@version][/sub/path]` tests one entry of a package. It lets you compare two versions of a component side by side:

```bash
automatica11y compare v1=npm:@scope/ui-buttons/button v2=npm:@scope/ui-buttons/button/v2
```

* The sub-path is what a person would import, as in `import ... from "@scope/pkg/button"`, and it has to be something the package exports.
* The version stops at the first slash.
* A sub-path can't contain empty parts, `.`, `..`, or backslashes. Capital letters are fine.
* For a package with no exports map, a directory uses its `index.js`, `index.mjs`, or `index.cjs` entry. A directory without an index fails and lists the entries available at that path.

The tool checks the sub-path twice. At plan time it reads the registry's `exports` field, so `--plan` rejects a wrong sub-path before anything installs. After the install it checks the package's own `package.json`. A wrong sub-path names the package and version, suggests the closest exports, and lists what the package offers.

## Local packages

`--local-package <name=path>` points a named package at a built directory or a `.tgz` file. The mapping applies to primary and companion packages by exact package name. Unmapped packages still resolve from npm. A mapped path or package identity error fails and never falls back to the registry. A requested version must exactly match the local package version. Relative paths use the working directory. See [Choose targets](/guide/targets#test-local-workspace-packages) for an example.
