---
aside: false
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

- The `schema` field inside a plan is the plan format version. It's `1` today. The tool rejects a plan whose `schema` it doesn't know.
- The release series is the version of automatica11y that wrote the plan, which `tools.automatica11y` records.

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

<<< ./plan.schema.json{json}
