# Release management

## Setup

Complete these settings before enabling the workflow on main:

1. Add a fine-grained `RELEASE_PAT` repository secret scoped only to this repository with Contents and Pull requests read/write. Set the `RELEASE_ACTOR` repository variable to that token owner's exact GitHub login. Set an expiration, assign a rotation owner, and replace the secret before expiry. Never send a token through a chat prompt.
2. Enable repository auto-merge and squash merges. Configure main's required status check as `ci-gate` after the new PR check appears. Require the branch to be current before merge. Replace obsolete matrix/smoke check names only after confirming the aggregate gate works. Do not grant the release actor a global check or review bypass. If required reviews apply to the version PR, it still needs those approvals before auto-merge.
3. Configure npm's trusted publisher for package `automatica11y`: GitHub repository `thedannywahl/automatica11y`, workflow filename `changesets.yml`, no environment name. The package must already exist; initial bootstrap/authentication is a separate owner task. Publishing uses npm 11.5.1 or newer, OIDC and provenance, not an npm token.
4. Permit only trusted maintainers to modify release automation and the `changeset-release/main` branch. Protect existing `v*` release tags against deletion/replacement. Establish the initial Marketplace listing separately if needed; a GitHub Release alone does not guarantee a Marketplace listing.

`RELEASE_PAT` is used for the generated release PR, auto-merge, and the scheduled Renovate workflow. Renovate additionally requires Issues and Workflows read/write permissions for its Dependency Dashboard and GitHub Actions updates. Its writes allow normal PR CI and the merge's main-push workflow to start automatically. The publish job uses `GITHUB_TOKEN` for GitHub tags/releases and `id-token: write` for npm. PR validation receives neither the PAT nor npm OIDC. The workflow never uses `pull_request_target` to execute candidate code.

Use the self-hosted Renovate workflow, not the separate Mend-hosted GitHub App, for this repository. The app does not inherit the workflow's `RENOVATE_ALLOWED_COMMANDS` and may reject the Changeset post-upgrade command. Remove this repository from the app's installation if both are enabled. If the workflow reports a 403 updating the Dependency Dashboard, verify the `RELEASE_PAT` repository access and Issues read/write permission; a successful workflow conclusion alone does not establish that the dashboard update succeeded.

## Execution

| Event/state | Validation | Result |
| --- | --- | --- |
| Feature PR | Three-Node matrix, five Action smoke scenarios, release policy | Required `ci-gate`; no publication |
| Generated version PR | Same validation; authenticated identity and bookkeeping-only diff | Auto-merge waits for required checks and any required approvals |
| Main with pending Changesets | Same reusable validation once | Update version PR; no publication |
| Main without pending Changesets | Same reusable validation once | Publish unpublished version; existing versions are a registry no-op |
| Successful publication | Release request identifies exact published SHA | Deploy that version's docs |
| Version-PR update or registry no-op | No release request | No docs deployment |
| Manual Changesets dispatch on main | Complete validation; no retry bypass | Retry the builtin release flow |
| Manual Docs dispatch on main | Validate selected main or existing release tag | Deploy docs only; never publish npm |
| Weekly Renovate run | Dependency update PRs receive normal PR validation | Opens update PRs with squash auto-merge enabled; never publishes directly |

One validation workflow owns the Node 22/24/26 matrix and calls the reusable Action smoke workflow. There is no independent main matrix, duplicate release-candidate test, or tag-triggered release creator. Failed, cancelled, or skipped required jobs prevent publication. Releases and docs deploys are serialized without cancelling running work; superseded PR validation is cancelled.

Renovate includes a patch Changeset for `automatica11y` in each update PR and enables GitHub squash auto-merge, including for major updates and lockfile maintenance. Its post-upgrade task passes the branch's `upgrades` list through a JSON data file to `scripts/renovate-changeset.js`, which lists dependency names, old/new versions and available new digests in `.changeset/renovate-dependencies.md`. Lockfile maintenance is identified explicitly. The workflow allowlists only that script command; dependency metadata is never interpolated into shell commands. Main's required `ci-gate` check and up-to-date branch requirement must remain enforced; auto-merge does not bypass them. Once the PR merges, the normal Changesets release flow handles the patch release.

## Changesets and version PRs

Use `npm run changeset` for changes to shipped `src/`, `bin/`, Action behavior, packaged instructions, README/license, package runtime fields or production dependency locks. Docs, tests and development-only dependencies do not need a package bump. A real package patch/minor/major entry is required for shipped changes; an empty Changeset is insufficient. Do not hand-edit package versions in feature PRs.

The standard Changesets action decides whether there are pending Changesets. Its `version-script` is the existing `npm run changeset:version`, which runs builtin versioning and synchronizes package-lock, runner-skill and eval fixture versions. There is no custom version-if-needed wrapper.

