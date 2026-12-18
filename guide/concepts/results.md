---
url: /guide/concepts/results.md
---
# What a result means

Every result says what it ran, or why it didn't. A gap, a failure, or a result that can't be tested is a finding. It never counts as a pass.

## The coverage matrix

A report opens with a matrix of target by archetype by tier. Each cell says what happened:

| Cell | Meaning |
|---|---|
| `ran` | The tier ran and produced results. |
| `gap` | There was nothing to run, for example no fixture exists for an archetype or the fixture didn't bundle. The reason is in the report. |
| `not-testable` | The content can't be tested, for example inside a closed shadow root. |
| `not-applicable` | The tier doesn't apply, such as conditions checks on a Storybook story. |
| `skipped` | The tier didn't run. The reason says why, for example that the simulated screen reader couldn't start. |
| `failed` | The tier or target failed while running. |

## Check results

Checks in the interactions, computed, and conditions tiers report one of these:

| Result | Meaning |
|---|---|
| `pass` | The check measured or observed what it looks for, and it held. |
| `fail` | It didn't hold. The detail says what was measured and what was needed. |
| `undetermined` | The check couldn't reduce the page to an answer, for example text over a gradient. It's a gap, never a pass. |
| `not-applicable` | The page doesn't use the feature. A page with no dark theme has nothing to check in dark mode. That isn't a failure. |
| `error` | The check couldn't finish. It's untested, not failed. |

## What "no violations" means

A report says "no automated violations found" only for an engine that reported none for that target. It never says "accessible," "compliant," or "passes WCAG." It doesn't print a single score. If someone asks for a number, pair it with the coverage matrix and the [limits](/guide/concepts/limits).

## What a CI pass means

When a CI policy is enabled, the report includes its outcome. A `passed` outcome means only that the configured gates did not trip. Disabling a gate does not remove its findings. `automatica11y ci` fails on execution and coverage gaps by default, along with serious axe violations and IBM level 1 violations. Engine findings that need manual review and explicit non-rule check failures have separate opt-in gates. See [Exit codes](/reference/cli/exit-codes) and [Choose what fails the build](/guide/ci-gates).
