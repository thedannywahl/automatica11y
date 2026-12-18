---
url: /reference.md
---
# Reference

Look up commands, options, checks, and agent steps. For tasks and explanations, start with the [guide](/guide/).

## Targets and plans

* [Target syntax](/reference/targets/syntax) covers what a target can be, how kinds map to evidence, sub-paths, and local packages.
* [Supported frameworks](/reference/targets/frameworks) shows how a package is matched to a framework.
* [plan.json](/reference/targets/plan-json) documents the plan every run writes.

## Configuration

* [Configuration file](/reference/configuration/) documents every field of `.automatica11y.yml`, its precedence, and how paths resolve.
* [Crawler config module](/reference/configuration/crawler-module) documents the hook module for signing in to a site audit.

## Output

* [Output files](/reference/output/) lists what a run writes.
* [results.json](/reference/output/results-json) documents every field behind the report.
* [mapping.json](/reference/output/mapping-json) documents the fixture mapping you can edit and pass back.
* [report.md](/reference/output/report-md) describes the report's sections.

## Specification

* [plan.json schema](/reference/specification/plan-format) is the versioned JSON Schema for `plan.json`.
* [Configuration schema](/reference/specification/config-format) is the versioned JSON Schema for `.automatica11y.yml`.

Each page has a download and the address its schema is published at.

## The tool

* [Command line](/reference/cli/) covers every command, every option with its configuration key, the exit codes, and the Node and browser requirements.
* [Checks](/reference/checks/) covers the five tiers (rules, interactions, computed checks, conditions, and the virtual screen reader) and the component archetypes.
* [License and attribution](/reference/license) gives the license and credits the W3C's WCAG data.

## Agent steps

The steps an agent follows, printed by `automatica11y guide`. They ship with the tool, so they match the version you run.

* [Agent steps](/reference/agent-steps/) are the core steps: check the version, run `doctor`, and build an `audit` or `compare` command.
* [Fixing the setup](/reference/agent-steps/setup) covers what to do for each `doctor` state.
* [Writing targets](/reference/agent-steps/targets) covers local pages, Storybooks, npm packages, and grouping.
* [Writing fixtures](/reference/agent-steps/fixtures) covers the fixture contract an agent follows.
* [Discovering a site](/reference/agent-steps/site-discovery) covers crawling, sitemaps, and authentication.
* [Writing the report](/reference/agent-steps/reporting) covers turning `results.json` into a report.
