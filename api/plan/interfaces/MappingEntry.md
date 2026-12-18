---
url: /api/plan/interfaces/MappingEntry.md
---
# Interface: MappingEntry

One archetype's mapping for an npm target.

## Properties

### candidates?

```ts
candidates?: string[];
```

***

### export?

```ts
export?: string;
```

Export name (React or Vue) the fixture or template uses.

***

### fixture?

```ts
fixture?: string | null;
```

Path to an authored fixture, relative to where the command runs.

***

### flavor?

```ts
flavor?: string;
```

***

### generatedFile?

```ts
generatedFile?: string;
```

***

### install?

```ts
install?: string[];
```

Other packages to install beside the target, such as the token stylesheet or theme the library asks for. A fixture can then import them.

***

### libA11y?

```ts
libA11y?: boolean;
```

The library ships opt-in accessibility features. The fixture gets `libA11y` (true or false) and `--lib-a11y` runs it both ways.

***

### parts?

```ts
parts?: string[];
```

***

### reason?

```ts
reason?: string;
```

***

### recipe?

```ts
recipe?: string;
```

For a generated fixture: which recipe worked, what it was, which parts it used, and where its source was written.

***

### status?

```ts
status?: string;
```

***

### summary?

```ts
summary?: string;
```

***

### tag?

```ts
tag?: string;
```

Custom element tag (web components) the fixture or template uses.

***

### used?

```ts
used?: string[];
```
