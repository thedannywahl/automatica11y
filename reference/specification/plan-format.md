---
url: /reference/specification/plan-format.md
---

# plan.json schema

The plan that every run writes to `plan.json` has a published [JSON Schema](https://json-schema.org/). Use it to validate a plan you edit or generate, or to get completion and hover text for a plan in your editor. For what each field means, see [plan.json](/reference/targets/plan-json).

[Download plan.schema.json](./plan.schema.json){download}

## Versions

The schema is published once for each documentation version, so you can pin the one that matches the tool you run.

| Address | Describes |
|---|---|
| `https://automatica11y.dev/schemas/plan.schema.json` | The latest release. |
| `https://automatica11y.dev/schemas/<series>/plan.schema.json` | A release series such as `0.13`. |
| `https://automatica11y.dev/schemas/next/plan.schema.json` | The preview of the next series, while one exists. |

An archived series keeps the schema it shipped with. Two numbers describe a plan, and they move independently:

* The `schema` field inside a plan is the plan format version. It's `1` today. The tool rejects a plan whose `schema` it doesn't know.
* The release series is the version of automatica11y that wrote the plan, which `tools.automatica11y` records.

The schema uses JSON Schema draft-07. A plan can carry fields beyond the ones listed. The tool ignores them when it reads the plan back, and so does the schema.

## Validate a plan

Any draft-07 validator works. With [Ajv](https://ajv.js.org/):

```js
import Ajv from "ajv";
import { readFileSync } from "node:fs";

const schema = JSON.parse(readFileSync("plan.schema.json", "utf8"));
const plan = JSON.parse(readFileSync("a11y-report/plan.json", "utf8"));

const validate = new Ajv().compile(schema);
if (!validate(plan)) console.error(validate.errors);
```

To check a plan in your editor, point it at a copy of the schema. In VS Code, add a `json.schemas` entry to your settings:

```json
{
  "json.schemas": [
    { "fileMatch": ["**/plan.json"], "url": "https://automatica11y.dev/schemas/plan.schema.json" }
  ]
}
```

A schema describes shape, not truth. A plan that validates can still name a target that doesn't exist or tool versions that aren't installed. `automatica11y run --plan` checks those when it runs.

## Schema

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
