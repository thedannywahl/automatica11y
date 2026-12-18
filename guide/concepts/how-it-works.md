---
url: /guide/concepts/how-it-works.md
---
# How it works

automatica11y runs accessibility checks against a target and writes down what it found, what it couldn't check, and how much the evidence is worth. A target is a web page, a static HTML file, a Storybook build, or an npm component library.

## What a run does

Five tiers run by default. Use `--tiers` to pick fewer. [What it checks](/reference/checks/) describes each one.

* **Rules.** Two rule engines, axe-core and IBM Equal Access, run side by side.
* **Interactions.** Keyboard and focus checks for ten archetypes, such as dialogs, menus, and tabs.
* **Computed checks.** automatica11y's own measurements of contrast and focus indicators from resolved styles.
* **Conditions.** How the page holds up under user settings, such as reduced motion, dark mode, forced colors, and narrow screens.
* **Virtual screen reader.** Simulated announcements, recorded as data.

## Findings stay separate

axe-core and IBM Equal Access overlap, and each catches things the other misses. Their findings are listed under their own names, and their counts are never added together. axe-core reports an impact from `minor` to `critical`. IBM reports a Toolkit level, a staged adoption scale where level 1 is essential, high-impact requirements. The two scales aren't comparable, and nothing converts one into the other.

Computed checks and conditions checks are automatica11y's own measurements. They're reported on their own and never added to the rule engines' counts.

## Page evidence and component evidence

Each target carries the kind of evidence it gave.

* **Page evidence** comes from testing a whole page.
* **Component evidence** comes from a fixture, a small page that renders one component in the states under test. An **authored** fixture, written from the library's documentation, is the strongest. A **template** fixture, available for `button` and `link`, is built from the export name. A **generated** fixture is a guess about how the library is assembled, so a failure may come from the wiring and not from the library.

Reports mark generated results and write the generated source to `generated/<target id>/` beside the report. A comparison that mixes page and component evidence opens with a warning. See [Write fixtures](/guide/fixtures).

## What a run writes

Every run writes three files to its own folder under `./a11y-report` by default.

* `report.md` is written without any model. Read it first.
* `results.json` holds everything behind the report, including element selectors and announcement logs.
* `plan.json` records what ran and the resolved tool and package versions.

Results are a snapshot. The report records the date, the tool versions, and the package versions. See [Read a report](/guide/reports), and [What a result means](/guide/concepts/results) for how to read each value.
