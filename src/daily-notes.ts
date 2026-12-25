import { App, moment, normalizePath, TFile } from 'obsidian';
import { dailyNoteName, isSafeNotePath } from './daily-path';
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

/** The options of an enabled core plugin, keeping only the text values. */
function internalOptions(app: App, id: string): Record<string, string | undefined> | null {
	try {
		const plugin = (app as AppWithInternalPlugins).internalPlugins?.getPluginById?.(id);
		if (!plugin?.enabled) return null;
		const entries = Object.entries(plugin.instance?.options ?? {});
		return Object.fromEntries(entries.filter(([, value]) => typeof value === 'string'));
	} catch (error) {
		// The internal API changed: behave as if the plugin were disabled.
		console.error(error);
		return null;
	}
}

/** The Daily notes settings, or `null` if they are not available. */
export function getDailyNotesConfig(app: App): DailyNotesConfig | null {
	const options = internalOptions(app, 'daily-notes');
	if (!options) return null;
	const folder = options.folder?.trim();
	try {
		return {
			format: options.format || 'YYYY-MM-DD',
			// Without a folder, Obsidian uses the default location for new notes.
			folder: folder ? normalizePath(folder) : app.fileManager.getNewFileParent('').path,
			template: options.template?.trim() ?? '',
		};
	} catch (error) {
		console.error(error);
		return null;
	}
}

/** The date of a daily note, or `null` if the file is not one. */
export function getDailyNoteDate(app: App, file: TFile): GregorianDate | null {
	const config = getDailyNotesConfig(app);
	if (!config) return null;
	const name = dailyNoteName(file.path, config.folder);
	if (name === null) return null;

	const date = moment(name, config.format, true);
	// Years outside this range cannot be converted.
	if (!date.isValid() || date.year() < 1 || date.year() > 9999) return null;
	return { year: date.year(), month: date.month() + 1, day: date.date() };
}

function toMoment({ year, month, day }: GregorianDate) {
	return moment({ year, month: month - 1, date: day });
}

/** Where the daily note of a date goes, or `null` if the settings give an unsafe path. */
export function dailyNotePath(config: DailyNotesConfig, date: GregorianDate): string | null {
	const name = toMoment(date).format(config.format).trim();
	const path = normalizePath(`${config.folder}/${name}.md`);
	return isSafeNotePath(path) ? path : null;
}

/** Notes being created, so that repeated requests create each one only once. */
const pending = new Map<string, Promise<TFile>>();

/**
 * Returns the daily note of a date, creating it from the configured template if
 * it does not exist. An existing note is never written to.
 */
export function createDailyNote(app: App, config: DailyNotesConfig, date: GregorianDate): Promise<TFile> {
	const path = dailyNotePath(config, date);
	if (path === null) return Promise.reject(new Error('Unsafe daily note path'));
	let creation = pending.get(path);
	if (!creation) {
		creation = writeNote(app, config, date, path).finally(() => pending.delete(path));
		pending.set(path, creation);
	}
	return creation;
}

/** `{{date}}` in the template is the note's date. */
async function writeNote(app: App, config: DailyNotesConfig, date: GregorianDate, path: string): Promise<TFile> {
	const existing = app.vault.getFileByPath(path);
	if (existing) return existing;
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
		if (app.vault.getFolderByPath(folder)) continue;
		try {
			await app.vault.createFolder(folder);
		} catch (error) {
			// Someone else may have created it meanwhile.
			if (!app.vault.getFolderByPath(folder)) throw error;
		}
	}
	try {
		// `create` refuses to overwrite.
		return await app.vault.create(path, content);
	} catch (error) {
		const created = app.vault.getFileByPath(path);
		if (created) return created;
		throw error;
	}
}
