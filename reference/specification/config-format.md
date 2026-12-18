---
url: /reference/specification/config-format.md
---

# Configuration schema

The configuration file, `.automatica11y.yml`, has a published [JSON Schema](https://json-schema.org/). Use it to get completion, hover text, and errors for the file in your editor, or to validate it in a pipeline before a run. For what each field means, see the [configuration file](/reference/configuration/).

[Download config.schema.json](./config.schema.json){download}

## Versions

The schema is published once for each documentation version, so you can pin the one that matches the tool you run.

| Address | Describes |
|---|---|
| `https://automatica11y.dev/schemas/config.schema.json` | The latest release. |
| `https://automatica11y.dev/schemas/<series>/config.schema.json` | A release series such as `0.13`. |
| `https://automatica11y.dev/schemas/next/config.schema.json` | The preview of the next series, while one exists. |

An archived series keeps the schema it shipped with. The `version` field in the file is the configuration format version, which is `1` today. It moves independently of the release series.

The schema uses JSON Schema draft-07.

## Use it in your editor

Editors that use the YAML language server, including VS Code with the YAML extension, read a comment on the first line of the file:

```yaml
# yaml-language-server: $schema=https://automatica11y.dev/schemas/config.schema.json
version: 1
targets:
  - site=./dist
```

To apply it to every matching file instead, add a `yaml.schemas` entry to your VS Code settings:

```json
{
  "yaml.schemas": {
    "https://automatica11y.dev/schemas/config.schema.json": ".automatica11y.yml"
  }
}
```

## Validate a file

Parse the YAML, then check it with any draft-07 validator. With [Ajv](https://ajv.js.org/) and the [yaml](https://eemeli.org/yaml/) package:

```js
import Ajv from "ajv";
import { readFileSync } from "node:fs";
import { parse } from "yaml";

const schema = JSON.parse(readFileSync("config.schema.json", "utf8"));
const config = parse(readFileSync(".automatica11y.yml", "utf8"));

const validate = new Ajv().compile(schema);
if (!validate(config)) console.error(validate.errors);
```

## What the schema doesn't check

The schema checks shape. The tool also rejects a duplicate key, a custom YAML tag, and a `server` block used with `audit` or `compare`. It reads target strings and paths when it runs. A file that validates can still fail there.

## Schema

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "automatica11y configuration",
  "description": "The settings file automatica11y reads from .automatica11y.yml, or from the path given to --config.",
  "type": "object",
  "additionalProperties": false,
  "required": [
    "version"
  ],
  "properties": {
    "version": {
      "const": 1,
      "description": "The configuration format version. Always 1."
    },
    "targets": {
      "type": "array",
      "minItems": 1,
      "items": {
        "type": "string",
        "pattern": "\\S",
        "description": "A target, such as ./dist, a URL, a Storybook, or npm:name."
      },
      "description": "One or more targets. One audits. Two or more compare."
    },
    "options": {
      "type": "object",
      "additionalProperties": false,
      "description": "Audit settings. Each key sets the command line option of the same meaning.",
      "properties": {
        "wcag": {
          "enum": [
            "2.0",
            "2.1",
            "2.2"
          ],
          "description": "The WCAG version. Quote it so YAML keeps it a string."
        },
        "level": {
          "enum": [
            "A",
            "AA",
            "AAA"
          ],
          "description": "The WCAG conformance level."
        },
        "tiers": {
          "type": "array",
          "minItems": 1,
          "items": {
            "enum": [
              "rules",
              "interactions",
              "computed",
              "conditions",
              "vsr"
            ]
          },
          "description": "The check tiers that run."
        },
        "engines": {
          "type": "array",
          "minItems": 1,
          "items": {
            "enum": [
              "axe",
              "ibm"
            ]
          },
          "description": "The rule engines that run. Their findings stay separate."
        },
        "archetypes": {
          "type": "array",
          "minItems": 1,
          "items": {
            "enum": [
              "button",
              "link",
              "dialog",
              "menu",
              "tabs",
              "combobox",
              "form-field",
              "accordion",
              "tooltip",
              "live-region",
              "chart"
            ]
          },
          "description": "The component archetypes to limit npm and Storybook targets to."
        },
        "libA11y": {
          "type": "array",
          "minItems": 1,
          "items": {
            "enum": [
              "on",
              "off"
            ]
          },
          "description": "Whether a library's opt-in accessibility features are on, off, or both."
        },
        "mapping": {
          "type": "string",
          "pattern": "\\S",
          "description": "The path of a mapping file for npm targets."
        },
        "maxStories": {
          "type": "integer",
          "minimum": 1,
          "description": "The most Storybook stories a target runs."
        },
        "out": {
          "type": "string",
          "pattern": "\\S",
          "description": "The report folder."
        },
        "generate": {
          "type": "boolean",
          "description": "Build fixtures from a package's parts when none is authored."
        },
        "screenshots": {
          "type": "boolean",
          "description": "Save annotated screenshots for rule violations."
        },
        "crawl": {
          "type": "boolean",
          "description": "Follow links from the start page of a site target."
        },
        "sitemaps": {
          "type": "array",
          "minItems": 1,
          "items": {
            "type": "string"
          },
          "description": "Sitemap URLs to read for a site target."
        },
        "maxPages": {
          "type": "integer",
          "minimum": 1,
          "description": "The most pages a site target tests."
        },
        "maxDepth": {
          "type": "integer",
          "minimum": 0,
          "description": "The most links to follow from the start page."
        },
        "crawlDelay": {
          "type": "number",
          "minimum": 0,
          "description": "Seconds to wait between page requests."
        },
        "discoveryScope": {
          "enum": [
            "subtree",
            "origin"
          ],
          "description": "Whether discovery stays under the start page's path or covers its whole origin."
        },
        "ignoreRobots": {
          "type": "boolean",
          "description": "Ignore robots.txt while discovering a site."
        },
        "crawlerConfig": {
          "type": "string",
          "pattern": "\\S",
          "description": "The path of a crawler config module, such as one that signs in."
        }
      }
    },
    "fail": {
      "type": "object",
      "additionalProperties": false,
      "description": "The gates that fail the run.",
      "properties": {
        "axe": {
          "enum": [
            "minor",
            "moderate",
            "serious",
            "critical",
            null
          ],
          "description": "Fail when axe-core reports a violation at or above this impact. null turns the gate off."
        },
        "ibm": {
          "enum": [
            1,
            2,
            3,
            null
          ],
          "description": "Fail when IBM Equal Access reports a violation at or below this Toolkit level. null turns the gate off."
        },
        "mode": {
          "enum": [
            "any",
            "all"
          ],
          "description": "any fails when either engine's gate trips. all fails only when both trip on the same target."
        },
        "incomplete": {
          "type": "boolean",
          "description": "Fail for execution or coverage gaps."
        },
        "review": {
          "type": "boolean",
          "description": "Fail for engine findings that need review, and for simulated screen reader review flags."
        },
        "checks": {
          "type": "boolean",
          "description": "Fail for explicit interaction, computed, or condition check failures."
        }
      }
    },
    "localPackages": {
      "type": "object",
      "propertyNames": {
        "pattern": "^(@[a-z0-9][a-z0-9._~-]*/)?[a-z0-9][a-z0-9._~-]*$"
      },
      "additionalProperties": {
        "type": "string",
        "pattern": "\\S",
        "description": "A local package directory or .tgz."
      },
      "description": "Package names mapped to local paths, the same as repeating --local-package."
    },
    "server": {
      "type": "object",
      "additionalProperties": false,
      "required": [
        "command",
        "url"
      ],
      "description": "A server the run starts for a local application. Only ci and the GitHub Action accept it.",
      "properties": {
        "command": {
          "type": "string",
          "pattern": "\\S",
          "description": "The command that starts the server. It runs in a shell, so only use one you trust."
        },
        "url": {
          "type": "string",
          "pattern": "^https?://(localhost|127\\.0\\.0\\.1|\\[::1\\])(:[0-9]+)?([/?#]|$)",
          "description": "The readiness URL. It must be HTTP(S) on localhost, 127.0.0.1, or [::1], with no credentials."
        },
        "timeoutSeconds": {
          "type": "integer",
          "minimum": 1,
          "description": "How long to wait for the server to answer."
        },
        "cwd": {
          "type": "string",
          "pattern": "\\S",
          "description": "The folder to run the command in."
        }
      }
    },
    "artifacts": {
      "type": "object",
      "additionalProperties": false,
      "description": "Report upload, for the GitHub Action.",
      "properties": {
        "enabled": {
          "type": "boolean",
          "description": "Upload the report folder as a workflow artifact."
        },
        "name": {
          "type": "string",
          "pattern": "\\S",
          "description": "The artifact name."
        },
        "retentionDays": {
          "type": "integer",
          "minimum": 1,
          "maximum": 90,
          "description": "How many days GitHub keeps the artifact."
        }
      }
    },
    "summary": {
      "type": "boolean",
      "description": "Whether the GitHub Action writes a job summary."
    }
  }
}
```
