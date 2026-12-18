---
url: /api/results/interfaces/FailCheck.md
---
# Interface: FailCheck

The result of the `--fail-on` gate.

## Properties

### axe

```ts
axe: 
  | {
  hits: number;
  threshold: string | number;
  tripped: boolean;
}
  | null;
```

***

### ibm

```ts
ibm: 
  | {
  hits: number;
  threshold: string | number;
  tripped: boolean;
}
  | null;
```

***

### mode

```ts
mode: string;
```

***

### targets

```ts
targets: object;
```

Per target, because the combined mode decides one target at a time.

#### Index Signature

```ts
[key: string]: object
```

***

### tripped

```ts
tripped: boolean;
```
