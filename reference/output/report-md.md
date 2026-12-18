---
url: /reference/output/report-md.md
---
# report.md

`report.md` is rendered from `results.json`. It uses ordinary Markdown headings, tables, and lists, so it reads well as text, on GitHub, or in a job summary. Every heading ends with a period.

Which report you get depends on the run:

* A single target gets the single-target report.
* A compare of two or more targets gets the side-by-side report.
* A site run gets the site report.

## Sections

**Single target**

| Section | What it holds |
|---|---|
| Accessibility report | The header: what ran, with the tool, engine, and browser versions. |
| Coverage | One matrix per target. Each cell says what happened to that tier for that archetype. |
| Findings | The findings, by target, archetype, and tier. axe and IBM findings are listed separately. |
| Fail check | The threshold results, when thresholds are set. |
| Method note | What automated checks can't judge, and the WCAG data credit. |

**Compare** replaces Findings with one table per engine (axe by impact, IBM by Toolkit level), one coverage matrix per tier, and a findings table per archetype. Every finding then appears under **Details by target**.

**Site** has a Discovery section with gaps and events, a Page inventory with each requested and final URL, Findings by engine with recurring rule ids and the pages they affect, and Per-page evidence.

When a CI policy is set, a **CI outcome** section closes the report. It lists coverage gaps, items that need review, and non-rule check failures separately.

## What the report doesn't do

It never adds axe and IBM counts, never converts one scale to the other, and never counts a gap, failure, or untestable part as a pass. A tier with no automated violations says "no automated violations found" and nothing stronger. See [What a result means](/guide/concepts/results).

The full announcement logs from the simulated screen reader stay in `results.json`. The report shows the flags.
