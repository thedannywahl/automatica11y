---
url: /api/results/interfaces/Results.md
---
# Interface: Results

The whole `results.json`.

## Properties

### discovery?

```ts
discovery?: object;
```

#### events

```ts
events: object[];
```

#### gaps

```ts
gaps: string[];
```

#### queue

```ts
queue: object;
```

##### queue.handledRequestCount

```ts
handledRequestCount: number;
```

##### queue.pendingRequestCount

```ts
pendingRequestCount: number;
```

##### queue.totalRequestCount

```ts
totalRequestCount: number;
```

#### root

```ts
root: string;
```

#### scope

```ts
scope: string;
```

#### statistics

```ts
statistics: object;
```

##### Index Signature

```ts
[key: string]: number | (number | null)[] | null
```

***

### failCheck

```ts
failCheck: 
  | {
  axe:   | {
     hits: number;
     threshold: string | number;
     tripped: boolean;
   }
     | null;
  ibm:   | {
     hits: number;
     threshold: string | number;
     tripped: boolean;
   }
     | null;
  mode: string;
  targets: {
   [key: string]: object;
  };
  tripped: boolean;
}
  | null;
```

#### Union Members

##### Type Literal

```ts
{
  axe:   | {
     hits: number;
     threshold: string | number;
     tripped: boolean;
   }
     | null;
  ibm:   | {
     hits: number;
     threshold: string | number;
     tripped: boolean;
   }
     | null;
  mode: string;
  targets: {
   [key: string]: object;
  };
  tripped: boolean;
}
```

##### axe

```ts
axe: 
  | {
  hits: number;
  threshold: string | number;
  tripped: boolean;
}
  | null;
```

##### ibm

```ts
ibm: 
  | {
  hits: number;
  threshold: string | number;
  tripped: boolean;
}
  | null;
```

##### mode

```ts
mode: string;
```

##### targets

```ts
targets: object;
```

Per target, because the combined mode decides one target at a time.

###### Index Signature

```ts
[key: string]: object
```

##### tripped

```ts
tripped: boolean;
```

***

`null`

***

### outcome?

```ts
outcome?: object;
```

#### checks

```ts
checks: string[];
```

#### coverage

```ts
coverage: string[];
```

#### review

```ts
review: string[];
```

#### status

```ts
status: "incomplete" | "failed" | "passed";
```

***

### planRef

```ts
planRef: string;
```

***

### runAt

```ts
runAt: string;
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

#### archetypes

```ts
archetypes: object;
```

##### Index Signature

```ts
[key: string]: object
```

#### id

```ts
id: string;
```

#### npm?

```ts
npm?: object;
```

##### npm.angular?

```ts
angular?: string | null;
```

##### npm.assets?

```ts
assets?: object;
```

For plain HTML, the stylesheets and scripts the page loaded, as `package/sub-path`.

##### npm.assets.scripts

```ts
scripts: string[];
```

##### npm.assets.styles

```ts
styles: string[];
```

##### npm.companions?

```ts
companions?: object[];
```

The other packages of a list target (`npm:a,b`), installed beside the primary one.

##### npm.flavor

```ts
flavor: string;
```

##### npm.framework

```ts
framework: string | null = nullableString;
```

##### npm.name

```ts
name: string;
```

##### npm.react

```ts
react: string | null = nullableString;
```

##### npm.reactDom

```ts
reactDom: string | null = nullableString;
```

##### npm.subpath?

```ts
subpath?: string | null;
```

The sub-path of the package that was tested, such as `button/v2`, or null for the package itself.

##### npm.svelte?

```ts
svelte?: string | null;
```

##### npm.tags

```ts
tags: string[];
```

##### npm.version

```ts
version: string | null = nullableString;
```

##### npm.vue?

```ts
vue?: string | null;
```

#### page?

```ts
page?: object;
```

##### page.finalUrl

```ts
finalUrl: string;
```

##### page.key

```ts
key: string;
```

##### page.siteId

```ts
siteId: string;
```

##### page.url

```ts
url: string;
```

#### reason

```ts
reason: string | null = nullableString;
```

#### status

```ts
status: "failed" | "ran" | "unsupported" | "not-applicable";
```

#### storybook?

```ts
storybook?: object;
```

##### storybook.archetypeMatches

```ts
archetypeMatches: object;
```

Every archetype each story's title, name, and tags suggest, for all stories in the index.

###### Index Signature

```ts
[key: string]: string[]
```

##### storybook.audited

```ts
audited: number;
```

##### storybook.failedStories

```ts
failedStories: object[];
```

Stories that didn't render. They count as failures, never as passes.

##### storybook.filtered?

```ts
filtered?: boolean;
```

True when --archetypes limited which stories were audited.

##### storybook.index

```ts
index: string;
```

##### storybook.matched

```ts
matched: number;
```

Stories left after the archetype filter.

##### storybook.maxStories

```ts
maxStories: number;
```

##### storybook.total

```ts
total: number;
```

Stories in the index, before any filtering.

##### storybook.truncated

```ts
truncated: boolean;
```

True when the story cap cut the list short.

#### summary

```ts
summary: object;
```

##### summary.computed?

```ts
computed?: object;
```

##### summary.computed.error

```ts
error: number;
```

##### summary.computed.fail

```ts
fail: number;
```

##### summary.computed.notApplicable

```ts
notApplicable: number;
```

##### summary.computed.pass

```ts
pass: number;
```

##### summary.computed.undetermined

```ts
undetermined: number;
```

##### summary.conditions?

```ts
conditions?: object;
```

##### summary.conditions.error

```ts
error: number;
```

##### summary.conditions.fail

```ts
fail: number;
```

##### summary.conditions.notApplicable

```ts
notApplicable: number;
```

##### summary.conditions.pass

```ts
pass: number;
```

##### summary.conditions.undetermined

```ts
undetermined: number;
```

##### summary.engines

```ts
engines: object;
```

###### Index Signature

```ts
[key: string]: object
```

##### summary.gaps

```ts
gaps: string[];
```

##### summary.interactions?

```ts
interactions?: object;
```

##### summary.interactions.error

```ts
error: number;
```

##### summary.interactions.fail

```ts
fail: number;
```

##### summary.interactions.notApplicable

```ts
notApplicable: number;
```

##### summary.interactions.pass

```ts
pass: number;
```

##### summary.notTestable

```ts
notTestable: string[];
```

##### summary.vsr?

```ts
vsr?: object;
```

##### summary.vsr.flagged

```ts
flagged: number;
```

##### summary.vsr.walks

```ts
walks: number;
```

#### warnings

```ts
warnings: string[];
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

***

### warnings

```ts
warnings: string[];
```