The reserved PR identity is the same repository, branch `changeset-release/main`, author `RELEASE_ACTOR`, base main and title `chore: release packages`. Its diff may contain only version/lock/changelog/skill updates, exact generated version updates to existing eval YAML and guide-skill fixtures, and consumed Changeset deletions. The validator checks eval contents against the version-sync functions, not just a path allowlist. Never manually reuse that identity for feature changes. Keep human review on feature PRs; do not weaken repository rules to force an automatic merge.

## Prereleases

Enter prerelease mode in a reviewed PR with `npm run changeset -- pre enter next`, which adds `.changeset/pre.json`. The generated version PRs then carry versions such as `0.14.0-next.0`, and Changesets publishes them to npm under the `next` tag and marks the GitHub Release as a prerelease. The version PR may modify `.changeset/pre.json` (in `pre` or `exit` mode). Leave prerelease mode with `npm run changeset -- pre exit` in a reviewed PR. The next version PR is then the stable release, and it deletes `pre.json`. Prerelease docs are deployed through the same trusted request, and manual docs deployments accept prerelease release tags. A prerelease never changes the latest documentation. See Documentation versions.

## Documentation versions

`docs/.vitepress/versions.json` lists the frozen series (`latest`, newest first) and an optional `next`. Don't edit it by hand. `docs/current/` is the latest release, `docs/archive/<series>/` holds older ones, and `docs/src/` is the working copy. Each frozen folder has its `<<<` and `@include` text written into its pages, and its own `snapshot/sidebar.json` and `snapshot/nav.json`.

- **Preview:** a prerelease version (`0.14.0-rc.1`) makes the release step record `next`, and `npm run docs:freeze -- --preview 0.14` does the same by hand. Then `docs/src` is published at `/next/` with a Preview banner, and the latest release stays as it is. A stable release of that series ends the preview. Without a preview, nothing is published from `docs/src`, and `/next/` shows "Preview no longer available".
- **Local development:** with a preview, `/next/` is the working copy. Without one, `npm run docs:dev` serves `docs/src` as the latest version, so docs-only edits to the current release can be previewed.
- **New series:** `npm run changeset:version` ends with `node scripts/docs-freeze.js --release`. When the new version starts a series, the working copy becomes `docs/current/`, the previous latest moves to `docs/archive/`, the registry's `latest` moves forward, and the preview is over. It refuses when the preview names a different series.
- **Patch:** while a preview is in progress, `docs/current/` stays as released, so fix it there directly. With no preview, a patch release refreshes `docs/current/` from `docs/src`. `npm run docs:freeze -- --snapshot` does the same by hand.
- **Version PR:** the policy check accepts changes inside `docs/current/`, files added under `docs/archive/<previous latest>/`, and a registry whose `latest` is the new series. A prerelease version PR may change only the registry's `next`, to its own series.
- **llms.txt:** it documents the latest release only, and its icon is hidden on `/next/` and archived pages.

## Plan and configuration schemas

`docs/src/reference/specification/plan.schema.json` and `config.schema.json` are the JSON Schemas for `plan.json` and `.automatica11y.yml`. The plan schema is generated from the valibot schema in `src/schema.js`. The configuration schema is written by hand in `scripts/config-json-schema.js`, because `src/commands/config.js` validates by hand, and a test holds it to the same answers as the loader. After a change to either, run `npm run docs:schema` and commit the result. A test fails when the committed files differ from the code. A freeze copies the files with the rest of `docs/src`, and the pages embed them with `<<<`, so each documentation version keeps the schemas its release shipped. The docs build publishes every version's copies at `/schemas/<series>/`, the latest at `/schemas/`, and the preview at `/schemas/next/`. Each published copy gets an `$id` with its own address, and a copy also goes beside that version's pages for the download link.

The 0.12 and 0.13 documentation had no schemas. Both were added to their frozen folders by hand, as `specification.md` with `specification/*.schema.json`, because the plan and configuration loaders in those releases are the same files as today's. A future change to either format needs a new series, so the old schemas stay correct.

## API pages

The pages under `docs/src/api` are generated from the types in `tools/typedoc` and committed, so a docs build, a freeze, and the tests don't need TypeDoc. TypeDoc needs TypeScript 6 or older and the package uses 7, so the tool has its own `package.json` and lockfile. After a change to `src/schema.js`, run `npm run docs:api` and commit the result. The test workflow runs it again and fails when the committed pages differ.

## Validation and diagnostics

Run `npm run lint` and `npm run test:release` with a real Chrome/Chromium browser. The release suite runs the same unfiltered tests as `npm test`, including documentation accessibility checks. CI requires zero skipped tests. Missing-browser or other skips, nonzero test exits and failing lint block releases.

For local validation when system Chrome is unreliable, install the matching Playwright headless shell with `node node_modules/playwright-core/cli.js install --only-shell chromium`, then set `AUTOMATICA11Y_CHROME` to the absolute path of the downloaded `chrome-headless-shell` executable. This override takes precedence over system Chrome and is inherited by the release tests and their child processes:

