# automatica11y.

Instructions for AI agents working in this repository or asked to use this tool. This file ships in the npm package. The guide commands below print the copy that comes with the latest release, and the steps they print check that the tool's version matches the version those steps were written for.

## If you're asked to check or compare accessibility.

Keep the user's request as they gave it, including the target and any settings they named, and carry it into the steps. Don't ask again for what they've already said. If the request doesn't name a target, ask for the target once, then continue with the steps. If the user still doesn't name a target, stop and report that no target was given; don't run audit or compare without a target. Use the defaults in the steps for any setting the user didn't name. Read the full output of `guide skill` and follow it exactly. It covers the version check, `doctor`, and building an `audit` or `compare` command. When its routing table says a topic applies, read that topic in full with `guide <topic>` before acting on that part of the request: `setup` for browser setup, `targets` for target types and grouping, `site` for site discovery, `fixtures` for npm package fixtures, and `reporting` for reports from `results.json`. Read the core guide with:

```bash
npx --yes --prefer-online automatica11y@latest guide skill
```

If that command fails because the workspace's `devEngines.packageManager` rejects npm, follow the guide-failure decision list below and use the matching prefix instead of `npx --yes --prefer-online automatica11y@latest` for this and every subsequent command, without changing the working directory.

| Manager | Command prefix |
|---|---|
| pnpm | `pnpm dlx --silent automatica11y@latest` |
| Yarn 2 or newer | `yarn dlx --quiet automatica11y@latest` |
| Bun | `bunx --silent automatica11y@latest` |
| Deno | `deno run --no-lock --node-modules-dir=none --reload=npm:automatica11y -A npm:automatica11y@latest` |
| Vite+ | `vp dlx --silent automatica11y@latest` |

Deno's `-A` grants full permissions like a Node CLI; only use it when shell execution is authorized. If the Deno manager is selected and shell execution is not authorized, do not run the Deno command. Report that shell execution is required to run the guide and stop.

The named manager is the manager the user names. If the user names none, use the manager in the workspace's `devEngines.packageManager` field. If that field is absent, use npm and run the `npx` command from the top of this section.

1. If the named manager is `vite-plus`, use `vp dlx --silent automatica11y@latest` and skip the steps below, even when its underlying manager is pnpm, Yarn, npm, or Bun.
2. If the named manager is Yarn, run `yarn --version`.
   a. For Yarn 2 or newer, use `yarn dlx --quiet automatica11y@latest`.
   b. For Yarn 1, which has no `dlx`, continue to step 3.
3. For Yarn 1, create a unique temporary directory by running `node -p "require('node:fs').mkdtempSync(require('node:path').join(require('node:os').tmpdir(), 'automatica11y-yarn-'))"`. Record its absolute path, run `yarn --cwd <that-path> add --no-lockfile --non-interactive --ignore-scripts automatica11y@latest` once, then run `<that-path>/node_modules/.bin/automatica11y guide skill` from the original working directory. Replace the placeholder with the actual path and quote paths containing spaces. On Windows use the `.cmd` executable. If the install command fails, or if the executable is missing or the `guide skill` command fails, report the exact error and the command that failed, and stop. Do not retry the install. Reuse that absolute executable for all subsequent commands and checks; don't install into the user's workspace.
4. For any other named manager, use its command prefix from the table above.

If `automatica11y` is already on the `PATH` (the user ran `npm i -g automatica11y`, and `automatica11y --version` prints a version), you can run `automatica11y guide skill` and `automatica11y guide <topic>` instead, and use `automatica11y` wherever the steps say `npx --yes --prefer-online automatica11y@latest`. The version check in the steps still applies. If the installed version is the wrong series, stop and report the installed version and the version the steps expect, then wait for the user to confirm how to proceed before switching to a package runner. Use the appropriate package runner when nothing is installed.

The steps are split so that only what a request needs is read. When they name another topic (`setup`, `targets`, `site`, `fixtures`, or `reporting`), read that topic in full before acting on that part of the request. For example, before you write a fixture:

