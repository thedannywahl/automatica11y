# Reference

Look up commands, options, checks, and agent steps. For tasks and explanations, start with the [guide](/guide/).

## The tool

- [Command line](/reference/cli/) covers every command, every option with its configuration key, the exit codes, and the Node and browser requirements.
- [What it checks](/reference/checks) covers the five tiers: rules, interactions, computed checks, conditions, and the virtual screen reader.
- [License and attribution](/reference/license) gives the license and credits the W3C's WCAG data.

## Agent steps

The steps an agent follows, printed by `automatica11y guide`. They ship with the tool, so they match the version you run.

- [Agent steps](/reference/agent-steps/) are the core steps: check the version, run `doctor`, and build an `audit` or `compare` command.
- [Fixing the setup](/reference/agent-steps/setup) covers what to do for each `doctor` state.
- [Writing targets](/reference/agent-steps/targets) covers local pages, Storybooks, npm packages, and grouping.
- [Writing fixtures](/reference/agent-steps/fixtures) covers the fixture contract an agent follows.
- [Discovering a site](/reference/agent-steps/site-discovery) covers crawling, sitemaps, and authentication.
- [Writing the report](/reference/agent-steps/reporting) covers turning `results.json` into a report.
