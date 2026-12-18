---
url: /reference/output/results-json.md
---
# results.json

`results.json` holds every measurement a run made. The shape is checked against a schema before the file is written. A run that produces an invalid object fails instead of writing a partial file.

## Top level

| Field | Type | What it holds |
|---|---|---|
| `schema` | `1` | The format version. |
| `planRef` | string | The plan file the run used, always `plan.json`. |
| `runAt` | string | When the run finished, as an ISO 8601 time. |
| `tools` | object | Versions of Node, the tool, the engines, the browser, and the screen reader simulator. A missing tool is `null`. |
| `targets` | array | One [target result](#target-results) per target, in plan order. For a site run, one per page. |
| `discovery` | object | Present for site runs. See [Discovery](#discovery). |
| `failCheck` | object or `null` | The result of the [failure thresholds](#fail-check), or `null` when none were set. |
| `outcome` | object | Present when a CI policy is set. See [Outcome](#outcome). |
| `warnings` | array of strings | Run-level warnings. |

## Target results

| Field | What it holds |
|---|---|
| `id` | The target id from the plan. |
| `page` | For a site run: `siteId`, `url`, `finalUrl`, and `key` for the page. |
| `status` | `ran`, `failed`, `unsupported`, or `not-applicable`. |
| `reason` | Why a target didn't run, or `null`. |
| `archetypes` | Results by archetype. A page or story target has one key, such as `page`. See [Archetype results](#archetype-results). |
| `storybook` | Present for Storybook targets: how many stories the index held, how many matched, how many were audited, whether the story cap cut the list short, and the stories that failed to render. A story that didn't render counts as a failure. |
| `npm` | Present for npm targets: package name, sub-path, version, flavor, framework versions, and the companion packages. |
| `summary` | Counts for quick reading. See [Summary](#summary). |
| `warnings` | Warnings for this target. |

### Archetype results

Each archetype has a `status` of `ran` or `gap`, and a `reason` for a gap. A gap is a finding and never a pass.

`fixture` says where the fixture came from: `source` is `template`, `authored`, `generated`, or `none`. For a generated fixture it also records the `recipe`, a `summary`, the parts it `used`, the `file` it was written to, and the `attempts` that failed.

`configs` has one entry per run of the archetype. Each has `libA11y` (`on`, `off`, or `n/a`), an optional `state` for pages and fixtures visited in more than one state, and `tiers`, keyed by tier name.

### Tier results

Every tier result has a `status` (`ran`, `skipped`, `not-applicable`, `not-testable`, or `failed`) and an optional `reason`.

**`rules`** has `engines`, keyed `axe` and `ibm`. Each engine result holds:

| Field | What it holds |
|---|---|
| `status`, `reason`, `version`, `config` | Whether it ran, why not, the engine version, and the settings it used. |
| `violations` | Findings. |
| `incomplete` | Findings that need review. |
| `passesCount` | The number of rules that passed. Both engines count rules, not elements. |
| `notes`, `screenshot` | Notes, and the path to an annotated screenshot. |

A finding has `ruleId`, `wcag` (criteria), `help`, `helpUrl`, `nodeCount`, and up to five `nodes`. axe findings carry `impact`. IBM findings carry `toolkitLevel` and, for review items, `kind` (`potential`, `manual`, or `recommendation`). The two scales are never converted. A node has `selector`, `html`, and, across an open shadow root or same-origin frame, `selectorPath`. A location that couldn't be resolved has `selectorError`. See [Read a report](/guide/reports#finding-selectors).

**`interactions`, `computed`, and `conditions`** have `checks`. Each check has `name`, `criteria`, `result`, and `detail`. `result` is `pass`, `fail`, `undetermined`, `not-applicable`, or `error`. A computed check can also carry `method` and `measurements`, the numbers behind its result, such as contrast ratios by state.

**`vsr`** has `simulated` (always `true`), `version`, `log`, `flags`, `notTestable`, and `notes`. Each `log` entry has the `state`, the `announcements`, and whether the walk `reachedEnd` or was `truncated`. A flag has `type`, `phrase`, `index`, and `state`.

### Summary

| Field | What it holds |
|---|---|
| `engines` | By engine: `status`, `violations`, and `needsReview`. axe adds `violationsByImpact`. IBM adds `violationsByToolkitLevel`, keyed 1 to 4. |
| `gaps` | A sentence for each gap. |
| `notTestable` | A sentence for each part that couldn't be tested. |
| `interactions` | Counts of `pass`, `fail`, `notApplicable`, and `error`. |
| `computed`, `conditions` | The same counts plus `undetermined`. |
| `vsr` | `walks` and `flagged`. |

Summary counts never add the engines together.

## Discovery

Site runs add `discovery`: the `root`, the `scope`, Crawlee `statistics`, the request `queue` counts, `events` for skipped or failed requests, and `gaps`. A finished request isn't an accessibility pass. See [Discover a site](/guide/site-discovery).

## Fail check

`failCheck` records each [threshold](/guide/ci-gates) against its own engine. `mode` is `any` or `all`. `axe` and `ibm` each have a `threshold`, the number of `hits`, and whether it `tripped`. `targets` repeats the check per target, and `tripped` is the overall answer.

## Outcome

`outcome` is written when a CI policy is set. `status` is `passed`, `failed`, or `incomplete`. `coverage`, `review`, and `checks` list the reasons, so a gap, a review item, and a check failure each stay visible. What `passed` means is in [What a result means](/guide/concepts/results#what-a-ci-pass-means).

## Reading it from code

The schema is in `src/schema.js` as Valibot definitions, `ResultsSchema` for this file. Treat any field not listed here as subject to change within a schema version, and check `schema` before you read anything else.
