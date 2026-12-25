# Decisions

Minor choices made while building 0.1.0.

- **Name and ID:** "IFC Date" / `ifc-date`. No plugin in the community list used it or covered this calendar (checked 2026-12-25).
- **Author:** "IFC Date contributors" in `manifest.json` and `LICENSE`. Put your own name there before publishing.
- **`minAppVersion` 1.13.0:** allows using only the current declarative settings API, without a second settings screen for older versions.
- **`IFC:` label:** added to the displayed and inserted date, so it cannot be mistaken for a Gregorian date.
- **Short format:** abbreviated month name, not numbers (`2026-12-23` would look Gregorian). No weekday.
- **Year Day and Leap Day:** same text in both formats, followed by the year.
- **Format setting:** also applies to inserted dates.
- **Command with a selection:** replaces the selected text, like typing would.
- **Daily notes settings:** read from Obsidian's internal plugin registry, as there is no public API. The alternative library would be a runtime dependency.
- **Daily notes disabled:** no date under titles; the command inserts today's date.
- **Date under the title:** added next to the inline title element. Obsidian's "Show inline title" option hides the title, not the IFC date.
- **Tooling:** based on `obsidian-sample-plugin`; MIT instead of its 0BSD, Vitest added, TypeScript kept on 5.x for lint tooling compatibility.
