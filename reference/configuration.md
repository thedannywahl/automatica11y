---
url: /reference/configuration.md
---
# Configuration file

A configuration file holds the settings a CI run uses, so they live in the repository and not in a command line. The CLI (`audit`, `compare`, and `ci`) and the GitHub Action read the same file. A file isn't required.

The tool reads `.automatica11y.yml` from the working directory. Pass `--config <file>` to use another file. An explicit file that doesn't exist is an error.

A [JSON Schema](/reference/specification/config-format) describes the file, so an editor can complete and check it.

```bash
automatica11y ci --config .automatica11y.yml
```

This example sets every audit and delivery field. Omit any field to use its default.

```yaml
version: 1
targets:
  - site=./dist
options:
  wcag: '2.2'
  level: AA
  tiers: [rules, interactions, computed, conditions, vsr]
  engines: [axe, ibm]
  libA11y: [on, off]
  maxStories: 200
  generate: true
  out: ./a11y-report
fail:
  axe: serious
  ibm: 1
  mode: any
  incomplete: true
  review: false
  checks: false
artifacts:
  enabled: true
  name: accessibility-report
  retentionDays: 14
summary: true
```

## Fields

| Field | Type | What it holds |
|---|---|---|
| `version` | `1` | Required. The format version. |
| `targets` | list of strings | One or more [targets](/reference/targets/syntax). One audits. Two or more compare. |
| `options` | object | Audit settings. See [options](#options). |
| `fail` | object | Failure gates. See [fail](#fail). |
| `localPackages` | object | Package names mapped to local paths, the same as repeating [`--local-package`](/reference/cli/options). |
| `server` | object | A server the run starts for a local application. See [server](#server). |
| `artifacts` | object | Report upload, for the GitHub Action. See [artifacts](#artifacts). |
| `summary` | boolean | Whether the GitHub Action writes a job summary. |

Any other key is an error, including a duplicate key or a custom YAML tag.

### options

Each key sets the [command line option](/reference/cli/options) shown in the table's "Config key" column. The option's page has the values and defaults.

| Key | Type |
|---|---|
| `wcag`, `level`, `mapping`, `out`, `discoveryScope`, `crawlerConfig` | string. Quote WCAG versions, as in `'2.2'`. |
| `tiers`, `engines`, `archetypes`, `libA11y`, `sitemaps` | nonempty list of strings |
| `generate`, `screenshots`, `crawl`, `ignoreRobots` | boolean |
| `maxStories`, `maxPages` | whole number, at least 1 |
| `maxDepth` | whole number, at least 0 |
| `crawlDelay` | number, at least 0 |

`options.archetypes` is left out of the example so all archetypes run. Add `options.archetypes: [button, dialog]` to limit component coverage.

### fail

| Key | Values | Command line option |
|---|---|---|
| `axe` | `minor`, `moderate`, `serious`, `critical`, or `null` | `--fail-on-axe` |
| `ibm` | `1`, `2`, `3`, or `null` | `--fail-on-ibm` |
| `mode` | `any` or `all` | `--fail-mode` |
| `incomplete`, `review`, `checks` | boolean | `--fail-on-incomplete`, `--fail-on-review`, `--fail-on-checks` |

`null` turns a threshold off. [Choose what fails the build](/guide/ci-gates) explains what each gate does.

### server

Starts a server for a local application, waits until it answers, and stops it when the run ends. It needs `ci` or the GitHub Action. `audit` and `compare` reject it.

| Key | Type | What it holds |
|---|---|---|
| `command` | string | Required. The command that starts the server. It runs in a shell, so only use a command you trust. |
| `url` | string | Required. The readiness URL. It must be HTTP(S) on `localhost`, `127.0.0.1`, or `[::1]`, with no credentials. |
| `timeoutSeconds` | whole number | How long to wait for readiness. It must be at least 1. |
| `cwd` | string | The folder to run the command in. |

[Use the GitHub Action](/guide/github-action#local-server) has an example and covers failure behavior.

### artifacts

| Key | Type | What it holds |
|---|---|---|
| `enabled` | boolean | Upload the report folder as a workflow artifact. |
| `name` | string | The artifact name. |
| `retentionDays` | whole number, 1 to 90 | How long GitHub keeps it. |

## Precedence

Later sources override earlier ones:

1. Built-in defaults.
2. The YAML file.
3. Explicit Action inputs or command line flags.

Objects merge by known field. Lists and the target list replace the earlier value entirely. A blank Action input doesn't override the YAML value.

## Paths

Relative paths resolve from `working-directory` (the Action) or the current directory (the CLI), and never from the folder holding the config file. That includes target paths, the config file itself, mapping files and the authored fixtures they name, the report folder, and server directories.
