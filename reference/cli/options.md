---
url: /reference/cli/options.md
---
# Options

These options work on `audit`, `check`, `compare`, and `ci` unless a section says otherwise. The last column is the matching key in the [configuration file](/reference/configuration/). A flag overrides the file.

## Standards and engines

| Option | Default | What it does | Config key |
|---|---|---|---|
| `--wcag 2.0\|2.1\|2.2` | `2.2` | The WCAG version. Quote it in YAML. | `options.wcag` |
| `--level A\|AA\|AAA` | `AA` | The conformance level. IBM Equal Access has no AAA rules, so it runs its AA rules and says so. | `options.level` |
| `--engine axe,ibm` | both | Which rule engines run. | `options.engines` |
| `--tiers rules,interactions,computed,conditions,vsr` | all five | Which tiers run. See [What it checks](/reference/checks/). | `options.tiers` |

## Targets and fixtures

| Option | Default | What it does | Config key |
|---|---|---|---|
| `--archetypes a,b` | all | Limit npm and Storybook targets to these archetypes: `button`, `link`, `dialog`, `menu`, `tabs`, `combobox`, `form-field`, `accordion`, `tooltip`, `live-region`, or `chart`. | `options.archetypes` |
| `--lib-a11y on,off` | both | For libraries with opt-in accessibility features. See [Fixture options](/guide/fixture-options). | `options.libA11y` |
| `--mapping <file>` | none | A mapping file for npm targets. | `options.mapping` |
| `--local-package <name=path>` | none | Use a local package directory or `.tgz` for a named npm package. Repeat for companions. Unmapped packages still resolve from npm. | `localPackages` |
| `--generate` | on | Enable generated fixtures, overriding `generate: false` in the file. | `options.generate` |
| `--no-generate` | off | Don't build fixtures for npm packages. Only authored fixtures and the `button` and `link` templates run. | `options.generate` |
| `--max-stories <n>` | `200` | The Storybook story cap. The cap spreads over components. | `options.maxStories` |

## Site discovery

These apply when a target is a site. [Discover a site](/guide/site-discovery) explains how they work together, including authentication.

| Option | Default | What it does | Config key |
|---|---|---|---|
| `--crawl` | off | Discover rendered links within the root's path subtree. | `options.crawl` |
| `--sitemap <url>` | none | Seed pages from a same-origin sitemap. Repeat for more than one. | `options.sitemaps` |
| `--max-pages <n>` | `100` | Crawlee's handled-request limit. Retries are extra. | `options.maxPages` |
| `--max-depth <n>` | `5` | Crawlee link depth, with seeds at 0. | `options.maxDepth` |
| `--crawl-delay <seconds>` | `1` | Crawlee's same-domain delay. It doesn't pace subrequests. | `options.crawlDelay` |
| `--discovery-scope subtree\|origin` | `subtree` | Whether discovery stays under the root's path or covers the whole origin. | `options.discoveryScope` |
| `--ignore-robots` | off | Explicitly opt out of `robots.txt` checks. | `options.ignoreRobots` |
| `--crawler-config <module>` | none | A trusted local ESM module of hooks. Never put secrets in plans. | `options.crawlerConfig` |

## Output

| Option | Default | What it does | Config key |
|---|---|---|---|
| `--out <dir>` | `./a11y-report/<unique-run>` | Where results go. Each default run gets its own timestamped folder. An explicit folder is used exactly as given and can overwrite an earlier run there. | `options.out` |
| `--screenshots` / `--no-screenshots` | off | Save annotated full-page screenshots for rule violations and link them from the report. | `options.screenshots` |
| `--plan` | off | Classify the targets and write `plan.json`, then stop. Nothing installs and no browser launches. | none |
| `--config <file>` | `.automatica11y.yml` if present | The shared YAML file. An explicit file that doesn't exist is an error. Paths use the working directory. | none |

## Browser

| Option | Default | What it does | Config key |
|---|---|---|---|
| `--allow-old-browser` | off | Explicitly use an outdated Chrome or Chromium. The report header and `results.json` record a warning. Launch and engine self-tests must still succeed. | none |

## Failure gates

Gates decide the exit code. They never remove findings from the report. See [Choose what fails the build](/guide/ci-gates) for what each gate catches and [Exit codes](/reference/cli/exit-codes) for what each produces.

| Option | Default | What it does | Config key |
|---|---|---|---|
| `--fail-on-axe <impact>` | off; `serious` in `ci` | Exit 1 if axe-core reports a violation at or above `minor`, `moderate`, `serious`, or `critical`. `none` disables the gate. | `fail.axe` |
| `--fail-on-ibm <1\|2\|3\|none>` | off; `1` in `ci` | Exit 1 if IBM reports a violation at or below that Toolkit level. `none` disables the gate. | `fail.ibm` |
| `--fail-mode any\|all` | `any` | `any` trips when either engine's gate trips. `all` trips only when both do, on the same target. | `fail.mode` |
| `--fail-on-incomplete true\|false` | off; on in `ci` | Exit 5 for execution or coverage gaps when at least one target ran. Independent of how the engine thresholds combine. | `fail.incomplete` |
| `--fail-on-review true\|false` | off | Exit 1 for engine findings that need review, and for simulated screen reader review flags. | `fail.review` |
| `--fail-on-checks true\|false` | off | Exit 1 for explicit interaction, computed, or condition check failures. | `fail.checks` |

## Managed server

Only `ci` accepts these. They start a trusted local application, wait for it, audit it, and stop it. See [Use the GitHub Action](/guide/github-action#local-server) for an example.

| Option | Default | What it does | Config key |
|---|---|---|---|
| `--server-command <cmd>` | none | The trusted shell command that starts the server. It needs a loopback readiness URL. | `server.command` |
| `--server-url <url>` | none | An HTTP(S) loopback URL that must not already respond. | `server.url` |
| `--server-timeout <seconds>` | `60` | A positive integer readiness timeout. | `server.timeoutSeconds` |
| `--server-working-directory <dir>` | working directory | The directory the server command runs in. | `server.cwd` |
