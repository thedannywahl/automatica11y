---
url: /reference/cli/commands.md
---
# Commands

All commands that run an audit take the same [options](/reference/cli/options).

## `audit`

```text
automatica11y audit <target> [options]
```

Checks how accessible one target is. `check` is an alias for `audit`.

## `compare`

```text
automatica11y compare <target> <target> [<target>...] [options]
```

Audits two or more targets with the same settings and writes one comparative report. One failing target doesn't stop a comparison. It's recorded with its reason, and the others run.

## `ci`

```text
automatica11y ci [<target>...] [options]
```

Audits one target or compares several, with gates meant for a build pipeline. Targets can come from the [configuration file](/reference/configuration/). Differences from `audit` and `compare`:

* Defaults fail the run on axe violations at `serious` or higher, IBM Toolkit level 1 violations, and incomplete execution or coverage. Manual review findings and non-rule check failures are opt-in. See [Choose what fails the build](/guide/ci-gates).
* It accepts the managed-server options `--server-command`, `--server-url`, `--server-timeout`, and `--server-working-directory`, which start a local application before the audit and stop it afterward.

## `run`

```text
automatica11y run --plan <plan.json>
```

Re-runs a saved plan. It warns if the tool versions have changed since the plan was written. `audit --plan` and `compare --plan` write a plan without running it. See [`--plan`](/reference/cli/options#output).

## `doctor`

```text
automatica11y doctor [--install-browser] [--json]
```

Checks that Node and a browser meet the [requirements](/reference/cli/environment). It exits 0 when both are fine and 3 when something needs fixing, and prints the fix for each problem.

* `--install-browser` downloads Chromium when the check finds a missing or outdated browser.
* `--json` prints one JSON object instead of text. See [Environment](/reference/cli/environment#doctor-json-output) for its fields.

## `guide`

```text
automatica11y guide [<topic>]
```

Prints the guidance an AI agent follows, from the files that ship in the package, so it always matches the installed version. With no topic it prints `agents`.

| Topic | What it prints |
|---|---|
| `agents` | Where an agent starts, and where to read the rest |
| `skill` | The core steps: check, build the command, run it |
| `setup` | What to do for each `doctor` state |
| `targets` | Local pages, Storybooks, npm packages, and grouping |
| `site` | Crawling, sitemaps, and authentication |
| `fixtures` | Writing the fixtures an npm package needs |
| `reporting` | Writing the report from the results |

The same text is on this site under [Agent steps](/reference/agent-steps/). See [With an AI agent](/guide/getting-started/ai).
