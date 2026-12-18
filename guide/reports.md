---
url: /guide/reports.md
---
# Reading a report

[Site discovery](/guide/site-discovery) produces a site report with native Crawlee statistics, queue counts, skipped/failed request events, coverage gaps and per-page evidence. Finished requests are not accessibility passes. Recurring rule IDs and affected pages are summarized separately for axe and IBM; counts are never added across engines.

Every run writes `report.md`, `results.json`, and `plan.json`. `report.md` is the one to read first. `results.json` has everything behind it. For what the coverage matrix cells, check results, and "no violations" wording mean, see [What a result means](/guide/concepts/results). For how engines and evidence types are kept apart, see [How it works](/guide/concepts/how-it-works).

## Finding selectors

Both engines provide a CSS `selector` for each stored finding node in `results.json`, and the report shows the same location. Ordinary document selectors can be used with `document.querySelector(selector)`. IBM's indexed DOM display paths are replaced with selectors generated from its reported elements.

For open shadow roots and same-origin frames, a node also has `selectorPath`: an ordered array of `{ selector, enter }` steps. Starting at the audited document, query each step's selector, then enter its `shadowRoot` when `enter` is `"shadow"`, or its `contentDocument` when `enter` is `"frame"`. Query the node's final `selector` within the resulting root. The report labels these boundaries explicitly; a single document-level query cannot cross them.

Selectors identify elements at audit time, not after arbitrary page changes. A location that cannot be resolved has `selectorError`, which the report shows without discarding the finding. Closed shadow roots remain not testable; cross-origin frame traversal is unsupported.

Optional annotated screenshots use these same locations. Notes identify nodes omitted because their locations are unresolved or have no visible bounds, including partial omissions. Marker numbers follow the stored violation nodes, so an omitted node can leave a gap in the numbering.

## CI outcome

When a CI policy is enabled, the report lists coverage gaps, review findings, and non-rule check failures separately. `results.json` exposes the same information under `outcome`, alongside the independent engine threshold results in `failCheck`. What a `passed` outcome means is in [What a result means](/guide/concepts/results#what-a-ci-pass-means).

The GitHub Action can also fail on setup or server errors even when an audit report was produced. Its `exit-code` and `outcome` outputs describe the entire step.

## Credits

Criterion names and levels come from the W3C's [WCAG 2.2 JSON](https://www.w3.org/WAI/WCAG22/wcag.json), and every report credits the source in its closing section. See [License and attribution](/reference/license).
