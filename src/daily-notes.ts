import { App, moment, normalizePath, TFile } from 'obsidian';
import { dailyNoteName } from './daily-path';
import type { GregorianDate } from './ifc';
import { fillTemplate } from './template';

/**
 * Obsidian has no public API for the Daily notes and Templates settings, so
 * this describes the small part of the internal one that we read. Every field
 * is optional: if it ever changes, notes are simply not recognised.
 */
interface AppWithInternalPlugins extends App {
	internalPlugins?: {
		getPluginById?: (id: string) => {
			enabled?: boolean;
			instance?: {
				options?: {
					format?: string;
					folder?: string;
					template?: string;
					dateFormat?: string;
					timeFormat?: string;
				};
			};
		} | undefined;
	};
}

export interface DailyNotesConfig {
	format: string;
	/** Normalized folder path; `/` is the vault root. */
	folder: string;
	template: string;
}

function internalOptions(app: App, id: string) {
	const plugin = (app as AppWithInternalPlugins).internalPlugins?.getPluginById?.(id);
	return plugin?.enabled ? (plugin.instance?.options ?? {}) : null;
}

/** The Daily notes settings, or `null` if that core plugin is disabled. */
export function getDailyNotesConfig(app: App): DailyNotesConfig | null {
	const options = internalOptions(app, 'daily-notes');
	if (!options) return null;
	const folder = options.folder?.trim();
	return {
		format: options.format || 'YYYY-MM-DD',
		// Without a folder, Obsidian uses the default location for new notes.
		folder: folder ? normalizePath(folder) : app.fileManager.getNewFileParent('').path,
		template: options.template?.trim() ?? '',
	};
}

/** The date of a daily note, or `null` if the file is not one. */
export function getDailyNoteDate(app: App, file: TFile): GregorianDate | null {
	const config = getDailyNotesConfig(app);
	if (!config) return null;
	const name = dailyNoteName(file.path, config.folder);
	if (name === null) return null;

	const date = moment(name, config.format, true);
	if (!date.isValid()) return null;
	return { year: date.year(), month: date.month() + 1, day: date.date() };
}

function toMoment({ year, month, day }: GregorianDate) {
	return moment({ year, month: month - 1, date: day });
}

export function dailyNotePath(config: DailyNotesConfig, date: GregorianDate): string {
	return normalizePath(`${config.folder}/${toMoment(date).format(config.format).trim()}.md`);
}

/** Creates a daily note from the configured template. `{{date}}` is the note's date. */
export async function createDailyNote(app: App, config: DailyNotesConfig, date: GregorianDate): Promise<TFile> {
	const path = dailyNotePath(config, date);
	let content = '';
	if (config.template) {
		const template = app.metadataCache.getFirstLinkpathDest(normalizePath(config.template), '');
		if (!template) throw new Error(`Template not found: ${config.template}`);

		const options = internalOptions(app, 'templates');
		const now = moment();
		const noteTime = toMoment(date).hour(now.hour()).minute(now.minute()).second(now.second());
		const title = path.slice(path.lastIndexOf('/') + 1, -'.md'.length);
		content = fillTemplate(await app.vault.cachedRead(template), title, (variable, pattern) =>
			variable === 'date'
				? noteTime.format(pattern ?? (options?.dateFormat || 'YYYY-MM-DD'))
				: noteTime.format(pattern ?? (options?.timeFormat || 'HH:mm')),
		);
	}

	const parts = path.split('/').slice(0, -1);
	for (let depth = 1; depth <= parts.length; depth++) {
		const folder = parts.slice(0, depth).join('/');
		if (!app.vault.getFolderByPath(folder)) await app.vault.createFolder(folder);
	}
	return app.vault.create(path, content);
}
