---
url: /reference/checks.md
---
# What it checks

Five tiers run by default. Use `--tiers` to pick fewer. Each tier has its own page.

| Tier | What it checks | Page |
|---|---|---|
| `rules` | Two rule engines, axe-core and IBM Equal Access, run against the page or component. | [Rules](/reference/checks/rules) |
| `interactions` | Keyboard and focus behavior for each archetype. | [Interactions](/reference/checks/interactions) |
| `computed` | Contrast and focus indicator measurements from resolved styles. | [Computed checks](/reference/checks/computed) |
| `conditions` | How the page holds up under user settings and environment. | [Conditions](/reference/checks/conditions) |
| `vsr` | Announcements from a simulated screen reader, recorded as data. | [Virtual screen reader](/reference/checks/virtual-screen-reader) |

## Which tiers run on which targets

| Tier | Page or site | npm component | Storybook story |
|---|---|---|---|
| `rules` | Runs | Runs | Runs |
| `interactions` | Not applicable | Runs, except for `chart` | Not applicable |
| `computed` | Not applicable | Runs, except for `chart` | Not applicable |
| `conditions` | Runs | Runs | Not applicable |
| `vsr` | Runs | Runs | Runs |

Interactions and computed checks need a fixture with trigger and root hooks, which pages and stories don't have. Conditions open the whole page again with other settings, and Storybook runs stories inside their own frame, so this version doesn't run them. See [Archetypes](/reference/checks/archetypes) for the hooks each archetype uses.

## Results

Every result says what it ran, or why it didn't. See [What a result means](/guide/concepts/results) for how gaps, failures, and `undetermined` results are treated, and for what a CI pass means. Findings from the rule engines and the tool's own measurements are never added together. See [How it works](/guide/concepts/how-it-works#findings-stay-separate). Engine findings needing manual review and explicit non-rule check failures have separate opt-in gates. See [Choose what fails the build](/guide/ci-gates).

For contributors, [ARIA-AT-informed fixtures and manual follow-up](/reference/aria-at-fixtures) describes the regression fixtures that exercise the interaction checks and a checklist for trying them with real screen readers.
