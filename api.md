---
url: /api.md
---
# API

These pages describe the data automatica11y reads and writes, as TypeScript types. They come from the schemas in `src/schema.js`, so they match what the tool validates.

automatica11y is a command-line tool and has no importable API. The package doesn't export these types, and the code in `src/` isn't a supported interface. What you can rely on is the shape of the files:

* [Plan](/api/plan/): the plan that `--plan` prints and `--from-plan` reads.
* [Results](/api/results/): the `results.json` file every run writes.

The lists of allowed values, such as engines, tiers, and archetypes, are in the reference pages. For what each field means in practice, read [plan.json](/reference/targets/plan-json), [results.json](/reference/output/results-json), and [mapping.json](/reference/output/mapping-json).
