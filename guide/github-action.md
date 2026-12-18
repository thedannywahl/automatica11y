---
url: /guide/github-action.md
---
# GitHub Action

Run on an Ubuntu GitHub-hosted runner or an Ubuntu self-hosted runner with permission to install Chromium's system dependencies. The Action sets up Node 26, installs the tool from the selected Action checkout in an isolated temporary directory, and downloads the matching Playwright headless shell. It does not install or build your application.

The npm package and Action share the same release version and immutable `v<version>` tag. Pin the reviewed release commit for production; the Action runs code from that checkout, not the latest npm version. Releases are created only after the Node matrix and Action smoke tests pass. GitHub Marketplace listing setup remains a repository-owner task.

## Built site

Build your site first, then pass its output directory. Built HTML and Storybook directories are served automatically; they do not need a separate dev server.

```yaml
name: Accessibility
on: [push, pull_request]
permissions:
  contents: read
jobs:
  accessibility:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout
      - uses: actions/setup-node
        with:
          node-version: '26'
      - run: npm ci
      - run: npm run build
      - uses: thedannywahl/automatica11y
        with:
          targets: ./dist
          tiers: rules
```

`tiers: rules` intentionally limits coverage to rule engines. Omit it to run all five tiers. A URL or `npm:package` can replace the built path. For npm targets, check in authored fixtures and mappings when generated fixtures are insufficient.

To choose which findings fail the build, see [Choose what fails the build](/guide/ci-gates). To keep settings in a file, see the [configuration file](/reference/configuration/).

## Site audits

For site audits, set `crawl: 'true'` and/or `sitemaps` (one URL per line) with one HTTP(S) root in `targets`. Discovery limits and `crawler-config` match the CLI. See [authenticated site discovery](/guide/site-discovery) for inputs and trusted-hook security requirements.

## Local server

The caller installs the application's dependencies. The Action starts the trusted command, waits for an HTTP 2xx or 3xx readiness response, and cleans up the process group afterward, including failure and cancellation paths.

```yaml
version: 1
targets: [http://127.0.0.1:4173]
server:
  command: npm run dev -- --host 127.0.0.1 --port 4173 --strictPort
  url: http://127.0.0.1:4173
  timeoutSeconds: 60
  cwd: .
options:
  tiers: [rules]
```

The readiness URL must be HTTP(S) on `localhost`, `127.0.0.1`, or `[::1]`, without credentials. If it already responds before startup, the Action fails rather than auditing an unrelated server. Startup exit, timeout, or server exit during the audit fails CI. `--plan` validates the settings without starting the server or browser. `server-command`, `server-url`, `server-timeout`, and `server-working-directory` inputs override the corresponding YAML values.

## Comparisons and overrides

One target audits; two or more compare under the same settings. Use one target per line, retaining labels and npm companion lists as single strings:

```yaml
- uses: thedannywahl/automatica11y@main
  with:
    config: .automatica11y.yml
    targets: |
      current=https://example.com/current
      candidate=https://example.com/candidate
    fail-on-axe: critical
    fail-on-review: 'true'
    artifact-name: comparison-report
```

Inputs override the YAML file. See [GitHub Action inputs and outputs](/reference/github-action#inputs) for the full list.

For a matrix, use a unique artifact name and report directory:

```yaml
with:
  artifact-name: a11y-${{ matrix.component }}
  out: ./reports/${{ matrix.component }}
```

## Trust boundaries

Targets and options are passed as argument arrays, never evaluated as shell fragments. Only `server.command` is an explicitly trusted shell command; do not populate it from untrusted pull-request text. npm installs disable lifecycle scripts, but package bundles and server commands still execute code. Do not run untrusted projects with privileged `pull_request_target` credentials.

Reports can contain target URLs, DOM snippets, paths, and generated fixtures. Avoid credentials in target URLs and page markup; GitHub log masking does not redact report artifacts. Restrict artifact access/retention and disable artifact uploads or summaries where needed.
