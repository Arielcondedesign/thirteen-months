import { readdirSync, readFileSync } from 'node:fs';
import type { App } from 'obsidian';
import { describe, expect, it } from 'vitest';
import { createDailyNote, dailyNotePath, getDailyNoteDate, getDailyNotesConfig } from '../src/daily-notes';
import { isSafeNotePath } from '../src/daily-path';
import { DEFAULT_SETTINGS, sanitizeSettings } from '../src/settings-data';

const source = readdirSync('src').map((name) => readFileSync(`src/${name}`, 'utf8')).join('\n');

describe('source code', () => {
	it.each([
		['HTML injection', /innerHTML|outerHTML|insertAdjacentHTML|createContextualFragment|DOMParser/],
		['code evaluation', /\beval\s*\(|new Function|\bFunction\(|set(Timeout|Interval)\(\s*['"`]/],
		['network access', /\bfetch\s*\(|requestUrl|XMLHttpRequest|WebSocket|sendBeacon|EventSource|https?:\/\//],
		['file system access', /from ['"](node:)?(fs|path|child_process|electron)['"]|require\s*\(|\.adapter\b/],
		['overwriting files', /vault\.(modify|process|append|delete|trash)|fileManager\.(trashFile|processFrontMatter)/],
	])('has no %s', (_, pattern) => {
		expect(source).not.toMatch(pattern);
	});
});

/** A vault in memory that, like Obsidian, refuses to create over an existing file. */
function fakeApp(options: unknown, files: Record<string, string> = {}) {
	const vault = new Map(Object.entries(files));
	const folders = new Set<string>();
	const writes: string[] = [];
	const file = (path: string) => (vault.has(path) ? { path } : null);
	const app = {
		internalPlugins: {
			getPluginById: (id: string) => (id === 'daily-notes' ? { enabled: true, instance: { options } } : undefined),
		},
		fileManager: { getNewFileParent: () => ({ path: '/' }) },
		metadataCache: { getFirstLinkpathDest: (path: string) => file(`${path}.md`) },
		vault: {
			getFileByPath: file,
			getFolderByPath: (path: string) => (folders.has(path) ? { path } : null),
			createFolder: async (path: string) => {
				if (folders.has(path)) throw new Error('Folder already exists.');
				folders.add(path);
			},
			cachedRead: async ({ path }: { path: string }) => vault.get(path) ?? '',
			create: async (path: string, content: string) => {
				await Promise.resolve();
				if (vault.has(path)) throw new Error('File already exists.');
				vault.set(path, content);
				writes.push(path);
				return { path };
			},
		},
	};
	return { app: app as unknown as App, vault, folders, writes };
}

const date = { year: 2026, month: 12, day: 25 };

describe('paths outside the vault', () => {
	it.each([
		{ folder: '..' },
		{ folder: '../outside' },
		{ folder: 'a/../../b' },
		{ folder: '..\\outside' },
		{ folder: '.obsidian/plugins/ifc-date' },
		{ format: '[../]YYYY-MM-DD' },
		{ format: '[..\\..\\]YYYY' },
		{ format: 'YYYY/[..]/[..]/[..]/DD' },
		{ format: '[.hidden]' },
	])('are refused and nothing is written: %o', async (options) => {
		const { app, writes, folders } = fakeApp(options);
		const config = getDailyNotesConfig(app)!;
		expect(dailyNotePath(config, date)).toBeNull();
		await expect(createDailyNote(app, config, date)).rejects.toThrow('Unsafe');
		expect([writes, [...folders]]).toEqual([[], []]);
	});

	it('treats a leading slash as the vault root', () => {
		const { app } = fakeApp({ folder: '/etc' });
		expect(dailyNotePath(getDailyNotesConfig(app)!, date)).toBe('etc/2026-12-25.md');
	});

	it('accepts ordinary names with dots and spaces', () => {
		expect(isSafeNotePath('Journal 2.0/25.12.2026.md')).toBe(true);
	});
});

describe('existing notes', () => {
	it('are returned untouched', async () => {
		const { app, vault, writes } = fakeApp({ template: 'tpl' }, { '2026-12-25.md': 'mine', 'tpl.md': 'new' });
		await createDailyNote(app, getDailyNotesConfig(app)!, date);
		expect([vault.get('2026-12-25.md'), writes]).toEqual(['mine', []]);
	});

	it('are created once by simultaneous requests', async () => {
		const { app, writes } = fakeApp({ folder: 'Journal', format: 'YYYY/MM-DD' });
		const config = getDailyNotesConfig(app)!;
		const [first, second] = await Promise.all([createDailyNote(app, config, date), createDailyNote(app, config, date)]);
		expect([first.path, second.path, writes]).toEqual(['Journal/2026/12-25.md', 'Journal/2026/12-25.md', ['Journal/2026/12-25.md']]);
	});

	it('are not overwritten if one appears while creating', async () => {
		const { app, vault } = fakeApp({ template: 'tpl' }, { 'tpl.md': 'template' });
		app.vault.cachedRead = async () => {
			vault.set('2026-12-25.md', 'synced meanwhile');
			return 'template';
		};
		await createDailyNote(app, getDailyNotesConfig(app)!, date);
		expect(vault.get('2026-12-25.md')).toBe('synced meanwhile');
	});

	it('is not created when the template is missing', async () => {
		const { app, writes } = fakeApp({ template: 'gone' });
		await expect(createDailyNote(app, getDailyNotesConfig(app)!, date)).rejects.toThrow('Template');
		expect(writes).toEqual([]);
	});
});

describe('broken or changed settings', () => {
	const broken: [string, unknown][] = [
		['no internal plugins', {}],
		['no getPluginById', { internalPlugins: {} }],
		['a throwing API', { internalPlugins: { getPluginById: () => { throw new Error('changed'); } } }],
		['no plugin', { internalPlugins: { getPluginById: () => undefined } }],
	];
	it.each(broken)('copes with %s', (_, app) => {
		expect(getDailyNotesConfig(app as App)).toBeNull();
		expect(getDailyNoteDate(app as App, { path: '2026-12-25.md' } as never)).toBeNull();
	});

	it.each([undefined, null, 'text', { format: 5, folder: {}, template: [] }])('falls back to defaults for %o', (options) => {
		const { app } = fakeApp(options);
		expect(getDailyNotesConfig(app)).toEqual({ format: 'YYYY-MM-DD', folder: '/', template: '' });
	});

	it('ignores dates that cannot be converted', () => {
		const { app } = fakeApp({});
		expect(getDailyNoteDate(app, { path: '0000-01-01.md' } as never)).toBeNull();
	});

	it.each([null, 'oops', 7, [], { showDate: 'no', format: 'huge', showProgress: 0 }])('repairs saved data %o', (data) => {
		expect(sanitizeSettings(data)).toEqual(DEFAULT_SETTINGS);
	});

	it('hides Gregorian days for data saved before the setting existed', () => {
		const saved = { showDate: true, format: 'long', showProgress: true, showMoon: true, hemisphere: 'north' };
		expect(sanitizeSettings(saved)).toEqual({ ...saved, showGregorian: false });
	});

	it('keeps valid saved data', () => {
		const saved = { showDate: false, format: 'short', showProgress: false, showGregorian: true, showMoon: true, hemisphere: 'south' };
		expect(sanitizeSettings(saved)).toEqual(saved);
	});
});
