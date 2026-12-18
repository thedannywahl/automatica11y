---
url: /api/results/interfaces/TargetResult.md
---
# Interface: TargetResult

One target's results.

## Properties

### archetypes

```ts
archetypes: object;
```

#### Index Signature

```ts
[key: string]: object
```

***

### id

```ts
id: string;
```

***

### npm?

```ts
npm?: object;
```

#### angular?

```ts
angular?: string | null;
```

#### assets?

```ts
assets?: object;
```

For plain HTML, the stylesheets and scripts the page loaded, as `package/sub-path`.

##### assets.scripts

```ts
scripts: string[];
```

##### assets.styles

```ts
styles: string[];
```

#### companions?

```ts
companions?: object[];
```

The other packages of a list target (`npm:a,b`), installed beside the primary one.

#### flavor

```ts
flavor: string;
```

#### framework

```ts
framework: string | null = nullableString;
```

#### name

```ts
name: string;
```

#### react

```ts
react: string | null = nullableString;
```

#### reactDom

```ts
reactDom: string | null = nullableString;
```

#### subpath?

```ts
subpath?: string | null;
```

The sub-path of the package that was tested, such as `button/v2`, or null for the package itself.

#### svelte?

```ts
svelte?: string | null;
```

#### tags

```ts
tags: string[];
```

#### version

```ts
version: string | null = nullableString;
```

#### vue?

```ts
vue?: string | null;
```

***

### page?

```ts
page?: object;
```

#### finalUrl

```ts
finalUrl: string;
```

#### key

```ts
key: string;
```

#### siteId

```ts
siteId: string;
```

#### url

```ts
url: string;
```

***

### reason

```ts
reason: string | null = nullableString;
```

***

### status

```ts
status: "failed" | "ran" | "unsupported" | "not-applicable";
```

***

### storybook?

```ts
storybook?: object;
```

#### archetypeMatches

```ts
archetypeMatches: object;
```

Every archetype each story's title, name, and tags suggest, for all stories in the index.

##### Index Signature

```ts
[key: string]: string[]
```

#### audited

```ts
audited: number;
```

#### failedStories

```ts
failedStories: object[];
```

Stories that didn't render. They count as failures, never as passes.

#### filtered?

```ts
filtered?: boolean;
```

True when --archetypes limited which stories were audited.

#### index

```ts
index: string;
```

#### matched

```ts
matched: number;
```

Stories left after the archetype filter.

#### maxStories

```ts
maxStories: number;
```

#### total

```ts
total: number;
```

Stories in the index, before any filtering.

#### truncated

```ts
truncated: boolean;
```

True when the story cap cut the list short.

***

### summary

```ts
summary: object;
```

#### computed?

```ts
computed?: object;
```

##### computed.error

```ts
error: number;
```

##### computed.fail

```ts
fail: number;
```

##### computed.notApplicable

```ts
notApplicable: number;
```

##### computed.pass

```ts
pass: number;
```

##### computed.undetermined

```ts
undetermined: number;
```

#### conditions?

```ts
conditions?: object;
```

##### conditions.error

```ts
error: number;
```

##### conditions.fail

```ts
fail: number;
```

##### conditions.notApplicable

```ts
notApplicable: number;
```

##### conditions.pass

```ts
pass: number;
```

##### conditions.undetermined

```ts
undetermined: number;
```

#### engines

```ts
engines: object;
```

##### Index Signature

```ts
[key: string]: object
```

#### gaps

```ts
gaps: string[];
```

#### interactions?

```ts
interactions?: object;
```

##### interactions.error

```ts
error: number;
```

##### interactions.fail

```ts
fail: number;
```

##### interactions.notApplicable

```ts
notApplicable: number;
```

##### interactions.pass

```ts
pass: number;
```

#### notTestable

```ts
notTestable: string[];
```

#### vsr?

```ts
vsr?: object;
```

##### vsr.flagged

```ts
flagged: number;
```

##### vsr.walks

```ts
walks: number;
```

***

### warnings

```ts
warnings: string[];
```