```bash
AUTOMATICA11Y_CHROME="/absolute/path/to/chrome-headless-shell" npm run test:release
```

Use the executable for the current `playwright-core` version rather than an older cached browser. Do not use `--allow-old-browser` to bypass release validation.

Matrix artifacts contain install, browser, lint and test output with Node/run-attempt names. Action scenarios retain reports even for expected finding exits. Job summaries include the validated SHA and zero-skip requirement. Latest-dependency diagnostics retain both versions and test output.

The matrix job has a 40-minute safety limit, but the test command has its own 30-minute deadline (and a 32-minute step limit) so a hung test fails before the job is cancelled and leaves time to upload diagnostics. The deadline covers worker process exit, not just assertions: Node's per-test timeout does not stop a worker whose assertions finished but whose resources remain open. On the command deadline, `SIGUSR2` requests Node diagnostic reports, then processes still running are killed after 10 seconds. Timeouts remain failures, never successful forced exits. Reports omit environment variables and are uploaded in `test-diagnostics/` alongside the normal logs.

If GitHub shows a cancelled matrix job, check its annotations for "The job has exceeded the maximum execution time" before assuming it was superseded by a push. For a test deadline failure, inspect the last emitted test results and the reports' `libuv` handles to identify the worker and any remaining timers, sockets, or child processes. Passing assertions without worker exit are not a completed test run. Reproduce and repair that resource lifecycle before treating a rerun as resolution; do not extend the job cap or bypass the validation gate.

Site discovery bypasses Crawlee's shared fallback proxy by default. Otherwise Chromium background connections can leave upstream proxy sockets alive after browser teardown, keeping the worker running even when every assertion passed. Explicit proxies supplied through trusted context options still apply. The site-discovery regression test runs the real CLI in child processes with a deadline and checks both direct browser DNS resolution and explicit context-proxy routing.

## Docs deployment

The Docs workflow does not deploy arbitrary main pushes. It accepts a successful, same-repository Changesets run on main only when that run contains an unexpired `docs-deploy-request` artifact. The request's SHA/version/tag must match the producer and existing release tag. It builds that exact commit, not whichever main commit happens to be current when the workflow runs.

For docs-only changes or a deployment retry, run Docs manually from main and choose source `main` or an existing GitHub Release tag such as `v0.9.0` or `v0.9.0-next.1`. Main is an intentional unreleased docs deployment; the job summary identifies it. Arbitrary feature/fork refs are rejected. Automatic deployments older than an already-deployed source are skipped; diverged history requires investigation. A manual deployment deliberately permits a rollback/repair.

## Recovery

Registry publication, GitHub release creation and docs deployment are separate operations; they are not atomic. npm versions cannot be overwritten.

- Before npm publication: fix the failed gate/authentication and rerun failed jobs for the original commit, or dispatch Changesets on main. Dispatch never bypasses CI. Missing/expired PATs and missing `RELEASE_ACTOR` fail visibly; do not substitute a token in PR jobs.
- npm published, but tag/release creation failed: first inspect `npm view automatica11y@VERSION version gitHead dist.integrity dist.attestations --json`. Confirm provenance/integrity and the original validated commit. Builtin publish may no-op for an existing version without recreating its release; do not assume a rerun repairs it. Fetch any existing tag and verify its peeled commit. If it points elsewhere, stop. If absent, an owner may create the immutable `vVERSION` tag at that exact SHA, then create the missing GitHub Release with the matching CHANGELOG section. Never point it at latest main or move an existing tag. Deploy docs manually from the repaired release tag. Record the incident and verified SHA.
- Release exists, docs failed: rerun the Docs job for the original producer or dispatch Docs with that release tag. No npm retry is needed. Expired request artifacts use this manual path.
- Existing registry version and normal main push: no publication is expected. Do not emit a fake release request just to deploy docs; use the manual trigger.
- npm OIDC failed: verify the exact trusted-publisher repository/workflow, npm minimum version, absence of `NODE_AUTH_TOKEN`/`NPM_TOKEN`, and no empty `_authToken` npmrc entry. The publish setup intentionally avoids setup-node's registry auth-token template.

## Rollout acceptance

Before the first automatic release, exercise ordinary PR CI and inspect `ci-gate`; test release identity rejection and verify PAT-authored PR checks start automatically. Then merge one reviewed package patch Changeset. Verify one main validation, one generated version PR with aligned versions, automatic merge only after required checks, one npm publication with provenance, one matching immutable tag/GitHub Release, and a same-SHA docs deployment. A failure on any Node or smoke scenario must prevent publication even when Node 26 passes. Local tests cannot verify npm OIDC, remote branch rules, token permissions or Marketplace listing.