# IFC Date

The International Fixed Calendar (IFC) splits the year into 13 months of 28 days, adding a month called **Sol** between June and July, so that every month starts on a Sunday and ends on a Saturday. One day (two in leap years) sits outside the weeks; Kodak used this calendar internally for decades.

**IFC Date** is an [Obsidian](https://obsidian.md) plugin that shows that calendar in a side panel and in your daily notes.

![The calendar panel next to a daily note, light theme](docs/screenshots/light.jpg)

> [!WARNING]
> **This is a beta.** Things may change or break. Please [report bugs and ideas in GitHub Issues](https://github.com/Arielcondedesign/thirteen-months/issues). Include your Obsidian version, your operating system or device, your Daily notes date format, and the steps to reproduce the problem.

## Install with BRAT

The plugin is not in the official community directory yet. [BRAT](https://github.com/TfTHacker/obsidian42-brat) installs it from GitHub and keeps it up to date. You need Obsidian 1.13.0 or later.

1. In Obsidian, open **Settings → Community plugins** and turn community plugins on.
2. Select **Browse**, search for **BRAT**, then **Install** and **Enable** it.
3. Open the command palette (Ctrl+P, or Cmd+P on macOS) and run **BRAT: Plugins: Add a beta plugin for testing**.
4. Paste `https://github.com/Arielcondedesign/thirteen-months`, choose **Latest version** and select **Add plugin**.
5. In **Settings → Community plugins**, check that **IFC Date** is enabled.
6. For daily note features, enable **Daily notes** in **Settings → Core plugins**.

To install by hand instead, download `main.js`, `manifest.json` and `styles.css` from the [latest release](https://github.com/Arielcondedesign/thirteen-months/releases/latest) into `<your vault>/.obsidian/plugins/ifc-date/`, then enable **IFC Date**.

## Features

- **Calendar panel:** the IFC and Gregorian dates of the selected day, how far it is from today, its place in the year, and a month grid. Open it with the ribbon icon or the command **Open calendar**.
- **Daily notes:** shows the IFC date and the percentage of the year under the title. Click the line to open the calendar on that date. Your files are never modified.
- **Command "Insert date":** inserts the IFC date at the cursor. In a daily note it uses the note's date; anywhere else, today's.
- **Moon phases** (optional, off by default): see below.
- **Settings:** show or hide the line under the title, show or hide the percentage, choose a long or short format, show Gregorian days in the month grid (off by default), turn moon phases on and pick your hemisphere.
- **Languages:** English (default), Catalan and Spanish, following Obsidian's language.
- Works on desktop and mobile. No network access, no telemetry, no runtime dependencies.

## Calendar panel

- Each cell shows the IFC day. Turn on **Show Gregorian days** in the settings to add the Gregorian day in small type below it, as in the screenshots.
- **Today** has an outline, the **selected** day a solid fill, and days **with a daily note** a dot.
- **Year Day** (December) and **Leap Day** (June) have their own full-width row below the weeks.
- Click a day to select it: the header shows that day. Nothing is opened or created.
- **Open note** / **Create note** under the header, a double click or Enter open the day's note, creating it if needed.
- Opening a daily note selects its day. **Today** goes back to today.
- In the progress bar, the fill is the selected day and the thin vertical line is today (same year only).
- Hover or focus a day to see its percentage of the year.
- The panel moves on by itself at midnight.

| Keys | Action |
| ---- | ------ |
| Arrows | Move by day or week |
| Home / End | Start or end of the week |
| Page Up / Page Down | Previous or next month |
| Space | Select the day |
| Enter | Open or create the day's note |

The percentage is the day of the year divided by the days in the year, rounded, so it already reads 100% on 30 December.

| Dark theme | Narrow panel |
| ---------- | ------------ |
| ![Dark theme](docs/screenshots/dark.jpg) | ![Panel 250 pixels wide](docs/screenshots/narrow.jpg) |

| Format | Example (Gregorian 25 December 2026) |
| ------ | ------------------------------------ |
| Long   | `IFC: Monday, December 23, 2026`     |
| Short  | `IFC: Dec 23, 2026`                  |

The `IFC:` label is there so the date is not mistaken for a Gregorian one.

## Moon phases

Turn on **Show moon phases** in the plugin settings.

- The header names the phase of the selected day, with an icon.
- The grid marks only the days of the new moon, first quarter, full moon and last quarter. A 28-day month is shorter than the lunar cycle (about 29.5 days), so they move a little later each month.
- The lit part of the icon is the light one, in both light and dark themes. **Hemisphere** flips it for the southern half of the world.
- Phases are calculated on your device (Jean Meeus, *Astronomical Algorithms*), with no network access. A phase belongs to the day it happens in your device's time zone, so another calendar may show it a day earlier or later. Far from the present era the results are only approximate.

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
