---
url: /guide/fixture-options.md
---
# Fixture options

These settings go beyond the basic fixture described in [Write fixtures](/guide/fixtures). Most use the mapping file, a JSON file you pass with `--mapping` or keep beside your fixtures.

## Library accessibility options

Some libraries ship accessibility features you have to switch on. Declare it in the mapping file next to `fixture`, for example `{ "charts": { "chart": { "libA11y": true } } }`. The fixture then receives a `libA11y` value of `true` or `false`: a prop in React, a second argument in web components (`mount(container, { libA11y })`), or `let { libA11y } = $props()` in Svelte. `--lib-a11y on,off` runs the fixture both ways and labels each result.

## Companion packages

If a library needs another package beside it, such as a token stylesheet, name it under `install` in the mapping file. The tool installs it next to the library with install scripts off, and the fixture can import it.

```json
{
  "lib": {
    "live-region": { "fixture": "fixtures/lib/live-region.js", "install": ["@scope/tokens"] }
  }
}
```

List only what the library's documentation asks you to load. Each entry is a package name with an optional version. Flags, paths, and URLs are refused.

## How states are reached

For a dialog, menu, tooltip, or combobox, the tool tests the closed state, activates the trigger, and tests the open state. For an accordion it tests collapsed, then expanded. It activates the trigger by clicking it, except for a tooltip, which it focuses, so a tooltip has to open on focus and not only on pointer hover.

After activation, the element with `data-a11y-root` must be attached to the document and not hidden. The tool also counts the surface as open if the trigger has `aria-expanded="true"`. If neither holds, the open state is reported as failed, with the reason.

### Live regions

The `live-region` archetype covers any message that appears, changes, or goes away without moving focus, such as alerts, status messages, and toasts.

* Put `data-a11y-trigger` on the control that makes the message appear, such as a Save button. A message that's on the page from the start has nothing to announce, so the report shows a gap and asks for a trigger.
* Put `data-a11y-root` on the message: the element with the role, or the element whose text changes. It can already be in the page and empty, or the trigger can insert it.
* If the message has a dismiss control, put it inside the root.
