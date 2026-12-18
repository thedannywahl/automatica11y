---
url: /api/plan/interfaces/PlanTarget.md
---
# Interface: PlanTarget

One target in a plan.

## Properties

### companions?

```ts
companions?: object[];
```

The other packages of an npm list target (`npm:a,b`), which install beside the primary one.

#### name

```ts
name: string;
```

#### requested

```ts
requested: string | null = nullableString;
```

#### sourcePath?

```ts
sourcePath?: string | null;
```

#### sourceType?

```ts
sourceType?: "directory" | "tarball";
```

#### subpath

```ts
subpath: string | null = nullableString;
```

#### version

```ts
version: string | null = nullableString;
```

***

### evidenceLevel

```ts
evidenceLevel: "component" | "page" | null;
```

***

### id

```ts
id: string;
```

***

### input

```ts
input: string;
```

***

### kind

```ts
kind: string | null;
```

***

### label

```ts
label: string;
```

***

### mapping

```ts
mapping: 
  | {
[key: string]: object;
}
  | null;
```

***

### reason

```ts
reason: string | null = nullableString;
```

***

### resolved

```ts
resolved: 
  | {
[key: string]: string | null;
}
  | null;
```

***

### status

```ts
status: "ok" | "failed";
```
