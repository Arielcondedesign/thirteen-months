import { App, moment, normalizePath, TFile } from 'obsidian';
import { dailyNoteName } from './daily-path';
import type { GregorianDate } from './ifc';

/**
 * Obsidian has no public API for the Daily notes settings, so this describes
 * the small part of the internal one that we read. Every field is optional:
 * if it ever changes, notes are simply not recognised as daily notes.
 */
interface AppWithInternalPlugins extends App {
	internalPlugins?: {
		getPluginById?: (id: string) => {
			enabled?: boolean;
			instance?: { options?: { format?: string; folder?: string } };
		} | undefined;
	};
}

const DEFAULT_FORMAT = 'YYYY-MM-DD';

/** The date of a daily note, or `null` if the file is not one. */
export function getDailyNoteDate(app: App, file: TFile): GregorianDate | null {
	const plugin = (app as AppWithInternalPlugins).internalPlugins?.getPluginById?.('daily-notes');
	if (!plugin?.enabled) return null;

	const { format, folder } = plugin.instance?.options ?? {};
	const trimmed = folder?.trim();
	const name = dailyNoteName(file.path, trimmed ? normalizePath(trimmed) : '');
	if (name === null) return null;

	const date = moment(name, format || DEFAULT_FORMAT, true);
	if (!date.isValid()) return null;
	return { year: date.year(), month: date.month() + 1, day: date.date() };
}
