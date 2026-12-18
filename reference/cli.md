---
url: /reference/cli.md
---
# Command line

`automatica11y` has six commands. `a11y` is an alias for the same program.

```text
automatica11y audit <target> [options]
automatica11y check <target> [options]
automatica11y compare <target> <target> [<target>...] [options]
automatica11y ci [<target>...] [options]
automatica11y run --plan <plan.json>
automatica11y doctor [--install-browser] [--json]
automatica11y guide [<topic>]
automatica11y --version
```

Run any command with `--help` to print its options. `--version` (or `-v`) prints the installed version.

* [Commands](/reference/cli/commands) describes what each command does and how they differ.
* [Options](/reference/cli/options) lists every option with its default and its configuration file key.
* [Exit codes](/reference/cli/exit-codes) explains what each code means and which gates produce it.
* [Environment](/reference/cli/environment) covers the Node and browser requirements and the output of `doctor`.

## Targets

A target is `[label=]<spec>`. A spec is an `http(s)` URL, an npm package written `npm:name`, or a path. A path with no prefix is relative to the working folder, so `button` means the folder `./button`. See [Choose targets](/guide/targets) for every kind of target and how to group them.

## Output files

Each run writes to its own folder under `./a11y-report` by default. An explicit `--out` folder is used exactly as given.

* `report.md` is a complete report, written without any model. It opens with a coverage matrix, then lists findings, then ends with a method note.
* `results.json` holds everything, including element selectors and announcement logs.
* `plan.json` records what ran and the resolved tool and package versions, including local package source paths.
* `mapping.json` appears for npm targets. See [Write fixtures](/guide/fixtures).
* With `--screenshots`, `report.md` links to annotated PNGs beside the relevant findings, and `results.json` records their paths relative to the output directory.

See [Read a report](/guide/reports) for how to interpret them.
