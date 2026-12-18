---
url: /reference/cli/environment.md
---
# Environment

## Requirements

* Node 22.15 or newer.
* A recent Chrome or Chromium, within two major versions of the one Playwright ships.

To use a specific browser, set `AUTOMATICA11Y_CHROME` to its executable path. If that file doesn't exist, `doctor` reports a missing browser. Otherwise the tool looks for Google Chrome or Chromium in the usual install locations for your system (on Linux, by name on your `PATH`), then for the headless shell that Playwright downloads. `PLAYWRIGHT_BROWSERS_PATH` moves that download location. A browser older than the recommended minimum is used only as a last resort, with a problem reported. When the `CI` environment variable is set, the browser launches with `--no-sandbox`.

Node and a package runner are also needed for npm package targets, because the tool installs the package it audits. Installs run with scripts turned off.

## Old browsers

If `doctor` finds an outdated browser, the audit commands stop with exit 3 unless you pass `--allow-old-browser`. Runs that do use one carry a warning in the report header and in `results.json`, because results may be unreliable. The flag doesn't bypass a missing browser, a launch failure, or an engine self-test. To download a current Chromium instead, run `automatica11y doctor --install-browser`. If the download fails, the installed browser remains an option.

## `doctor` JSON output

`automatica11y doctor --json` prints one object, so scripts and agents can act on a named state and not on prose.

| Field | Meaning |
|---|---|
| `ok` | `true` when Node and the browser both pass. |
| `state` | One of the states below. |
| `node` | The Node version found. |
| `browser` | `kind`, `version`, `path`, and `outdated` for the browser found, or `null`. |
| `install` | `attempted`, `ok`, and `output` for the `--install-browser` download. |
| `problems` | Each problem with its `id`, `message`, and `fix`. |

| State | Meaning |
|---|---|
| `ok` | Node and the browser meet the requirements. |
| `node-unsupported` | Node is older than 22.15. |
| `browser-missing` | No Chrome or Chromium was found. |
| `browser-outdated` | A browser was found, but it's too old. |
| `install-failed-no-browser` | The download failed and no browser exists. |
| `install-failed-outdated` | The download failed and the installed browser is still too old. |
| `other` | Something else is wrong. Read `problems`. |

`doctor` exits 0 when `ok` is true and 3 otherwise.
