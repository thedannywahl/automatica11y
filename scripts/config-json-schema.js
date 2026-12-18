import { ARCHETYPES, ENGINES, FAIL_MODES, IMPACTS, LEVELS, LIB_A11Y, TIERS, TOOLKIT_LEVELS, WCAG_VERSIONS } from "../src/schema.js";

/**
 * The JSON Schema for `.automatica11y.yml`. `src/commands/config.js` checks the file by hand, so this is written by
 * hand too, and `test/docs-schema.test.js` holds the two to the same answers. Nothing here is a second source of
 * truth for a default: the page on each option has those.
 */

/** A string with something other than whitespace in it, which is what the loader means by nonempty. */
const text = (/** @type {string} */ description) => ({ type: "string", pattern: "\\S", description });
/** @param {string} description @param {string[] | number[]} values */
const oneOf = (description, values) => ({ enum: values, description });
/** @param {string} description @param {string[]} values */
const listOf = (description, values) => ({ type: "array", minItems: 1, items: { enum: values }, description });
const flag = (/** @type {string} */ description) => ({ type: "boolean", description });
const count = (/** @type {string} */ description, /** @type {number} */ minimum) => ({ type: "integer", minimum, description });

export const configJsonSchema = {
  $schema: "http://json-schema.org/draft-07/schema#",
  title: "automatica11y configuration",
  description: "The settings file automatica11y reads from .automatica11y.yml, or from the path given to --config.",
  type: "object",
  additionalProperties: false,
  required: ["version"],
  properties: {
    version: { const: 1, description: "The configuration format version. Always 1." },
    targets: {
      type: "array",
      minItems: 1,
      items: text("A target, such as ./dist, a URL, a Storybook, or npm:name."),
      description: "One or more targets. One audits. Two or more compare.",
    },
    options: {
      type: "object",
      additionalProperties: false,
      description: "Audit settings. Each key sets the command line option of the same meaning.",
      properties: {
        wcag: oneOf("The WCAG version. Quote it so YAML keeps it a string.", WCAG_VERSIONS),
        level: oneOf("The WCAG conformance level.", LEVELS),
        tiers: listOf("The check tiers that run.", TIERS),
        engines: listOf("The rule engines that run. Their findings stay separate.", ENGINES),
        archetypes: listOf("The component archetypes to limit npm and Storybook targets to.", ARCHETYPES),
        libA11y: listOf("Whether a library's opt-in accessibility features are on, off, or both.", LIB_A11Y),
        mapping: text("The path of a mapping file for npm targets."),
        maxStories: count("The most Storybook stories a target runs.", 1),
        out: text("The report folder."),
        generate: flag("Build fixtures from a package's parts when none is authored."),
        screenshots: flag("Save annotated screenshots for rule violations."),
        crawl: flag("Follow links from the start page of a site target."),
        sitemaps: { type: "array", minItems: 1, items: { type: "string" }, description: "Sitemap URLs to read for a site target." },
        maxPages: count("The most pages a site target tests.", 1),
        maxDepth: count("The most links to follow from the start page.", 0),
        crawlDelay: { type: "number", minimum: 0, description: "Seconds to wait between page requests." },
        discoveryScope: oneOf("Whether discovery stays under the start page's path or covers its whole origin.", ["subtree", "origin"]),
        ignoreRobots: flag("Ignore robots.txt while discovering a site."),
        crawlerConfig: text("The path of a crawler config module, such as one that signs in."),
      },
    },
    fail: {
      type: "object",
      additionalProperties: false,
      description: "The gates that fail the run.",
      properties: {
        axe: { enum: [...IMPACTS, null], description: "Fail when axe-core reports a violation at or above this impact. null turns the gate off." },
        ibm: { enum: [...TOOLKIT_LEVELS, null], description: "Fail when IBM Equal Access reports a violation at or below this Toolkit level. null turns the gate off." },
        mode: oneOf("any fails when either engine's gate trips. all fails only when both trip on the same target.", FAIL_MODES),
        incomplete: flag("Fail for execution or coverage gaps."),
        review: flag("Fail for engine findings that need review, and for simulated screen reader review flags."),
        checks: flag("Fail for explicit interaction, computed, or condition check failures."),
      },
    },
    localPackages: {
      type: "object",
      propertyNames: { pattern: "^(@[a-z0-9][a-z0-9._~-]*/)?[a-z0-9][a-z0-9._~-]*$" },
      additionalProperties: text("A local package directory or .tgz."),
      description: "Package names mapped to local paths, the same as repeating --local-package.",
    },
    server: {
      type: "object",
      additionalProperties: false,
      required: ["command", "url"],
      description: "A server the run starts for a local application. Only ci and the GitHub Action accept it.",
      properties: {
        command: text("The command that starts the server. It runs in a shell, so only use one you trust."),
        url: {
          type: "string",
          pattern: "^https?://(localhost|127\\.0\\.0\\.1|\\[::1\\])(:[0-9]+)?([/?#]|$)",
          description: "The readiness URL. It must be HTTP(S) on localhost, 127.0.0.1, or [::1], with no credentials.",
        },
        timeoutSeconds: count("How long to wait for the server to answer.", 1),
        cwd: text("The folder to run the command in."),
      },
    },
    artifacts: {
      type: "object",
      additionalProperties: false,
      description: "Report upload, for the GitHub Action.",
      properties: {
        enabled: flag("Upload the report folder as a workflow artifact."),
        name: text("The artifact name."),
        retentionDays: { type: "integer", minimum: 1, maximum: 90, description: "How many days GitHub keeps the artifact." },
      },
    },
    summary: flag("Whether the GitHub Action writes a job summary."),
  },
};
