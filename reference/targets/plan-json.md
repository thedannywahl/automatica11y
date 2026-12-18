---
url: /reference/targets/plan-json.md
---
# plan.json

Every run writes `plan.json` to its output folder. It records what ran: the options, the tool versions, and how each target was resolved. `--plan` writes it and stops before anything installs or runs. `automatica11y run --plan <file>` runs a saved plan and warns if the tool versions have changed.

A [JSON Schema](/reference/specification/plan-format) describes the format.

```json
{
  "schema": 1,
  "createdAt": "2026-12-17T23:40:05.642Z",
  "command": "audit",
  "options": { "wcag": "2.2", "level": "AA", "tiers": ["rules"], "...": "..." },
  "tools": { "node": "26.15.1", "automatica11y": "0.13.0", "axe-core": "4.14.1", "...": "..." },
  "targets": [
    {
      "id": "page",
      "input": "page=./a.html",
      "label": "page",
      "status": "ok",
      "reason": null,
      "kind": "html-file",
      "evidenceLevel": "page",
      "resolved": { "path": "/path/to/a.html" },
      "mapping": null
    }
  ]
}
```

## Top-level fields

| Field | Meaning |
|---|---|
| `schema` | The format version. Always `1`. |
| `createdAt` | When the plan was written, as an ISO timestamp. |
| `command` | `audit` or `compare`. A `ci` run with one target is an `audit`, and with several it's a `compare`. |
| `options` | The resolved settings. See below. |
| `tools` | The versions the run used: Node, automatica11y, axe-core, the IBM engine, Playwright, esbuild, the virtual screen reader, and the browser. A value is `null` when it wasn't resolved. |
| `targets` | One entry per target. |

## `options`

| Field | Meaning |
|---|---|
| `wcag`, `level` | The WCAG version and conformance level. |
| `tiers`, `engines` | The tiers and rule engines that run. |
| `libA11y` | `on`, `off`, or both. |
| `archetypes` | The archetype limit, or `null` for all. |
| `mapping` | The mapping file path, or `null`. |
| `localPackages` | Package names mapped to local paths. Present when you use `--local-package`. |
| `maxStories` | The Storybook story cap. |
| `discovery` | Site discovery settings: `crawl`, `sitemaps`, `maxPages`, `maxDepth`, `delay`, `scope`, `ignoreRobots`, and `config`. Present for site targets. |
| `generate`, `screenshots`, `allowOldBrowser` | Whether generated fixtures, screenshots, and the old-browser allowance are on. |
| `out` | The output folder. |
| `fail` | The engine thresholds `mode`, `axe`, and `ibm`, or `null` when no threshold is set. |
| `policy` | The `incomplete`, `review`, and `checks` gates as booleans. |

Never put secrets in a plan. It records the crawler config module's path and your target URLs.

## `targets`

| Field | Meaning |
|---|---|
| `id` | The target id used for folders such as `fixtures/<id>/`. |
| `input` | The target as you wrote it. |
| `label` | The name shown in the report. |
| `status` | `ok`, or `failed` when the target couldn't be resolved. A failed target has `null` for `kind`, `evidenceLevel`, and `resolved`. |
| `reason` | Why a target failed, or `null`. |
| `kind` | How the target was classified. See [Target syntax](/reference/targets/syntax#target-kinds). |
| `evidenceLevel` | `page` or `component`. |
| `resolved` | Where the target resolved to: a `path`, a `url`, or for an npm target its `name`, `requested` version, resolved `version`, and `subpath`. |
| `companions` | For a target with several packages, the other packages and their resolved versions. |
| `mapping` | For npm targets, the archetype mapping the plan resolved. |
