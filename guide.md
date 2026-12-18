---
url: /guide.md
---
# What is automatica11y?

automatica11y tests the accessibility of web pages, Storybook builds, and npm component libraries, then writes a report that says what it found, what it couldn't check, and how it knows. Run two or more targets with the same settings and it lays their results side by side.

It works with React, Vue 3, Angular 22+, Svelte 5+, plain HTML, and web components. Every run produces a human-readable `report.md` and a machine-readable `results.json`.

Pick how you want to run it:

* [From the command line](/guide/getting-started/cli): run `audit`, `compare`, and `doctor` yourself.
* [In CI/CD](/guide/getting-started/ci): run the `ci` command or the GitHub Action, with gates that fail the build.
* [With an AI agent](/guide/getting-started/ai): add the skill and ask your agent to audit or compare.

## What it tests

Each target runs through up to five tiers: rules from two engines (axe-core and IBM Equal Access), keyboard and focus interactions, contrast and focus measurements, user-setting conditions such as reduced motion and forced colors, and a simulated screen reader. [What it checks](/reference/checks/) describes each tier.

## What you can do with it

* [Choose targets](/guide/targets): web pages, static HTML, Storybooks, and npm packages, including builds in your workspace.
* [Discover a site](/guide/site-discovery) from its sitemap or its links, including pages behind sign-in.
* [Write fixtures](/guide/fixtures) so components in an npm package can be tested in the states you care about.
* [Read a report](/guide/reports) and find the element behind each finding.

## Read the concepts first

Three short pages cover what applies to every run. Other pages link to them instead of repeating them.

* [How it works](/guide/concepts/how-it-works): the tiers, why the two engines are never added together, and what kind of evidence each target gives.
* [What a result means](/guide/concepts/results): why a gap or an error is a finding and never a pass, and what a CI pass does and doesn't say.
* [Limits](/guide/concepts/limits): what automated checks can't tell you.
