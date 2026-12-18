---
url: /guide/ci-gates.md
---
# Choose what fails the build

The Action and `ci` default to axe `serious` or higher, IBM Toolkit level `1`, and incomplete execution/coverage failure. Counts and scales remain separate. `fail.mode: all` requires both engine thresholds to trip on the same target; it never hides an execution gap.

Incomplete coverage includes failed or unsupported targets, fixture gaps, missing requested results, untestable checks, `undetermined`/`error` measurements, failed stories, and story-cap truncation. Deliberately excluded tiers or archetypes and genuinely inapplicable checks do not fail. A target with no usable audit evidence is not a completed audit.

`fail.review: true` gates engine findings needing manual review and simulated-screen-reader review flags. `fail.checks: true` gates explicit failures in interactions, computed checks, and conditions. These are off by default and remain separate from rule-engine violations.

Disable engine thresholds with YAML `axe: null` or `ibm: null`, or Action inputs `fail-on-axe: none` and `fail-on-ibm: none`. Disable coverage gating with `incomplete: false` or `fail-on-incomplete: 'false'`. Disabling a gate never removes its findings. An excluded engine or rules tier has no inherited CI threshold; an explicitly incompatible threshold is a configuration error.

For the exit codes behind these gates, see [Exit codes](/reference/cli/exit-codes). For what a passing run does and doesn't say, see [What a result means](/guide/concepts/results#what-a-ci-pass-means).
