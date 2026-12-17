# Write fixtures

A fixture is a small file that renders one component, such as a dialog, a set of tabs, or a menu, in its starting state. automatica11y needs one for each component it tests in an npm package, because it can't tell how a library expects its parts to be assembled. Pages, static HTML, and Storybook builds don't need fixtures.

Components are grouped into archetypes: `button`, `link`, `dialog`, `menu`, `tabs`, `combobox`, `form-field`, `accordion`, `tooltip`, and `live-region`. You write at most one fixture per archetype you care about.

## How the tool fills each archetype

The first run installs the package, loads it in a browser, finds its exports or custom elements, and writes a guess to `mapping.json` in the report folder. It then fills each archetype from the first source that works:

1. **Authored.** A fixture you write. It always wins.
2. **Template.** For `button` and `link`, the tool builds the component from the export name.
3. **Generated.** For dialog, menu, tooltip, tabs, accordion, combobox, form-field, and live-region, the tool builds candidates from the package's parts, runs each in the browser, and keeps the first that behaves. `--no-generate` turns this off.
4. **Gap.** If nothing worked, the report lists what was tried and why each attempt failed. A gap is a finding, not a pass. See [What a result means](/guide/concepts/results).

A generated fixture is a guess about how the library is assembled, so a failure may come from the wiring and not from the library. Write an authored fixture for any archetype that matters to you.

## Write a fixture

1. Run the audit once. Open the report's **Archetypes** table and `mapping.json`. Each archetype is `generated`, `needs-fixture` (the tool found the component but couldn't build a working fixture), or `no-match` (nothing in the package looks like it).
2. For each archetype you want to test, write `fixtures/<target id>/<archetype>.<extension>` in the folder where you run the command. The target id is the label you gave the target (`radix=npm:@radix-ui/react-dialog` has the id `radix`), or the package name with `/` turned into `-`. The report's **Targets** list shows each id.
3. Run the same command again. The tool finds the fixtures folder without `--mapping`.

Write fixtures from the library's public documentation. If the documentation doesn't cover what you need, leave the archetype as a gap. Don't stand in a plain element for the library's component, because the result would describe your element and say nothing about the library.

| Framework | File | What it exports |
|---|---|---|
| React, Vue 3 | `.jsx` | A component that renders the archetype |
| Angular 22+ | `.js` or `.ts` | A component class |
| Svelte 5+ | `.svelte` | The component itself |
| Web components | `.js` | `mount(container)` |
| Plain HTML | `.html` | A markup snippet, with no `<html>` or `<body>` |

To keep a fixture somewhere else, name it in a mapping file and pass `--mapping`:

```json
{
  "radix": {
    "dialog": { "fixture": "my-fixtures/radix-dialog.jsx" },
    "button": { "export": "Button" }
  }
}
```

The keys are target ids, then archetypes. `export` (React) or `tag` (web components) changes which export or element a template uses.

## The rules for a fixture

1. Render the archetype in its **initial state**.
2. Mark **exactly one** element with `data-a11y-trigger`. This is what a person would focus and activate: the button that opens a dialog, the first tab, the combobox input. If nothing can be activated, as with a chart, put `data-a11y-trigger` and `data-a11y-root` on the same outermost element.
3. Mark the main surface with `data-a11y-root`. Put it on the element that carries the role, such as `role="dialog"`, and not on an overlay or portal wrapper. It can appear only after the trigger fires, and it can render in a portal.
4. Mount without console errors. The tool treats errors as a broken fixture.
5. Import the stylesheet the library's documentation says to load. Without it the library renders unstyled and the results describe that.
6. Include every part the documentation marks as required, such as a dialog's title and description, so the component doesn't log warnings.

The attributes have to reach the DOM. If a component drops unknown props, use the library's documented way to render your own element in its place, such as `asChild` in Radix or `as` in Headless UI, and put the attribute on that element. If the library has no such way, leave a gap.

## Examples

A React fixture. JSX works without importing React, and the tool installs the library for you.

```jsx
import * as Dialog from "@radix-ui/react-dialog";

export default function Fixture() {
  return (
    <Dialog.Root>
      <Dialog.Trigger data-a11y-trigger>Open dialog</Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay />
        <Dialog.Content data-a11y-root>
          <Dialog.Title>Edit profile</Dialog.Title>
          <Dialog.Description>Update your details.</Dialog.Description>
          <Dialog.Close>Close</Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
```

A web component fixture. The tool imports the package first, so its elements are defined before `mount` runs. The attributes can sit on a host element, a slotted child, or an element inside an **open** shadow root. A **closed** shadow root hides its content from every tool, so the report lists it as not testable.

```js
export default function mount(container) {
  container.innerHTML = `
    <my-dialog>
      <button slot="trigger" data-a11y-trigger type="button">Open</button>
      <div slot="content" data-a11y-root role="dialog" aria-label="Details">...</div>
    </my-dialog>`;
}
```

### Framework notes

- **Vue 3.** The default export is a component. Don't import `h` or `Fragment`, because the tool supplies them and an import fails the bundle. Export `setup(app)` if the library needs a plugin or a theme.
- **Angular 22+.** Use a plain `.js` file and call the decorator as a function, for example `Component({ ... })(Fixture)`. Export `providers` as an array when the library needs application providers. A `.ts` fixture works too, but get services with `inject()` and not constructor parameters. Angular libraries split their parts across sub-paths, so audit them with a sub-path target such as `npm:@angular/material/menu`.
- **Svelte 5+.** Use runes for state. Some libraries give you builders and not components, and the tool generates nothing for those, so write the fixture from the documentation. A library that imports SvelteKit-only modules (`$app/...`) can't run.
- **Plain HTML.** List what loads as sub-paths in the target: `npm:pkg/base.css,pkg/components.css,other/behavior.iife.js`. Stylesheets load first, then the markup, then the scripts, so a script that wires up elements at start finds them.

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

- Put `data-a11y-trigger` on the control that makes the message appear, such as a Save button. A message that's on the page from the start has nothing to announce, so the report shows a gap and asks for a trigger.
- Put `data-a11y-root` on the message: the element with the role, or the element whose text changes. It can already be in the page and empty, or the trigger can insert it.
- If the message has a dismiss control, put it inside the root.

## Check your fixture

Run the audit and look at the **Archetypes** table. `ran` means it worked. A `gap` row says what went wrong, such as a missing `data-a11y-trigger` or a fixture that didn't bundle. Fix the file and run again.

Fixtures are code that the tool bundles and runs in a browser on your machine. Package installs run with scripts turned off.
