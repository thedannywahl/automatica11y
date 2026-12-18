---
url: /reference/checks/archetypes.md
---
# Archetypes

An archetype is a common kind of component. Interaction and computed checks run per archetype, because what "works" means differs between a dialog and a tooltip. Component targets from npm packages and Storybook are sorted into these 11 archetypes.

| Archetype | What it covers | Interaction checks | Computed checks |
|---|---|---|---|
| `button` | Buttons and button-like controls | [Yes](/reference/checks/interactions#button-and-link) | Yes |
| `link` | Links | [Yes](/reference/checks/interactions#button-and-link) | Yes |
| `dialog` | Modal and non-modal dialogs | [Yes](/reference/checks/interactions#dialog) | Yes |
| `menu` | Menus opened from a button | [Yes](/reference/checks/interactions#menu) | Yes |
| `tabs` | Tab lists with panels | [Yes](/reference/checks/interactions#tabs) | Yes |
| `combobox` | Inputs with a popup list | [Yes](/reference/checks/interactions#combobox) | Yes |
| `form-field` | A labeled input with validation | [Yes](/reference/checks/interactions#form-field) | Yes |
| `accordion` | Expandable sections | [Yes](/reference/checks/interactions#accordion) | Yes |
| `tooltip` | Text shown on focus or hover | [Yes](/reference/checks/interactions#tooltip) | Yes |
| `live-region` | Messages that appear, change, or go away without moving focus | [Yes](/reference/checks/interactions#live-region) | [Message text contrast only](/reference/checks/computed) |
| `chart` | Data visualizations | Not applicable | Not applicable |

Rule-engine checks and [conditions](/reference/checks/conditions) run on every archetype, including `chart`.

## How an archetype is filled

For each archetype the tool uses a library-specific template, then a generated fixture, then a fixture you write. A `chart` has no template and no generated fixture, so it always needs an authored one. [Write fixtures](/guide/fixtures) explains the order and how to write a file.

The report's **Archetypes** table shows what happened for each one:

| Status | Meaning |
|---|---|
| `generated` | The tool built a fixture. |
| `needs-fixture` | The tool found the component but couldn't build a working fixture. This is a gap. |
| `no-match` | Nothing in the package looks like this archetype. This is a gap. |

Restrict a run to some archetypes with [`--archetypes`](/reference/cli/options).

## Hooks a fixture uses

Every fixture marks one element with `data-a11y-trigger`, the control a person would focus and activate. It also marks the main surface with `data-a11y-root`. [Write fixtures](/guide/fixtures#write-a-fixture) explains both, and [Fixture options](/guide/fixture-options) covers how open states are reached.
