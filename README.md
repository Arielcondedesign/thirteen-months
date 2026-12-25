# IFC Date

An [Obsidian](https://obsidian.md) plugin that shows the date in the **International Fixed Calendar** (IFC), the 13-month calendar that Kodak used internally for decades.

## Features

- **Daily notes:** shows the IFC date under the title. Your files are never modified.
- **Command "Insert date":** inserts the IFC date at the cursor. In a daily note it uses the note's date; anywhere else, today's.
- **Settings:** show or hide the date under the title, and choose a long or short format.
- **Languages:** English (default), Catalan and Spanish, following Obsidian's language.
- Works on desktop and mobile. No network access, no telemetry, no runtime dependencies.

| Format | Example (Gregorian 25 December 2026) |
| ------ | ------------------------------------ |
| Long   | `IFC: Monday, December 23, 2026`     |
| Short  | `IFC: Dec 23, 2026`                  |

The `IFC:` label is there so the date is not mistaken for a Gregorian one.

## The calendar

- 13 months of 28 days. The extra month, **Sol**, sits between June and July.
- The year starts on Gregorian 1 January.
- Every month starts on a Sunday and ends on a Saturday.
- **Year Day** is the last day of the year, after December 28. It belongs to no week.
- **Leap Day** exists only in Gregorian leap years, after June 28 and before Sol 1. It belongs to no week.

### The weekday may differ from the real one

IFC weekdays follow the position in the month, not the seven-day cycle you live by. For example, 25 December 2026 is a **Friday** in the Gregorian calendar, but it is IFC December 23, which is always a **Monday**. Do not use the IFC weekday to plan appointments.

## Daily notes

The plugin reads the folder and date format from the core **Daily notes** plugin, which must be enabled. A note counts as a daily note when it is in that folder and its path matches the format exactly (formats with subfolders, such as `YYYY/MM/YYYY-MM-DD`, work).

Obsidian has no public API for these settings, so the plugin reads an internal one. A future Obsidian update could break the date under the title until the plugin is updated.

If you change the Daily notes settings, switch to another note to refresh the date. Daily notes created by other plugins with their own settings (such as Periodic Notes) are not detected.

## Installation

Requires Obsidian 1.13.0 or later. To install manually, copy `main.js`, `manifest.json` and `styles.css` to `<your vault>/.obsidian/plugins/ifc-date/`, then enable **IFC Date** under **Settings → Community plugins**.

## Development

```sh
npm ci
npm run dev    # rebuild on change
npm run build  # type check and production build
npm run lint
npm test
```

The date conversion lives in [`src/ifc.ts`](src/ifc.ts) and has no dependency on Obsidian.

To add a language, add a `Strings` object in [`src/i18n.ts`](src/i18n.ts) and return it from `getStrings`.

## License

[MIT](LICENSE)
