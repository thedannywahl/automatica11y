---
url: /guide/fixtures.md
---
# Write fixtures

A fixture is a small file that renders one component, such as a dialog, a set of tabs, or a menu, in its starting state. automatica11y needs one for each component it tests in an npm package, because it can't tell how a library expects its parts to be assembled. Pages, static HTML, and Storybook builds don't need fixtures.

Components are grouped into archetypes: `button`, `link`, `dialog`, `menu`, `tabs`, `combobox`, `form-field`, `accordion`, `tooltip`, `live-region`, and `chart`. You write at most one fixture per archetype you care about.

## How the tool fills each archetype

The first run installs the package, loads it in a browser, finds its exports or custom elements, and writes a guess to `mapping.json` in the report folder. It then fills each archetype from the first source that works:

1. **Authored.** A fixture you write. It always wins.
2. **Template.** For `button` and `link`, the tool builds the component from the export name.
3. **Generated.** For dialog, menu, tooltip, tabs, accordion, combobox, form-field, and live-region, the tool builds candidates from the package's parts, runs each in the browser, and keeps the first that behaves. `--no-generate` turns this off.
4. **Gap.** If nothing worked, the report lists what was tried and why each attempt failed. A gap is a finding, not a pass. See [What a result means](/guide/concepts/results).

A generated fixture is a guess about how the library is assembled, so a failure may come from the wiring and not from the library. Write an authored fixture for any archetype that matters to you. A `chart` is never templated or generated, because it has nothing to wire, so it always needs an authored fixture.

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

See [Fixture examples](/guide/fixture-examples) for a React fixture, a web component fixture, and notes for Vue 3, Angular, Svelte, and plain HTML.

## Check your fixture

Run the audit and look at the **Archetypes** table. `ran` means it worked. A `gap` row says what went wrong, such as a missing `data-a11y-trigger` or a fixture that didn't bundle. Fix the file and run again.

Fixtures are code that the tool bundles and runs in a browser on your machine. Package installs run with scripts turned off.

For library accessibility options, companion packages, how open states are reached, and live regions, see [Fixture options](/guide/fixture-options).
