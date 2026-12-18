---
url: /api/plan/interfaces/Plan.md
---
# Interface: Plan

A saved plan.

## Properties

### command

```ts
command: "audit" | "compare";
```

***

### createdAt

```ts
createdAt: string;
```

***

### options

```ts
options: object;
```

#### allowOldBrowser

```ts
allowOldBrowser: boolean;
```

#### archetypes

```ts
archetypes: string[] | null;
```

#### discovery?

```ts
discovery?: object;
```

##### discovery.config

```ts
config: string | null;
```

##### discovery.crawl

```ts
crawl: boolean;
```

##### discovery.delay

```ts
delay: number;
```

##### discovery.ignoreRobots

```ts
ignoreRobots: boolean;
```

##### discovery.maxDepth

```ts
maxDepth: number;
```

##### discovery.maxPages

```ts
maxPages: number;
```

##### discovery.scope

```ts
scope: "subtree" | "origin";
```

##### discovery.sitemaps

```ts
sitemaps: string[];
```

#### engines

```ts
engines: string[];
```

#### fail

```ts
fail: 
  | {
  axe: string | null;
  ibm: number | null;
  mode: string;
}
  | null;
```

#### generate

```ts
generate: boolean;
```

Build fixtures from a package's parts when none is authored. A plan saved before this existed generates.

#### level

```ts
level: string;
```

#### libA11y

```ts
libA11y: string[];
```

#### localPackages?

```ts
localPackages?: object;
```

##### Index Signature

```ts
[key: string]: string
```

#### mapping

```ts
mapping: string | null;
```

#### maxStories

```ts
maxStories: number;
```

#### out

```ts
out: string;
```

#### policy

```ts
policy: object;
```

##### policy.checks

```ts
checks: boolean;
```

##### policy.incomplete

```ts
incomplete: boolean;
```

##### policy.review

```ts
review: boolean;
```

#### screenshots

```ts
screenshots: boolean;
```

Capture annotated screenshots for rule violations.

#### tiers

```ts
tiers: string[];
```

#### wcag

```ts
wcag: string;
```

***

### schema

```ts
schema: 1;
```

***

### targets

```ts
targets: object[];
```

#### companions?

```ts
companions?: object[];
```

The other packages of an npm list target (`npm:a,b`), which install beside the primary one.

#### evidenceLevel

```ts
evidenceLevel: "component" | "page" | null;
```

#### id

```ts
id: string;
```

#### input

```ts
input: string;
```

#### kind

```ts
kind: string | null;
```

#### label

```ts
label: string;
```

#### mapping

```ts
mapping: 
  | {
[key: string]: object;
}
  | null;
```

#### reason

```ts
reason: string | null = nullableString;
```

#### resolved

```ts
resolved: 
  | {
[key: string]: string | null;
}
  | null;
```

#### status

```ts
status: "ok" | "failed";
```

***

### tools

```ts
tools: object;
```

#### Index Signature

```ts
[key: string]: string | null
```
