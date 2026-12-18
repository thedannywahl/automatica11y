---
url: /guide/fixture-examples.md
---
# Fixture examples

Examples for the fixture rules in [Write fixtures](/guide/fixtures).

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

## Framework notes

* **Vue 3.** The default export is a component. Don't import `h` or `Fragment`, because the tool supplies them and an import fails the bundle. Export `setup(app)` if the library needs a plugin or a theme.
* **Angular 22+.** Use a plain `.js` file and call the decorator as a function, for example `Component({ ... })(Fixture)`. Export `providers` as an array when the library needs application providers. A `.ts` fixture works too, but get services with `inject()` and not constructor parameters. Angular libraries split their parts across sub-paths, so audit them with a sub-path target such as `npm:@angular/material/menu`.
* **Svelte 5+.** Use runes for state. Some libraries give you builders and not components, and the tool generates nothing for those, so write the fixture from the documentation. A library that imports SvelteKit-only modules (`$app/...`) can't run.
* **Plain HTML.** List what loads as sub-paths in the target: `npm:pkg/base.css,pkg/components.css,other/behavior.iife.js`. Stylesheets load first, then the markup, then the scripts, so a script that wires up elements at start finds them.
