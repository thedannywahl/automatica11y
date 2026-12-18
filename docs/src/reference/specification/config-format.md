---
aside: false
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

<<< ./config.schema.json{json}
