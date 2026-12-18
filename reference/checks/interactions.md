---
url: /reference/checks/interactions.md
---
# Interactions

Keyboard and focus checks for the archetypes. Each check runs on a fresh copy of the fixture page and reports `pass`, `fail`, `not-applicable`, or `error`. A check that times out or can't finish reports `error`, which counts as a gap and never as a pass. The criteria column shows the WCAG success criteria each check speaks to.

Archetypes are the standard building blocks of HTML and ARIA patterns. A larger widget, such as a carousel, is tested through the archetypes it's made of. [Archetypes](/reference/checks/archetypes) explains the hooks a fixture uses. This tier applies to npm component targets only. See [Which tiers run on which targets](/reference/checks/#which-tiers-run-on-which-targets). A `chart` has no interaction checks.

## Every archetype

These three run for every archetype, from the trigger the fixture marks.

| Check | Criteria | What it looks for |
|---|---|---|
| `trigger-reachable-by-tab` | 2.1.1 | Tab puts focus on the trigger within 12 presses. |
| `focus-indicator-visible` | 2.4.7 | Something visible changes when the trigger gets keyboard focus. The check compares computed styles first, then a screenshot. |
| `no-focus-trap` | 2.1.2 | Focus moves on from the trigger within 12 more Tab presses. |

## Button and link

| Check | Criteria | What it looks for |
|---|---|---|
| `enter-activates` | 2.1.1 | Enter activates the control. |
| `space-activates` | 2.1.1 | Space activates it. Links activate with Enter only, so this is not applicable for a link. |

## Dialog

| Check | Criteria | What it looks for |
|---|---|---|
| `focus-moves-into-dialog` | 2.4.3 | Focus moves into the dialog when it opens. |
| `tab-stays-inside-dialog` | 2.4.3, 2.1.2 | Tab keeps focus inside the dialog. A dialog that isn't marked `aria-modal` counts as non-modal, so the check doesn't apply. |
| `escape-closes` | 2.1.1 | Escape closes the dialog. |
| `focus-returns-to-trigger` | 2.4.3 | Focus returns to the trigger after the dialog closes. |

## Menu

| Check | Criteria | What it looks for |
|---|---|---|
| `opens-with-enter-or-arrow` | 2.1.1 | Enter or ArrowDown opens the menu. |
| `arrow-keys-move-between-items` | 2.1.1 | ArrowDown and ArrowUp move between items. A menu with fewer than two visible items has nothing to move between. |
| `escape-closes-and-returns-focus` | 2.1.1, 2.4.3 | Escape closes the menu and focus returns to the trigger. |

## Tabs

| Check | Criteria | What it looks for |
|---|---|---|
| `arrow-keys-move-between-tabs` | 2.1.1 | The arrow keys move focus between tabs. |
| `home-and-end-work` | 2.1.1 | Home moves to the first tab and End to the last. |
| `selected-state-exposed` | 4.1.2 | Every tab has `aria-selected`, and exactly one is `true`. |

## Combobox

| Check | Criteria | What it looks for |
|---|---|---|
| `arrow-down-opens-list` | 2.1.1 | ArrowDown opens the list. |
| `arrow-keys-change-active-option` | 2.1.1 | ArrowDown and ArrowUp change the active option. |
| `enter-selects` | 2.1.1 | Enter chooses an option and closes the list. |
| `escape-closes` | 2.1.1 | Escape closes the list. |

## Form field

| Check | Criteria | What it looks for |
|---|---|---|
| `label-associated` | 1.3.1, 3.3.2, 4.1.2 | The control has a name from a label element, `aria-labelledby`, `aria-label`, or `title`. |
| `error-associated-on-invalid` | 3.3.1, 4.1.3 | After invalid input, error text is tied to the field through `aria-describedby` or `aria-errormessage`, or an alert or live region shows it. The fixture needs validation, such as `required`, a type such as `email`, or a pattern. The check can't see the browser's built-in message. |

## Accordion

| Check | Criteria | What it looks for |
|---|---|---|
| `expanded-state-exposed` | 4.1.2 | The trigger has `aria-expanded`. |
| `enter-toggles` | 2.1.1, 4.1.2 | Enter expands and collapses the section. |
| `space-toggles` | 2.1.1, 4.1.2 | Space expands and collapses the section. |

## Tooltip

| Check | Criteria | What it looks for |
|---|---|---|
| `appears-on-focus` | 1.4.13 | The tooltip appears when the trigger gets keyboard focus. |
| `escape-dismisses` | 1.4.13 | Escape dismisses it. |
| `content-reachable-on-hover` | 1.4.13 | It stays visible when the pointer moves from the trigger onto it. |

## Live region

A live region is a message that appears or changes without moving focus, such as an alert or status message.

| Check | Criteria | What it looks for |
|---|---|---|
| `message-in-live-region` | 4.1.3 | The message sits in an element with role `alert`, `status`, or `log`, or with `aria-live`, and the region announces. |
| `message-has-text` | 4.1.3 | The message has text or an accessible name. |
| `region-exists-before-message` | 4.1.3 | The live region was in the page before the message arrived. A `role="alert"` region is announced on insertion, so it can arrive with its message. |
| `live-politeness-fits-role` | 4.1.3 | `aria-live` doesn't contradict the role. `role="alert"` is assertive and `role="status"` is polite. |
| `focus-stays-on-trigger` | 4.1.3 | Focus stays on the trigger when the message appears. |
| `dismiss-works-by-keyboard` | 2.1.1 | Enter on a control inside the message removes it. |
| `focus-kept-after-removal` | 2.4.3 | Focus lands on a control, not on the page, when the message is removed. |

## What these checks can't tell you

They observe DOM focus, attributes, and visible state in a browser. They don't prove what assistive technology announces. See [Limits](/guide/concepts/limits) and, for contributors, [ARIA-AT-informed fixtures](/reference/aria-at-fixtures).
