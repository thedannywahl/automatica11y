---
url: /reference/checks/conditions.md
---
# Conditions

These checks show how a page holds up under a user's settings and environment. Each one opens fresh copies of the page with the setting applied and says what happened. Conditions are automatica11y's own measurements, reported on their own and never added to the rule engines' counts.

They run on whole pages and on component fixtures. Storybook stories are reported as not applicable, because stories run inside their own frame and the checks need to reopen the whole page. Where a check measures contrast, a page that can't be reduced to one color reports `undetermined`, which is a gap and never a pass.

| Check | Criteria | What it asks |
|---|---|---|
| `reduced-motion-respected` | 2.3.3, 2.2.2 | With `prefers-reduced-motion: reduce`, do animations that move or repeat stop or go away? Motion driven by JavaScript timers, such as a carousel that animates with `requestAnimationFrame`, isn't visible to this check. |
| `dark-mode-contrast` | 1.4.3 | With `prefers-color-scheme: dark`, if the page changes, does every piece of text keep its contrast? A page that doesn't adapt isn't failed. |
| `more-contrast-respected` | 1.4.3, 1.4.6 | With `prefers-contrast: more`, if the page responds, does the lowest text contrast stay above the minimum and not drop? The result says whether enhanced contrast (7:1) is reached. A page that doesn't respond isn't failed. |
| `less-contrast-stays-readable` | 1.4.3 | With `prefers-contrast: less`, if the page softens, does text stay above the minimum? |
| `reduced-transparency-respected` | 1.4.3, 1.4.11 | With `prefers-reduced-transparency: reduce`, do surfaces that hold text stop being see-through, such as translucent backgrounds and backdrop blur? This preference isn't a WCAG requirement. It matters because see-through backgrounds make text contrast unpredictable. |
| `forced-colors-focus-visible` | 1.4.11, 2.4.7 | In forced colors, is the focus indicator still visible? A ring drawn with `box-shadow` disappears in forced colors, so use an outline. |
| `reflow-at-320px` | 1.4.10 | At 320 CSS pixels wide, does the page scroll sideways, or does anything reach past the right edge? Two-dimensional content such as data tables and maps is exempt, so a person judges those. |
| `text-spacing-no-clipping` | 1.4.12 | With the spacing the criterion names, does any element cut off its text? Overlapping text isn't checked. |

For a component fixture, the checks press the trigger first for archetypes that open something, so the open state is the one measured. A link and a chart aren't activated.
