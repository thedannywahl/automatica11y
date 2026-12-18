[![automatica11y Open Graph preview](https://automatica11y.dev/og.png)](https://automatica11y.dev/)

# automatica11y

Test and compare the accessibility of web pages, Storybook builds, and npm component libraries.

automatica11y helps answer two questions:

- How accessible is this? (`audit`)
- How do these compare? (`compare`)

For a whole-site request, use opt-in [sitemap or rendered-link discovery](docs/src/guide/site-discovery.md), including trusted authentication hooks:

```bash
automatica11y audit https://example.com/docs/ --crawl
automatica11y audit https://example.com/docs/ --sitemap https://example.com/sitemap.xml
```

## Quick start

Run it from your terminal:

```bash
npx -y automatica11y audit npm:@instructure/ui-buttons
```

Install the [skill](skills/automatica11y/SKILL.md) and use it with an agent:

```text
/automatica11y compare "example.com/a.html" "example.com/b.html"
```
Add it to your CI pipeline:

```bash
automatica11y ci ./dist
```

For a local package, map its name to the built output:

```bash
automatica11y ci ui=npm:@scope/ui --local-package @scope/ui=./packages/ui/dist
```

Or use the [GitHub Action](docs/src/guide/github-action.md) on an Ubuntu runner after building your site:

```yaml
- uses: thedannywahl/automatica11y@main
  with:
    targets: ./dist
```

Pin a reviewed commit containing the Action for production. The Action installs the tool and Chromium, writes a job summary, and uploads reports even when a CI gate fails. A shared `.automatica11y.yml` config controls audit options, failure policies, and optional local server startup.

**[Read the documentation](https://automatica11y.dev/)**

## Why use it

Most accessibility tools scan one page and hand back one score. automatica11y is built for the questions that come before and after that scan.

### It compares

Pick two component libraries, two versions of one component, or two sites, and `compare` runs them under the same settings, side by side. "Is this library's dialog better than that one?" gets an answer you can check.

### It tests components, not just pages

Point it at an npm package. It installs the package on its own, finds the components, builds the test fixtures it needs (React, Vue 3, Angular 22 and newer, Svelte 5 and newer, plain HTML, and web components), then opens the dialogs and menus and presses the keys.

### It's composable

Out of the box it looks at standard accessibility interactions and archetypes (buttons, links, dialogs, contrast, etc.) and you can bring your own simple fixtures for more complex components.

### An AI agent can run it

The tool prints its own instructions, so you can ask an agent "how accessible is Radix Dialog?" and it knows what to do.

## What a result looks like

automatica11y generates a machine-readable json findings report, and a human-readable markdown version. Here's an excerpt from a real run on the carousel in `shadcn/ui`:

| Check | Result | Detail |
|---|---|---|
| `focus-indicator-contrast` | fail | The border has 2.58:1 against what's next to it (needs 3:1). |
| `forced-colors-focus-visible` | fail | With forced colors on, only four of 156 changed pixels reach 3:1 against their unfocused color. |
| `boundary-contrast` | pass | The strongest mark is its icon stroke, at 19.79:1 (needs 3:1). |

> axe-core found no automated violations on that component. IBM Equal Access found one: the carousel's region has no label.

## Limits

automatica11y is not an attestation or certification tool. Automated checks cover only part of WCAG. They can't judge whether alt text is meaningful, whether the reading order makes sense, or how real screen readers behave, and the screen reader it runs is simulated. A person has to check those.

A report says "no automated violations found" where an engine found none, and never says "accessible." A gap, an error, or a result that isn't testable is a finding, not a pass.

## Showcase

Using `automatica11y`?  Add the badge to your README.

[![automatica11y badge](https://img.shields.io/badge/automatica11y-E665B4?logo=data:image/svg%2Bxml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0Ij48ZyBmaWxsPSJub25lIiBzdHJva2U9IndoaXRlIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCI%2BPGNpcmNsZSBjeD0iMTIiIGN5PSIxMiIgcj0iMTAiLz48cGF0aCBkPSJtNy41NyA5LjU2IDQuNDggMS40OSA0LjQ3LTEuNDlNMTIuMDUgMTEuMDV2Mi45OW0tMi4yNCA0LjQ4IDIuMjQtNC40OCAyLjIzIDQuNDgiLz48L2c%2BPGNpcmNsZSBjeD0iMTIiIGN5PSI2LjQ4NSIgcj0iMiIgZmlsbD0id2hpdGUiLz48L3N2Zz4%3D)](https://img.shields.io/badge/automatica11y-E665B4?logo=data:image/svg%2Bxml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0Ij48ZyBmaWxsPSJub25lIiBzdHJva2U9IndoaXRlIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCI%2BPGNpcmNsZSBjeD0iMTIiIGN5PSIxMiIgcj0iMTAiLz48cGF0aCBkPSJtNy41NyA5LjU2IDQuNDggMS40OSA0LjQ3LTEuNDlNMTIuMDUgMTEuMDV2Mi45OW0tMi4yNCA0LjQ4IDIuMjQtNC40OCAyLjIzIDQuNDgiLz48L2c%2BPGNpcmNsZSBjeD0iMTIiIGN5PSI2LjQ4NSIgcj0iMiIgZmlsbD0id2hpdGUiLz48L3N2Zz4%3D)

Or use the Github Actions variant (replace `:owner`, `:repo`, and `:workflow` with yours.)

[![automatica11y CI status](https://img.shields.io/github/actions/workflow/status/thedannywahl/automatica11y/docs.yml?branch=main&label=automatica11y&labelColor=E665B4&logo=data:image/svg%2Bxml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0Ij48ZyBmaWxsPSJub25lIiBzdHJva2U9IndoaXRlIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCI%2BPGNpcmNsZSBjeD0iMTIiIGN5PSIxMiIgcj0iMTAiLz48cGF0aCBkPSJtNy41NyA5LjU2IDQuNDggMS40OSA0LjQ3LTEuNDlNMTIuMDUgMTEuMDV2Mi45OW0tMi4yNCA0LjQ4IDIuMjQtNC40OCAyLjIzIDQuNDgiLz48L2c%2BPGNpcmNsZSBjeD0iMTIiIGN5PSI2LjQ4NSIgcj0iMiIgZmlsbD0id2hpdGUiLz48L3N2Zz4%3D)](https://img.shields.io/github/actions/workflow/status/:owner/:repo/:workflow.yml?branch=main&label=automatica11y&labelColor=E665B4&logo=data:image/svg%2Bxml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0Ij48ZyBmaWxsPSJub25lIiBzdHJva2U9IndoaXRlIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCI%2BPGNpcmNsZSBjeD0iMTIiIGN5PSIxMiIgcj0iMTAiLz48cGF0aCBkPSJtNy41NyA5LjU2IDQuNDggMS40OSA0LjQ3LTEuNDlNMTIuMDUgMTEuMDV2Mi45OW0tMi4yNCA0LjQ4IDIuMjQtNC40OCAyLjIzIDQuNDgiLz48L2c%2BPGNpcmNsZSBjeD0iMTIiIGN5PSI2LjQ4NSIgcj0iMiIgZmlsbD0id2hpdGUiLz48L3N2Zz4%3D)

## License

MIT. See [LICENSE](LICENSE). The WCAG data below has its own terms.

## Contributing and releases

Run `npm run lint` and `npm run test:release` before opening a PR. Chrome or Chromium is required. The release suite runs the same unfiltered tests as `npm test`, including documentation accessibility checks. Any skipped tests fail CI.

Changes to shipped code, runtime dependencies, the Action, or packaged instructions need a package Changeset (`npm run changeset`). CI checks PRs across Node 22, 24, and 26 and runs the real Action smoke tests. Changesets generates the version PR, which auto-merges only after required checks pass. npm and the Action share one immutable version tag and GitHub Release. See the [release runbook](.github/RELEASING.md) for credentials, branch rules, docs deployments, and recovery.

## Attribution

automatica11y reads WCAG criterion numbers, names, levels, and versions from the W3C's published JSON, [wcag.json](https://www.w3.org/WAI/WCAG22/wcag.json). The package ships that file in `src/data/` without changes.

Source: [Web Content Accessibility Guidelines (WCAG) 2.2](https://www.w3.org/TR/WCAG22/), W3C. The JSON is used under the [terms in the W3C WCAG repository](https://github.com/w3c/wcag/blob/main/11ty/json/README.md): the source is credited with a link, and the content isn't changed. See also the [W3C Document License](https://www.w3.org/copyright/document-license/) and [W3C Intellectual Rights](https://www.w3.org/copyright/intellectual-rights/). The links that reports build to each criterion are added by automatica11y and aren't part of the W3C data.

Every report repeats this credit in its closing section. To refresh the data, run `npm run update-wcag`.
