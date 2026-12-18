---
url: /reference/checks/virtual-screen-reader.md
---
# Virtual screen reader

This tier walks the page with a simulated screen reader and records what it would announce, as data. The output is simulated. It isn't a real screen reader, and real ones announce things differently. The report says so wherever the log appears.

It runs on pages, on component fixtures in each state the audit visits, and on Storybook stories.

## What it records

* **The log.** The phrases the reader speaks as it moves through the page, from the start until it reaches the end of the document, or until a wrap-around inside a container. The walk stops after 150 steps, and the result notes it when the log is truncated.
* **Flags.** Phrases a person should look at. The tool marks two patterns and judges nothing else:
  * `unnamed-control`: a control announced as only its role, such as "button" with no name.
  * `generic-role`: a role announced as `generic`, `none`, or `presentation`.
* **Not testable.** The reader can't read inside open shadow roots, so each one is listed as not testable. A closed shadow root hides its content from every tool.

Flags are review items, not violations. Gate them with [`--fail-on-review`](/reference/cli/options).

## Limits

Native screen readers aren't part of this version. A recorded log is evidence for a person to read, not proof of how any assistive technology behaves. See [Limits](/guide/concepts/limits).