```bash
npx --yes --prefer-online automatica11y@latest guide fixtures
```

If a guide command fails, follow the first applicable case:

1. If the initial npm command fails because `devEngines.packageManager` rejects npm, use the matching manager above. If the manager is missing or its command fails, report the error and stop; don't override the workspace policy.
2. Otherwise, if the selected runner can't reach the registry and the execution environment supports and permits permission requests, request only the network access needed for that exact command. Retry the same command once only if permission is granted. If permission is denied or unavailable, report the original error and stop. If the retry fails, report its exact error and stop; don't make further recovery attempts.
3. For any other failure, including an unreachable registry when permission requests aren't available or permitted, report the exact error and stop.

Don't change permission settings or bypass restrictions. Don't produce an audit or compare result from memory. If the steps report a problem themselves, such as `doctor` finding no browser, follow what they say. If the version check in the steps reports a mismatch, stop. Report the installed version and the version the steps expect, and don't produce an audit or compare result until the user confirms how to proceed. If the user confirms that the installed version should be used, continue with the steps and state the version mismatch in the report. If the user names another version, run the version check again with that version before continuing.

They print files that live in `skills/automatica11y-runner/` in the repository and in the package. Before running a guide command, you may read those files directly instead if you can access them. That's only another way to get the text. If a guide command has already failed, don't read the files as a fallback; follow the guide-failure decision list above. Don't work from memory or from this file alone. The steps are the single source for what to run and for how to word results.

## If you're changing the code (in a checkout of the repository).

- Run `npm run test:release` (needs Chrome or Chromium) and `npm run lint` before you finish. `test:release` runs the same unfiltered suite as `npm test`.
- All tests, including documentation accessibility checks, must pass with zero skips. CI validates the skipped count.
- If the tests can't run because Chrome or Chromium is missing, or if either command fails, stop. Report the exact error and the command that failed, and don't report the change as complete. The browser tests skip themselves when no browser is found; any skipped tests block completion. Report the skipped count.
- The release setup and recovery procedures are in `.github/RELEASING.md`. PRs run one shared matrix and Action smoke suite; main runs the same validation once before Changesets versioning or publication. Never bypass these gates or pass release credentials to PR jobs.
- The code is plain ESM JavaScript with JSDoc types and no build step. It needs Node 22.15 or newer.
- `src/` holds the tool. `test/` holds the tests. `test/fixtures/` holds test pages and fake packages, which are not the fixtures a user writes for an npm package.
- Heavy dependencies (Playwright, esbuild, the rule engines) load only when a command needs them. A test checks that `--version`, `doctor`, `guide`, and `--plan` never import them.
- Keep findings from axe-core and IBM Equal Access separate. Never add their counts together or convert one engine's scale into the other's.
- A gap, an error, a failed target, or a result that isn't testable is a finding. It never counts as a pass. A report says "no automated violations found" only where an engine found none, and never says "accessible."
- There are two skills. `skills/automatica11y/` is a tiny bootstrap that people copy. It sends an agent to `guide skill`. `skills/automatica11y-runner/` holds the full steps and ships with the tool: a small `SKILL.md` core that every run reads, and `references/` files read only when a request needs them. Each `references/<name>.md` is printed by `guide <name>`, and the core's routing table must name it. Its docs page and the eval mocks in `evals/*/mocks/guide-<name>.md` are copies that tests keep in sync. Keep deterministic decisions in the tool (such as `doctor --json` states) rather than in prose. The runner names the version series it works with. The series is the major and minor version while the major version is 0 (`0.2`), and the major version alone from 1.0 on. Update the series named in `skills/automatica11y-runner/SKILL.md` (written like `0.2.x`) whenever the series of the version in `package.json` changes, for example from `0.2.x` to `0.3.0`. A change from `0.2.5` to `0.2.6` needs no update. A test fails if they disagree.