---
url: /reference/aria-at-fixtures.md
---
# ARIA-AT-informed fixtures and manual follow-up

This page is for contributors. It documents fixtures that test the interaction checks described in [What it checks](/reference/checks/interactions).

## ARIA-AT-informed regression fixtures

For contributors, three good/bad fixture pairs exercise alternative interaction strategies under the existing checks. They are original local examples informed by [ARIA-AT](https://github.com/w3c-cg/aria-at), not an imported ARIA-AT harness or a new runtime tier. Tests use local files without fetching upstream content.

Sources below are pinned to upstream commit `6c0044502636c8fa6452579f6e10a0d7ca80b3b1`. ARIA-AT's documents have their own [W3C Document License](https://github.com/w3c-cg/aria-at/blob/6c0044502636c8fa6452579f6e10a0d7ca80b3b1/LICENSE.md). The fixtures, scripts, and wording here are independently authored; no upstream test files are copied.

| Local fixtures | Upstream scenarios and assertion IDs | Automated evidence and its boundary |
| --- | --- | --- |
| Active-descendant menu: [good](https://github.com/thedannywahl/automatica11y/blob/main/test/fixtures/interactions/menu-active-descendant-good.html), [bad](https://github.com/thedannywahl/automatica11y/blob/main/test/fixtures/interactions/menu-active-descendant-bad.html) | [Menu tests](https://github.com/w3c-cg/aria-at/blob/6c0044502636c8fa6452579f6e10a0d7ca80b3b1/tests/apg/menu-button-actions-active-descendant/data/tests.csv): `openMenu`, `closeMenu`. Related [assertions](https://github.com/w3c-cg/aria-at/blob/6c0044502636c8fa6452579f6e10a0d7ca80b3b1/tests/apg/menu-button-actions-active-descendant/data/assertions.csv): `nameFocusedItemAction1`, `nameFocusedItemAction2`, `stateCollapsed`. | Existing checks observe opening, active-item navigation, Escape, and focus return. The bad fixture ignores ArrowUp, failing `arrow-keys-move-between-items`. A fixture-contract test confirms DOM focus stays on the menu while `aria-activedescendant` changes. None proves what AT announces. |
| Manual tabs: [good](https://github.com/thedannywahl/automatica11y/blob/main/test/fixtures/interactions/tabs-manual-good.html), [bad](https://github.com/thedannywahl/automatica11y/blob/main/test/fixtures/interactions/tabs-manual-bad.html) | [Manual-tab tests](https://github.com/w3c-cg/aria-at/blob/6c0044502636c8fa6452579f6e10a0d7ca80b3b1/tests/apg/tabs-manual-activation/data/tests.csv): `navToNextTabTabList`, `navToPreviousTabTablist`, `activateTabInTabList`. Related [assertions](https://github.com/w3c-cg/aria-at/blob/6c0044502636c8fa6452579f6e10a0d7ca80b3b1/tests/apg/tabs-manual-activation/data/assertions.csv): `stateNotSelected`, `stateSelected`, `stateChangeToSelected`. | Existing checks observe arrow focus movement, Home/End, and initial selected-state attributes. The bad fixture omits `aria-selected`, failing `selected-state-exposed`. A fixture-contract test confirms arrows do not select, while Enter/Space update selection and the visible panel. That contract is not a runtime check of arbitrary targets' manual activation. |
| Static-heading dialog: [good](https://github.com/thedannywahl/automatica11y/blob/main/test/fixtures/interactions/dialog-static-focus-good.html), [bad](https://github.com/thedannywahl/automatica11y/blob/main/test/fixtures/interactions/dialog-static-focus-bad.html) | [Modal-dialog tests](https://github.com/w3c-cg/aria-at/blob/6c0044502636c8fa6452579f6e10a0d7ca80b3b1/tests/apg/modal-dialog/data/tests.csv): `openModalDialog`, `closeModalDialog`, `navToFirstFocusableElementModalDialog`, `navToLastFocusableElementModalDialog`, `bumpTopEdge`. Related [assertion](https://github.com/w3c-cg/aria-at/blob/6c0044502636c8fa6452579f6e10a0d7ca80b3b1/tests/apg/modal-dialog/data/assertions.csv): `cursorAtAddDeliveryAddressHeading`. | A local variant informed by heading/containment scenarios, not a verbatim upstream test. Existing checks accept initial focus inside the dialog and observe forward Tab containment, Escape, and focus return. The bad fixture sends focus to an unrelated button, failing `focus-returns-to-trigger`. A fixture-contract test confirms initial heading focus and reverse Tab containment. DOM focus is not the AT reading cursor. |

These are related scenarios, not executions of upstream speech assertions. Passing them does not establish ARIA-AT conformance, W3C endorsement, WCAG certification, or that upstream interoperability results apply to these fixtures or another component library. The simulated screen reader is unchanged.

## Real-screen-reader follow-up

This is a manual contributor checklist, separate from the automated suite and its release gate. It does not publish official [ARIA-AT interoperability reports](https://aria-at.w3.org/reports).

From a repository checkout with Node 22.15 or newer, serve the fixtures using the existing local server; no additional package is needed:

```bash
node --input-type=module -e 'import { serveStatic } from "./src/harness/static-serve.js"; const server = await serveStatic("test/fixtures/interactions"); console.log(server.origin);'
```

Keep that terminal open. Append a fixture filename, such as `/menu-active-descendant-good.html`, to the printed origin and open it in the browser being tested. The bare origin has no index page. Stop the server with Ctrl+C afterward.

1. Choose and record a combination, for example NVDA/Firefox on Windows, JAWS/Chrome on Windows, or VoiceOver/Safari on macOS. Follow upstream [screen-reader configuration](https://github.com/w3c-cg/aria-at/wiki/Configuring-Screen-Readers-for-Testing) and [testing guidance](https://github.com/w3c-cg/aria-at/wiki/Running-a-Test-Plan). Use the chosen plan's per-AT command files and instructions for navigation and modes; there is no universal screen-reader key sequence.
2. Record the local Git revision, fixture filename, OS/browser/AT versions, settings and mode, starting state, exact command sequence, observed speech, observed focus/reading-cursor position, and verdict for each observation. Capture speech with the AT's speech history or recorder where available rather than assuming exact wording from another AT.
3. Reload before each scenario so state and speech from earlier commands do not influence it. Verify the starting position and that the intended command reached the AT/browser before judging output.
4. Run each good case and its broken counterpart as a negative control:
   * **Menu:** open Document actions, navigate between items, then close it. Observe item names and roles, active-item changes, and the collapsed trigger/focus return. The bad case does not move back on ArrowUp. Position or state announcements can differ by AT/browser; DOM attribute changes alone are not speech evidence.
   * **Tabs:** move from Overview to History without activating it. Observe the distinction between focused and selected state; activate History with the appropriate command and observe the selection change and access to its associated panel. The bad case has no `aria-selected`; record what the AT actually conveys rather than predicting identical failures everywhere.
   * **Dialog:** open Review document and observe the dialog's name/role and initial Review changes heading context. Check forward/reverse keyboard navigation and, separately, reading-cursor navigation at the dialog boundaries. Close it and check the returned focus/context. The bad case focuses Unrelated action rather than the still-present trigger.
5. Record `not run`, `blocked`, `untestable`, or conflicting evidence explicitly, including the reason. If a command goes to the wrong place, its speech cannot establish the expected assertion. Do not count missing evidence as a pass or merge different AT/browser outcomes into one verdict.

The automated checks do not validate actual speech, reading-cursor containment, or the full manual-tab activation sequence on arbitrary targets. Adding regression coverage does not mean these real-AT combinations have been exercised; claim a real-AT result only for a combination actually run and recorded.
