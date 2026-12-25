# Decisions

Minor choices made while building 0.1.0.

- **Name and ID:** "IFC Date" / `ifc-date`. No plugin in the community list used it or covered this calendar (checked 2026-12-25).
- **Author:** Ariel Conde; MIT license.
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

## 0.2.0

- **Creating notes:** done with the public vault API, not the core plugin's internal method, because the latter fills `{{date}}` with today even for another day. Here `{{date}}` is the note's date, `{{title}}` the file name, `{{time}}` the current time. Missing folders are created (the core plugin fails instead).
- **Daily notes without a folder:** now follows Obsidian's default location for new notes, as the core plugin does when creating. 0.1.0 assumed the vault root.
- **Percentage:** `round(day of year / days in year)`, so 30 December already shows 100%. In the note line it refers to the note's date; in the panel, to today.
- **Note line:** written "98% of the year" so the number is not ambiguous. It is now a button that looks like text.
- **Month header:** includes the Gregorian range covered by the 28 days (Leap Day and Year Day are labelled in their own row).
- **Selected day:** set by clicking a day or the note line. The "Today" button clears it. Keyboard arrows move focus only.
- **Midnight:** checked every 15 seconds, which also covers sleep and clock changes. A panel on the current month follows the new day; a browsed month stays.
- **Opening a day:** uses the current main tab; on mobile the side panel closes.
- **Sidebar:** the panel opens on the right. Ribbon icon `calendar-range`, to differ from the core Daily notes icon.
- **Confirmation dialog:** "Cancel" comes first and has the focus, so a stray Enter creates nothing.

## 0.2.1

- **No confirmation dialog:** "Create note", double click and Enter create directly.
- **Space vs Enter:** Space selects, like a click; Enter opens or creates. Arrows still only move focus.
- **Midnight:** a selection on today moves to the new day; any other selection stays.
- **Opening a note** that is not a daily note keeps the current selection.
- **Bar:** fill and today's line use the exact fraction; the number beside it is rounded.
- **Tooltip:** shows only the percentage. The full description of each day remains its accessible name.
- **Daily notes disabled:** a short explanation replaces the button.

## Security review

- **Note paths:** `..`, `.` and hidden segments are refused by the plugin, although Obsidian already blocks paths outside the vault. A daily notes folder inside a hidden folder is therefore not supported.
- **Release workflow:** split so that the job that runs npm code cannot write; all actions pinned to a commit.
- **Development dependency warnings:** left as they are; the only fix offered is a major downgrade of the lint plugin.
