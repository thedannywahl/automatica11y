---
url: /reference/checks/rules.md
---
# Rules

The rules tier runs two engines on the page or component, side by side. They overlap, and each catches things the other misses. Their findings are reported separately and never added together. See [How it works](/guide/concepts/how-it-works#findings-stay-separate).

## Engines

| Engine | Reports | Scale |
|---|---|---|
| axe-core | Violations, and items that need review | An impact from `minor` to `critical` |
| IBM Equal Access | Violations, and items that need review | A Toolkit level of 1, 2, or 3. Level 1 is essential, high-impact requirements. |

The two scales aren't comparable, and nothing converts one into the other. Choose engines with `--engine axe,ibm`.

## WCAG version and level

`--wcag` picks 2.0, 2.1, or 2.2, and `--level` picks A, AA, or AAA.

* **axe-core** runs the rules tagged for that version and level. Best-practice rules aren't WCAG, so they stay out.
* **IBM Equal Access** has rulesets for levels A and AA. A run at level AAA uses the AA rules, and the report says so.

## What is stored

Each finding records its rule id, the criteria it maps to, and up to five affected elements, each with a selector. See [Read a report](/guide/reports#finding-selectors) for how to use a selector.

Items that need review are listed apart from violations. IBM labels them `manual`, `potential`, or `recommendation`. Review findings never count as passes, and they stay out of the violation counts. Gate them with [`--fail-on-review`](/reference/cli/options#failure-gates).

## Engine self-test

Before an audit, the tool runs each chosen engine against a built-in page with a missing image alternative and low-contrast text. An engine that doesn't flag both problems fails the self-test. The run stops with exit 3 and reports no results, so a broken engine can't produce a clean result.

## Canvas content

A page or component that is mainly a `<canvas>` with no text alternative, label, table, or SVG has nothing to test, so the tier reports `not-testable` with the reason. When a page has a canvas plus other content, the rules run on the markup around it, and the report notes that the drawing itself isn't checked.
