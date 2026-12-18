---
url: /reference/output/mapping-json.md
---
# mapping.json

For npm targets, the first run writes its guess about how each package maps to archetypes to `mapping.json` in the output folder. Copy it, edit it, and pass it back with [`--mapping`](/reference/cli/options) to override the guess. [Write fixtures](/guide/fixtures) shows when to do that.

The file is keyed by target id, then archetype:

```json
{
  "radix": {
    "dialog": { "status": "authored", "fixture": "fixtures/radix/dialog.jsx" },
    "tabs": { "status": "needs-fixture", "reason": "The generated fixture didn't render." }
  }
}
```

An invalid file stops the run with a summary of what's wrong.

## Fields

All fields are optional.

| Field | What it holds |
|---|---|
| `flavor` | `react`, `vue`, `angular`, `svelte`, `html`, or `wc`. |
| `export` | The export name a React or Vue fixture or template uses. |
| `tag` | The custom element tag a web component fixture or template uses. |
| `fixture` | The path to an authored fixture, relative to where you run the command. `null` means none. |
| `libA11y` | `true` when the library ships opt-in accessibility features. The fixture receives `libA11y`, and `--lib-a11y` runs it both ways. |
| `install` | Other packages to install beside the target, such as a stylesheet or theme the library asks for. |
| `status` | `template`, `authored`, `generated`, `needs-fixture`, or `no-match`. |
| `recipe`, `summary`, `used`, `generatedFile` | For a generated fixture: which recipe worked, what it was, the parts it used, and where its source was written. |
| `candidates`, `parts`, `reason` | What the scan found, and why no fixture could be built. |

Only the first group matters when you write a mapping by hand. The rest is evidence the tool records. A `needs-fixture` or `no-match` entry is a gap in the report.
