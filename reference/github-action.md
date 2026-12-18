---
url: /reference/github-action.md
---
# GitHub Action inputs and outputs

For setup and examples, see [Use the GitHub Action](/guide/github-action).

## Inputs

Named audit inputs are `wcag`, `level`, `tiers`, `engine`, `archetypes`, `lib-a11y`, `mapping`, `max-stories`, `generate`, `screenshots`, and `out`. Lists use commas. `generate`, `screenshots`, `fail-on-incomplete`, `fail-on-review`, `fail-on-checks`, `upload-artifact`, and `summary` take `'true'` or `'false'`. Blank inputs leave YAML values unchanged. All inputs are documented in the root Action metadata. There is no raw shell-arguments input.

Shared settings such as failure thresholds, artifacts, and the managed server can also come from the [configuration file](/reference/configuration/). For what each failure gate does, see [Choose what fails the build](/guide/ci-gates).

## Reports and outputs

Reports upload before the final step propagates the original failure. By default the artifact is `automatica11y-report`; `artifact-name`, `artifact-retention-days` (1–90), and `upload-artifact` override delivery settings. A job summary shows the outcome and independent engine counts; `summary: 'false'` disables it. With `screenshots: true`, annotated PNGs are included in the same artifact and linked from `report.md`. Use normal GitHub `continue-on-error` when the caller wants to inspect a failing outcome without failing the job.

The report directory must be absent or empty. A nonempty directory is rejected to prevent stale uploads; no existing report directory is deleted. Early environment or resolution failures can produce only a plan or no files. No missing evidence is presented as a successful audit.

| Output | Meaning |
|---|---|
| `exit-code` | `0` no gate tripped; `1` finding policy; `2` configuration; `3` environment/server; `4` no target results; `5` incomplete coverage. |
| `outcome` | `passed`, `failed`, `incomplete`, or `error` for the entire Action run. |
| `report-path` | Absolute Markdown path, empty if no report. |
| `results-path` | Absolute JSON path, empty if no results. |
| `artifact-name` | Effective report artifact name. |
| `artifact-id` | Uploaded artifact ID, empty when not uploaded. |
| `artifact-url` | Uploaded artifact URL, empty when not uploaded. |

Setup failures before the audit step can leave all outputs empty. Artifact-service errors also fail the Action. A `passed` outcome means only that configured gates did not trip; it makes no accessibility claim.
