---
url: /guide/concepts/limits.md
---
# Limits

These limits apply to every run. Reports repeat only the ones that affect a specific result. For how gaps and failures are counted, see [What a result means](/guide/concepts/results).

* Automated rules find only part of what WCAG covers. They can't judge whether alt text is meaningful, whether link and heading text make sense in context, cognitive load, real focus and reading order in use, or how real screen readers behave. A person has to check those.
* Components are tested in the states a fixture shows. Dialogs, menus, tooltips, and comboboxes run closed and open, and live regions run before and after the message. Other states aren't visited.
* Content on a canvas with no alternative, or inside a closed shadow root, can't be tested, and the report says so. The virtual screen reader can't read inside shadow roots at all.
* Motion driven by JavaScript timers, such as a carousel that animates with `requestAnimationFrame`, isn't visible to the reduced motion check.
* A Svelte library that imports SvelteKit-only modules (`$app/environment` and the like) can't run on its own. The target fails, and the report names the import.
* Vue 2, Svelte 4 and older, Angular older than version 22, and other frameworks report "unsupported framework." Their Storybooks work, because a Storybook renders stories in a page whatever the framework.
* Native screen readers aren't part of this version. The [ARIA-AT-informed regression fixtures and manual follow-up](/reference/aria-at-fixtures#aria-at-informed-regression-fixtures) distinguish browser-observable checks from real speech and reading-cursor behavior; automated passes do not establish real-AT interoperability.
* Results are a snapshot. The tools run at their latest versions, and the report records them.
