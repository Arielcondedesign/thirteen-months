# IFC Date

An [Obsidian](https://obsidian.md) plugin that shows the date in the **International Fixed Calendar** (IFC), the 13-month calendar that Kodak used internally for decades.

![The calendar panel next to a daily note, light theme](docs/screenshots/light.jpg)

## Features

- **Calendar panel:** today's IFC and Gregorian dates, the progress of the year, and a month grid. Open it with the ribbon icon or the command **Open calendar**.
- **Daily notes:** shows the IFC date and the percentage of the year under the title. Click the line to open the calendar on that date. Your files are never modified.
- **Command "Insert date":** inserts the IFC date at the cursor. In a daily note it uses the note's date; anywhere else, today's.
- **Settings:** show or hide the line under the title, show or hide the percentage, and choose a long or short format.
- **Languages:** English (default), Catalan and Spanish, following Obsidian's language.
- Works on desktop and mobile. No network access, no telemetry, no runtime dependencies.

## Calendar panel

- Each cell shows the IFC day in large type and the Gregorian day below it.
- **Today** has an outline, the **selected** day a solid fill, and days **with a daily note** a dot.
- **Year Day** (December) and **Leap Day** (June) have their own full-width row below the weeks.
- Click a day to open its daily note. If there is none, you are asked before it is created.
- The panel moves on by itself at midnight.

| Keys | Action |
| ---- | ------ |
| Arrows | Move by day or week |
| Home / End | Start or end of the week |
| Page Up / Page Down | Previous or next month |
| Enter / Space | Open the day's note |

The percentage is the day of the year divided by the days in the year, rounded, so it already reads 100% on 30 December.

| Dark theme | Narrow panel |
| ---------- | ------------ |
| ![Dark theme](docs/screenshots/dark.jpg) | ![Panel 250 pixels wide](docs/screenshots/narrow.jpg) |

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

The plugin reads the folder, date format and template from the core **Daily notes** plugin, which must be enabled. A note counts as a daily note when it is in that folder (or, if none is set, in Obsidian's default location for new notes) and its path matches the format exactly (formats with subfolders, such as `YYYY/MM/YYYY-MM-DD`, work).

Obsidian has no public API for these settings, so the plugin reads an internal one. A future Obsidian update could break the date under the title until the plugin is updated.

Notes created from the calendar use your template, and `{{date}}`, `{{time}}` and `{{title}}` are filled in. `{{date}}` is the date of the note, not the day you create it. Missing folders are created.

If you change the Daily notes settings, switch to another note to refresh the display. Daily notes created by other plugins with their own settings (such as Periodic Notes) are not detected.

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
