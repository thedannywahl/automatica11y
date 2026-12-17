# Configuration file

Check in `.automatica11y.yml` in the effective working directory, or select another file with `config`. The CLI, `ci`, and the GitHub Action accept the same file.

The CLI reads the same file:

```bash
automatica11y ci --config .automatica11y.yml
```

This example shows every audit and delivery setting; omit fields to use defaults. `options.archetypes` is optional and omitted here so all archetypes are considered.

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

Add `options.archetypes: [button, dialog]` to limit component coverage or `options.mapping: ./mapping.json` for authored mappings. Add a `server` object, described in [Use the GitHub Action](/guide/github-action#local-server), when testing a local application instead of built files.

Precedence is built-in defaults, YAML, then explicit Action inputs or CLI flags. Objects merge by known fields; arrays and the target list replace entirely. Blank Action inputs do not override YAML. Unknown fields, duplicate keys, custom tags, invalid types, and explicit missing config files fail validation. Quote WCAG versions because they must be strings.

All relative paths use `working-directory`, not the directory containing the config file. This includes target paths, config selection, mapping files and their authored fixtures, report output, and server directories. Standalone CLI commands use the current directory. `audit` and `compare` also accept YAML, but managed-server settings require `ci`.
