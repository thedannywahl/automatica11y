# AI

Automatica11y provides an evergreen bootstrap skill you can add to your agent of choice. Automatica11y cli bundles the latest version of the runner skill and its references, so every invocation is always compatible.

<<< ../../../../skills/automatica11y/SKILL.md{skill}

Once the skill is installed in your agent you can prompt it with the same commands and flags that are available to the cli.

## Audit a web page

You can audit web pages, static html files, Storybooks, and npm packages. To audit a live web page, simply provide the URL.

```prompt
/automatica11y audit "https://iywahl.com/"
```

## Compare two packages

Automatica11y can compare two packages, even across different frameworks. It also supports versioning, sub-component exports, and aliases. Here's an example of comparing two different versions of a button from the same package:

```prompt
/automatica11y compare next-gen=npm:@instructure/ui-button/Button/v2 canvas=npm:@instructure/ui-buttons/Button/v1
```

The runner skill and references guide the Agent on how to write custom fixtures, how to interpret results, and how to turn the machine results (`results.json`) into a human-readable templated report.

## How the agent learns the tool

The tool prints its own guidance, so an agent with a supported package runner can learn to use it. If the tool is installed globally, the agent can run `automatica11y guide skill` instead of `npx automatica11y@latest guide skill`:

```bash
npx automatica11y@latest guide            # where to start (the AGENTS.md file)
npx automatica11y@latest guide skill      # the core steps: check, build the command, run it
npx automatica11y@latest guide setup      # what to do for each doctor state (browser, Node)
npx automatica11y@latest guide targets    # local pages, Storybooks, npm packages, and grouping
npx automatica11y@latest guide site       # crawling a site, sitemaps, and authentication
npx automatica11y@latest guide fixtures   # how to write the fixtures an npm package needs
npx automatica11y@latest guide reporting  # how to write the report from the results
```

The core steps are small, and they tell the agent which other topic to read, only when the request needs it. That keeps the agent's context free for the work. For setup, the agent runs `doctor --json`, which names the environment's state, so the agent follows the tool's diagnosis instead of interpreting prose.

If `npx` is rejected by a workspace's `devEngines.packageManager`, use the matching runner from the [agent steps](/reference/agent-steps/) instead, without changing directories. Node 22.15 or newer and npm are still needed for npm package targets. In a restrictive Deno workspace, resolving npm targets with `--plan` downloads and extracts packages into Deno's cache.

The guidance ships with the tool, so it always matches the version you run. Tell your agent to run `npx automatica11y@latest guide` and follow it, then ask for things like "How accessible is Radix Dialog?" or "Compare the accessibility of React Aria and Headless UI." The agent needs to run shell commands and read and write files. Nothing here is tied to one agent.

Shell networking can be restricted separately from web search or browser access. If npm can't reach the registry, the agent can request network permission for the exact guide command where the execution environment supports and permits it, then retry once if granted. If permission is denied or unavailable, or the retry fails, it reports the error and stops. Prompt wording and a skill's compatibility field describe requirements; they don't grant access.

## Skills and AGENTS.md

If your agent loads skills from a folder, copy [`skills/automatica11y`](https://github.com/thedannywahl/automatica11y/tree/main/skills/automatica11y) into it. That's one small file, `SKILL.md`. It advertises the tool to the agent, and sends it to `guide skill`. It names no version, so it doesn't go stale. The full steps are the [`automatica11y-runner`](https://github.com/thedannywahl/automatica11y/tree/main/skills/automatica11y-runner) skill, which ships in the package and is what `guide skill` prints. Copy it too if you want the steps available without the network. They're also on this site as [the agent steps](/reference/agent-steps/), with a page for each reference.

[`AGENTS.md`](https://github.com/thedannywahl/automatica11y/blob/main/AGENTS.md) is for agents that read it but don't load skills. It points to the same steps, and tells contributors how to run and change the code.

## Version safety

The steps name the version series they were written for, and the first thing they do is check it. If the installed tool is the wrong series, the agent stops and says so, instead of running steps that don't match. An installed copy can be older than the steps expect. In that case use the appropriate package runner.
