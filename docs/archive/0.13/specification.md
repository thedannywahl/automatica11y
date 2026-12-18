---
aside: false
---

# JSON Schemas

Two files have a published [JSON Schema](https://json-schema.org/) for 0.13: the plan every run writes to `plan.json`, and the configuration file, `.automatica11y.yml`. Use them to get completion and errors in your editor, or to validate a file before a run. Both use draft-07. For what the fields mean, see [Options and exit codes](options.md), [the GitHub Action](github-action.md), and [Reading a report](reports.md).

| Schema | Download | Address |
|---|---|---|
| Plan | [plan.schema.json](./specification/plan.schema.json){download} | `https://automatica11y.dev/schemas/0.13/plan.schema.json` |
| Configuration | [config.schema.json](./specification/config.schema.json){download} | `https://automatica11y.dev/schemas/0.13/config.schema.json` |

The same files are published for every version. `https://automatica11y.dev/schemas/<series>/` serves a series, and `https://automatica11y.dev/schemas/` serves the latest release. An archived series keeps the schema it shipped with.

These schemas were published after 0.13 was released. The plan and configuration loaders in 0.13 accept the same files they describe.

## Use the configuration schema in your editor

Editors that use the YAML language server, including VS Code with the YAML extension, read a comment on the first line of the file:

```yaml
# yaml-language-server: $schema=https://automatica11y.dev/schemas/0.13/config.schema.json
version: 1
targets:
  - site=./dist
```

## Validate with Ajv

```js
import Ajv from "ajv";
import { readFileSync } from "node:fs";

const schema = JSON.parse(readFileSync("plan.schema.json", "utf8"));
const plan = JSON.parse(readFileSync("a11y-report/plan.json", "utf8"));

const validate = new Ajv().compile(schema);
if (!validate(plan)) console.error(validate.errors);
```

A schema describes shape, not truth. A plan that validates can still name a target that doesn't exist, and a configuration file that validates can still fail when the tool reads its targets and paths. The tool also rejects a duplicate key and a custom YAML tag in the configuration file.

## Plan schema

```json
{
  "type": "object",
  "properties": {
    "schema": {
      "const": 1,
      "description": "The plan format version. Always 1."
    },
    "createdAt": {
      "type": "string",
      "description": "When the plan was written, as an ISO 8601 timestamp."
    },
    "command": {
      "enum": [
        "audit",
        "compare"
      ],
      "type": "string",
      "description": "The command the plan runs. A ci run with one target is an audit, and with several it is a compare."
    },
    "options": {
      "type": "object",
      "properties": {
        "wcag": {
          "enum": [
            "2.0",
            "2.1",
            "2.2"
          ],
          "type": "string",
          "description": "The WCAG version to test against."
        },
        "level": {
          "enum": [
            "A",
            "AA",
            "AAA"
          ],
          "type": "string",
          "description": "The WCAG conformance level to test against."
        },
        "tiers": {
          "type": "array",
          "items": {
            "enum": [
              "rules",
              "interactions",
              "computed",
              "conditions",
              "vsr"
            ],
            "type": "string"
          },
          "description": "The check tiers that run."
        },
        "engines": {
          "type": "array",
          "items": {
            "enum": [
              "axe",
              "ibm"
            ],
            "type": "string"
          },
          "description": "The rule engines that run. Their findings stay separate."
        },
        "libA11y": {
          "type": "array",
          "items": {
            "enum": [
              "on",
              "off"
            ],
            "type": "string"
          },
          "description": "Whether a library's opt-in accessibility features are on, off, or both."
        },
        "archetypes": {
          "anyOf": [
            {
              "type": "array",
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
                ],
                "type": "string"
              }
            },
            {
              "type": "null"
            }
          ],
          "description": "The component archetypes to limit the run to, or null for all of them."
        },
        "mapping": {
          "anyOf": [
            {
              "type": "string"
            },
            {
              "type": "null"
            }
          ],
          "description": "The path of the mapping file, or null."
        },
        "localPackages": {
          "type": "object",
          "propertyNames": {
            "type": "string"
          },
          "additionalProperties": {
            "type": "string"
          },
          "description": "Package names mapped to local paths. Present when a run uses local packages."
        },
        "maxStories": {
          "type": "integer",
          "minimum": 1,
          "description": "The most Storybook stories a target runs."
        },
        "discovery": {
          "type": "object",
          "properties": {
            "crawl": {
              "type": "boolean",
              "description": "Whether to follow links from the start page."
            },
            "sitemaps": {
              "type": "array",
              "items": {
                "type": "string"
              },
              "description": "Sitemap URLs to read."
            },
            "maxPages": {
              "type": "integer",
              "minimum": 1,
              "description": "The most pages to test."
            },
            "maxDepth": {
              "type": "integer",
              "minimum": 0,
              "description": "The most links to follow from the start page."
            },
            "delay": {
              "type": "number",
              "minimum": 0,
              "description": "Seconds to wait between page requests."
            },
            "scope": {
              "enum": [
                "subtree",
                "origin"
              ],
              "type": "string",
              "description": "Whether discovery stays under the start page's path (subtree) or covers its whole origin."
            },
            "ignoreRobots": {
              "type": "boolean",
              "description": "Whether robots.txt is ignored."
            },
            "config": {
              "anyOf": [
                {
                  "type": "string"
                },
                {
                  "type": "null"
                }
              ],
              "description": "The path of the crawler config module, or null."
            }
          },
          "required": [
            "crawl",
            "sitemaps",
            "maxPages",
            "maxDepth",
            "delay",
            "scope",
            "ignoreRobots",
            "config"
          ],
          "description": "Site discovery settings. Present for site targets."
        },
        "generate": {
          "type": "boolean",
          "description": "Build fixtures from a package's parts when none is authored. A plan saved before this option existed generates.",
          "default": true
        },
        "screenshots": {
          "type": "boolean",
          "description": "Capture annotated screenshots for rule violations.",
          "default": false
        },
        "allowOldBrowser": {
          "type": "boolean",
          "description": "Allow a browser older than the supported minimum.",
          "default": false
        },
        "out": {
          "type": "string",
          "description": "The output folder."
        },
        "fail": {
          "anyOf": [
            {
              "type": "object",
              "properties": {
                "mode": {
                  "enum": [
                    "any",
                    "all"
                  ],
                  "type": "string"
                },
                "axe": {
                  "anyOf": [
                    {
                      "enum": [
                        "minor",
                        "moderate",
                        "serious",
                        "critical"
                      ],
                      "type": "string"
                    },
                    {
                      "type": "null"
                    }
                  ]
                },
                "ibm": {
                  "anyOf": [
                    {
                      "enum": [
                        1,
                        2,
                        3
                      ],
                      "type": "number"
                    },
                    {
                      "type": "null"
                    }
                  ]
                }
              },
              "required": [
                "mode",
                "axe",
                "ibm"
              ]
            },
            {
              "type": "null"
            }
          ],
          "description": "The thresholds that fail the run, or null when none is set."
        },
        "policy": {
          "type": "object",
          "properties": {
            "incomplete": {
              "type": "boolean"
            },
            "review": {
              "type": "boolean"
            },
            "checks": {
              "type": "boolean"
            }
          },
          "required": [
            "incomplete",
            "review",
            "checks"
          ],
          "description": "Whether incomplete results, review items, and failed checks fail the run.",
          "default": {
            "incomplete": false,
            "review": false,
            "checks": false
          }
        }
      },
      "required": [
        "wcag",
        "level",
        "tiers",
        "engines",
        "libA11y",
        "archetypes",
        "mapping",
        "maxStories",
        "out",
        "fail"
      ]
    },
    "tools": {
      "type": "object",
      "propertyNames": {
        "type": "string"
      },
      "additionalProperties": {
        "anyOf": [
          {
            "type": "string"
          },
          {
            "type": "null"
          }
        ]
      },
      "description": "The versions the run used. A value is null when it was not resolved."
    },
    "targets": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string"
          },
          "input": {
            "type": "string"
          },
          "label": {
            "type": "string"
          },
          "status": {
            "enum": [
              "ok",
              "failed"
            ],
            "type": "string"
          },
          "reason": {
            "anyOf": [
              {
                "type": "string"
              },
              {
                "type": "null"
              }
            ]
          },
          "kind": {
            "anyOf": [
              {
                "enum": [
                  "npm",
                  "npm-react",
                  "npm-vue",
                  "npm-angular",
                  "npm-svelte",
                  "npm-html",
                  "npm-wc",
                  "npm-unsupported",
                  "npm-non-ui",
                  "storybook",
                  "url",
                  "html-file",
                  "static-dir",
                  "site"
                ],
                "type": "string"
              },
              {
                "type": "null"
              }
            ]
          },
          "evidenceLevel": {
            "anyOf": [
              {
                "enum": [
                  "component",
                  "page"
                ],
                "type": "string"
              },
              {
                "type": "null"
              }
            ]
          },
          "resolved": {
            "anyOf": [
              {
                "type": "object",
                "propertyNames": {
                  "type": "string"
                },
                "additionalProperties": {
                  "anyOf": [
                    {
                      "type": "string"
                    },
                    {
                      "type": "null"
                    }
                  ]
                }
              },
              {
                "type": "null"
              }
            ]
          },
          "companions": {
            "type": "array",
            "items": {
              "type": "object",
              "properties": {
                "name": {
                  "type": "string"
                },
                "requested": {
                  "anyOf": [
                    {
                      "type": "string"
                    },
                    {
                      "type": "null"
                    }
                  ]
                },
                "version": {
                  "anyOf": [
                    {
                      "type": "string"
                    },
                    {
                      "type": "null"
                    }
                  ]
                },
                "subpath": {
                  "anyOf": [
                    {
                      "type": "string"
                    },
                    {
                      "type": "null"
                    }
                  ]
                },
                "sourceType": {
                  "enum": [
                    "directory",
                    "tarball"
                  ],
                  "type": "string"
                },
                "sourcePath": {
                  "anyOf": [
                    {
                      "type": "string"
                    },
                    {
                      "type": "null"
                    }
                  ]
                }
              },
              "required": [
                "name",
                "requested",
                "version",
                "subpath"
              ]
            }
          },
          "mapping": {
            "anyOf": [
              {
                "type": "object",
                "propertyNames": {
                  "type": "string"
                },
                "additionalProperties": {
                  "type": "object",
                  "properties": {
                    "flavor": {
                      "enum": [
                        "react",
                        "vue",
                        "angular",
                        "svelte",
                        "html",
                        "wc"
                      ],
                      "type": "string"
                    },
                    "export": {
                      "type": "string"
                    },
                    "tag": {
                      "type": "string"
                    },
                    "fixture": {
                      "anyOf": [
                        {
                          "type": "string"
                        },
                        {
                          "type": "null"
                        }
                      ]
                    },
                    "libA11y": {
                      "type": "boolean"
                    },
                    "install": {
                      "type": "array",
                      "items": {
                        "type": "string"
                      }
                    },
                    "status": {
                      "enum": [
                        "template",
                        "authored",
                        "generated",
                        "needs-fixture",
                        "no-match"
                      ],
                      "type": "string"
                    },
                    "recipe": {
                      "type": "string"
                    },
                    "summary": {
                      "type": "string"
                    },
                    "used": {
                      "type": "array",
                      "items": {
                        "type": "string"
                      }
                    },
                    "generatedFile": {
                      "type": "string"
                    },
                    "candidates": {
                      "type": "array",
                      "items": {
                        "type": "string"
                      }
                    },
                    "parts": {
                      "type": "array",
                      "items": {
                        "type": "string"
                      }
                    },
                    "reason": {
                      "type": "string"
                    }
                  },
                  "required": []
                }
              },
              {
                "type": "null"
              }
            ]
          }
        },
        "required": [
          "id",
          "input",
          "label",
          "status",
          "reason",
          "kind",
          "evidenceLevel",
          "resolved",
          "mapping"
        ]
      },
      "description": "One entry per target."
    }
  },
  "required": [
    "schema",
    "createdAt",
    "command",
    "options",
    "tools",
    "targets"
  ],
  "title": "automatica11y plan",
  "description": "What `automatica11y --plan` writes to plan.json and `automatica11y run --plan` reads back.",
  "$schema": "http://json-schema.org/draft-07/schema#"
}
```

## Configuration schema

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
