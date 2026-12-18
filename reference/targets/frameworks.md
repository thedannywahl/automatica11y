---
url: /reference/targets/frameworks.md
---
# Supported frameworks

For an npm package target, the tool reads the package's metadata and picks a framework. The first rule that matches wins.

| Order | Framework | The package matches when | Supported |
|---|---|---|---|
| 1 | React | `react` or `react-dom` is a peer dependency, or `react` is a dependency | Yes |
| 2 | Web components | The package has a `customElements` manifest | Yes |
| 3 | Vue | `vue` is a peer dependency or dependency | Vue 3 only. Vue 2 is reported as unsupported. |
| 4 | Angular | `@angular/core` is a peer dependency or dependency | Angular 22 and newer. Older versions are reported as unsupported. |
| 5 | Svelte | `svelte` is a peer dependency or dependency | Svelte 5 and newer. Older versions are reported as unsupported. |
| 6 | Other frameworks | `solid-js`, `preact`, `@builder.io/qwik`, or `ember-source` is a peer dependency | No. Reported as unsupported. |
| 7 | Web components | The package depends on `lit`, `lit-element`, `@lit/reactive-element`, `@stencil/core`, `@microsoft/fast-element`, or `@polymer/polymer` | Yes |
| 8 | Plain HTML | The package ships a stylesheet or a browser script, has no script entry, and needs no framework | Yes |
| 9 | Undecided | None of the above | The run decides after it installs and loads the package. |

## Unsupported packages

A package for an unsupported framework stays in the plan as `npm-unsupported`. Its result is `unsupported`, and the report names the framework. The other targets in a comparison still run. Their Storybooks work, because a Storybook renders stories in a page whatever the framework. See [Limits](/guide/concepts/limits).

## What each framework needs

| Framework | Fixture file | Notes |
|---|---|---|
| React | `.jsx` | JSX works without importing React. |
| Vue 3 | `.jsx` | The tool supplies `h` and `Fragment`. |
| Angular 22+ | `.js` or `.ts` | The tool loads Angular's runtime compiler. A `.ts` fixture gets services from `inject()`. |
| Svelte 5+ | `.svelte` | The tool compiles the library's `.svelte` source. A library that imports SvelteKit-only modules can't run. |
| Web components | `.js` | The file exports `mount(container)`. |
| Plain HTML | `.html` | A markup snippet. Nothing is generated, because plain HTML has no exports or selectors to build a fixture from. |

See [Write fixtures](/guide/fixtures) and [Fixture examples](/guide/fixture-examples).
