---
url: /guide/getting-started/ai.md
---
# AI

Automatica11y provides an evergreen bootstrap skill you can add to your agent of choice. Automatica11y cli bundles the latest version of the runner skill and its references, so every invocation is always compatible.

```skill
---
name: automatica11y
compatibility: Needs Node 22.15 or newer, a shell, a supported package runner or the installed automatica11y command, and network access to the npm registry.
description: Test and compare web accessibility. Use when someone asks how accessible a web page, Storybook, or npm component library is, asks for an accessibility or WCAG check or audit (including a whole site, using its sitemap or a crawl across its links, with a trusted authentication module for pages behind sign-in), or asks to compare the accessibility of two or more sites or component libraries (for example "how accessible is Radix Dialog?" or "compare React Aria and Headless UI").
---

# automatica11y

automatica11y tests and compares web accessibility. This skill only gets you started. The full steps ship with the tool, so they always match its version.

Don't narrate each step. In the final response after any guide attempt, show the exact guide command you ran in a fenced code block, then report results or the error. This also applies to recovery follow-ups and requests to stop after reading the guide; a command in an earlier message or tool call doesn't replace it. Don't claim to have run a command you couldn't execute.

1. Follow this decision list:

   Guide output is usable only if the command exits with code 0 and prints guide text containing at least 20 non-blank lines of Markdown text (blank lines and lines containing only code fence markers are not counted; count newline-delimited lines, not visual wrapping).

   At the start of each new accessibility request in this conversation, obtain usable guide output using the sequence below, read all of it, and follow it; continue to step 2. A message is a new request if it names a target not covered by the current request; otherwise it is a follow-up. For follow-ups, reuse the guide already read. For a comparison, reuse that guide for every target instead of fetching it again.

   **a. Phase order.** Run these phases in order. As soon as a guide command produces usable output, read and follow it and continue to step 2; skip the remaining phases.

   1. **A: Installed command.** If `automatica11y` is on the `PATH` and `automatica11y --version` prints a version, run `automatica11y guide skill`. Otherwise, or if its output is not usable, continue to phase B.
   2. **B: Package runner.** Run `npx --yes --prefer-online automatica11y@latest guide skill` once. If it fails because the workspace's `devEngines.packageManager` rejects npm, use that manager's command from the table below instead, once. Do not retry with another manager if it fails. If the selected command fails because it can't reach the npm registry, continue to phase C. For any other failure or unusable output, skip phase C and continue to phase D.
   3. **C: Permission-based retry.** If the shell tool returns a permission or sandbox prompt for network access, request network access for that exact command only. If permission is granted, retry that exact command once. If no such prompt is available, the request is refused, or the retry fails or produces unusable output, continue to phase D. Do not make further recovery attempts.
   4. **D: Node.js check.** If no command produced usable guide output, run `node --version` and report the outcome using the table below. Stop; don't continue with partial instructions.

   | Phase | Outcome | Result |
   | --- | --- | --- |
   | A, B, or C | Usable guide output. | Read and follow the guide; continue to step 2. |
   | D | Node.js is missing or below 22.15. | Tell the user Node.js 22.15 or newer is required, then stop. |
   | D | Node.js is 22.15 or newer, but no command produced usable guide output. | Report the guide error text or state that no usable guide output was produced, then stop. If the command exited 0 but printed too few qualifying lines, explicitly say the guide output was too short to use; a successful exit alone doesn't make it usable. |

   A DNS lookup failure such as `ENOTFOUND` counts as a registry connectivity failure for phase B, and it does not prove a sandbox restriction.

   **b. Package-manager commands.** If the workspace rejects npm, select the command below. For Yarn, run `yarn --version` first. In a Vite+ workspace, select Vite+ even when its underlying manager is pnpm, Yarn, npm, or Bun.

   | Rejected workspace requires | Run instead |
   | --- | --- |
   | Vite+ | `vp dlx --silent automatica11y@latest guide skill` |
   | pnpm | `pnpm dlx --silent automatica11y@latest guide skill` |
   | Yarn 2 or newer | `yarn dlx --quiet automatica11y@latest guide skill` |
   | Yarn 1 | Follow the Yarn 1 procedure below. |
   | Bun | `bunx --silent automatica11y@latest guide skill` |
   | Deno | `deno run --no-lock --node-modules-dir=none --reload=npm:automatica11y -A npm:automatica11y@latest guide skill` |

   If the named manager is not installed or the fallback fails, report its error and stop. Don't alter workspace settings or use npm's `--force`. Deno's `-A` gives the tool full permissions, like a Node CLI; only run it when shell execution is authorized.

   **c. Yarn 1 procedure.** Yarn 1 has no `dlx`. First run `node -p "require('node:fs').mkdtempSync(require('node:path').join(require('node:os').tmpdir(), 'automatica11y-yarn-'))"` and record the absolute path it prints. Run `yarn --cwd <that-path> add --no-lockfile --non-interactive --ignore-scripts automatica11y@latest` once, then run `<that-path>/node_modules/.bin/automatica11y guide skill` from the original working directory. Replace the placeholder with the actual path and quote paths containing spaces. On Windows use the `.cmd` executable. Use that same absolute executable for all subsequent commands and checks; do not install into the user's workspace.

   Before writing a report or results summary, run `guide reporting` with the same command form that produced usable `guide skill` output, unless you've already read it for the same request. Do not read other topics unless the guide you have read names them as a step to run. Run each with that same command form, such as `pnpm dlx --silent automatica11y@latest guide reporting`. The same usable-output check and recovery rules apply. Reuse a topic you've already read for the same request.

   If the tool's accessibility check fails or returns no results after the guide was read, report the error text or state that no results were produced, and stop, except for an unreachable comparison target as described in step 2. Don't retry the check, present partial results as complete, or invent findings.

2. Keep the user's request as they gave it: the target or targets, and any settings they named, such as a WCAG version or level. Apply them using the guide.

   If the user's request names no target, ask: "Which target should I test: a URL, a Storybook, or an npm package?" before running any accessibility check. Do not guess a target.
   If the user names a library or component without a URL, Storybook address, or npm package name, ask the user to confirm the exact npm package name or URL before running a check on that target. For a comparison, still run the checks for the fully specified targets and report the pending target separately after the user confirms. Don't assume a package name.

   If a named target cannot be reached or does not exist, report which target failed and the error text. For a comparison, test the remaining targets and report the failed one separately; otherwise, stop. Don't substitute a different target.

   After reading the guide, pass only settings that the guide lists as supported for this tool. If the user named a setting the guide doesn't list as supported, tell the user which setting is unsupported, list the supported values from the guide, and ask which to use. Don't ask again for anything they've already said.

3. If you can't run shell commands, tell the user and stop. For npm network failures, use only the permission-request recovery in step 1. Web search access and this skill's compatibility field don't grant shell network access. Don't change permission settings, bypass restrictions, or substitute web search for the guide command. Don't guess at results.
```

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
