---
url: /reference/checks/computed.md
---
# Computed checks

These are automatica11y's own measurements from resolved styles in the browser, for the trigger of each archetype fixture. They're reported on their own and never added to the rule engines' counts.

A page that uses a gradient, an image, or transparency behind the control can't be reduced to one color, so the check reports `undetermined`. That's a gap and never a pass. A check that can't finish reports `error`. See [What a result means](/guide/concepts/results#check-results).

This tier applies to npm component targets only, and not to a `chart`, which has no trigger to measure.

| Check | Criteria | What it measures |
|---|---|---|
| `text-contrast-by-state` | 1.4.3 | Text contrast in each state a person can put the control in: rest, hover, keyboard focus, and pressed. Each measurement is compared with the minimum for its text size and weight. |
| `boundary-contrast` | 1.4.11 | The contrast of the control's edge, fill, or icon against what is next to it, which needs 3:1. A control with visible text that identifies it doesn't need its edge to reach 3:1, so the report says a person should confirm the text is enough. |
| `focus-indicator-contrast` | 1.4.11, 2.4.13 | The contrast of the focus indicator against what is next to it (3:1), and its thickness. 2.4.13 is level AAA and asks for at least 2px. |
| `message-text-contrast` | 1.4.3 | For the `live-region` archetype, the contrast of the message's text. The other three checks don't run for live regions. |

Each result includes its measurements, so you can see the ratios behind a pass or a fail.
