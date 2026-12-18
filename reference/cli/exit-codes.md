---
url: /reference/cli/exit-codes.md
---
# Exit codes

| Code | Meaning |
|---|---|
| 0 | No configured gate tripped. This does not mean accessible or fully tested. |
| 1 | A violation, review, or non-rule check gate tripped. |
| 2 | The command line was wrong. |
| 3 | An environment problem, such as a missing browser or an old Node. The message says how to fix it. |
| 4 | No target produced results. |
| 5 | At least one target ran, but the enabled incomplete-coverage gate tripped. Takes precedence over exit 1. |

`audit` and `compare` exit 0 unless you turn gates on with the [failure gate options](/reference/cli/options#failure-gates). `ci` turns on the axe, IBM, and incomplete-coverage gates by default.

## What a nonzero code leaves behind

One failing target doesn't stop a comparison. It's recorded with its reason, and the others run. Reports are written before findings or coverage cause a nonzero exit. Environment and resolution failures can produce only a plan or no files at all.

## In the GitHub Action

The Action's `exit-code` output uses the same codes. Its `outcome` output summarizes the whole step as `passed`, `failed`, `incomplete`, or `error`. See [GitHub Action inputs and outputs](/reference/github-action#reports-and-outputs).

## What a zero means

A passing exit code means only that the configured gates did not trip. Disabling a gate doesn't remove its findings. See [What a result means](/guide/concepts/results#what-a-ci-pass-means).
