---
url: /reference/output.md
---
# Output files

Every run writes its results to the output folder, `./a11y-report/<unique-run>` by default. Change it with [`--out`](/reference/cli/options).

| File | Written | What it holds |
|---|---|---|
| `report.md` | Every run | The report to read first. See [report.md](/reference/output/report-md). |
| `results.json` | Every run | Everything behind the report. See [results.json](/reference/output/results-json). |
| `plan.json` | Every run | What ran: options, tool versions, and how each target resolved. See [plan.json](/reference/targets/plan-json). |
| `mapping.json` | Runs with npm targets | The fixture mapping the run used. See [mapping.json](/reference/output/mapping-json). |
| `screenshots/` | With `--screenshots` | Annotated screenshots of rule violations, one per target, context, and engine. |

`report.md` is rendered from `results.json` and nothing else, so the two never disagree. Both files carry `"schema": 1`. A tool that reads them should check that value.

For how to read the report, see [Read a report](/guide/reports). For what the values mean, see [What a result means](/guide/concepts/results).
