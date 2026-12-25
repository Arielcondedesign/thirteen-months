import { getLanguage, MarkdownView, Plugin } from 'obsidian';
import { dayKey, today, yearProgress } from './calendar';
import { CALENDAR_VIEW, CalendarView } from './calendar-view';
import { getDailyNoteDate } from './daily-notes';
import { formatIfc, getStrings, Strings } from './i18n';
import { GregorianDate, toIfc } from './ifc';
import { IfcDateSettingTab } from './settings';
import { DEFAULT_SETTINGS, IfcDateSettings, sanitizeSettings } from './settings-data';

const DATE_CLASS = 'ifc-date';

export default class IfcDatePlugin extends Plugin {
	settings: IfcDateSettings = { ...DEFAULT_SETTINGS };
	strings: Strings = getStrings('en');

	async onload(): Promise<void> {
		this.strings = getStrings(getLanguage());
		try {
			this.settings = sanitizeSettings(await this.loadData());
		} catch (error) {
			// An unreadable data.json must not stop the plugin from loading.
			console.error(error);
		}
		let unloaded = false;
		this.register(() => (unloaded = true));
		this.addSettingTab(new IfcDateSettingTab(this.app, this));

		this.addCommand({
			id: 'insert-date',
			name: this.strings.insertCommand,
			editorCallback: (editor, context) => {
				const noteDate = context.file && getDailyNoteDate(this.app, context.file);
				editor.replaceSelection(this.format(noteDate ?? today()));
			},
		});

		this.registerView(CALENDAR_VIEW, (leaf) => new CalendarView(leaf, this));
		this.addRibbonIcon('calendar-range', this.strings.openCalendarCommand, () => void this.openCalendar());
		this.addCommand({
			id: 'open-calendar',
			name: this.strings.openCalendarCommand,
			callback: () => void this.openCalendar(),
		});
		// Checking often, rather than one timer for midnight, survives sleep and clock changes.
		this.registerInterval(window.setInterval(() => this.forEachCalendar((view) => view.tick()), 15_000));

		const refresh = () => this.refresh();
		this.registerEvent(
			this.app.workspace.on('file-open', (file) => {
				const date = file && getDailyNoteDate(this.app, file);
				if (date) this.forEachCalendar((view) => view.select(date));
				this.refresh();
			}),
		);
		this.registerEvent(this.app.workspace.on('layout-change', refresh));
		this.registerEvent(this.app.workspace.on('active-leaf-change', refresh));
		this.app.workspace.onLayoutReady(() => {
			// This callback cannot be cancelled if the plugin is disabled during startup.
			if (unloaded) return;
			// Registered late: Obsidian fires `create` for every file while loading.
			this.registerEvent(this.app.vault.on('create', refresh));
			this.registerEvent(this.app.vault.on('delete', refresh));
			this.registerEvent(this.app.vault.on('rename', refresh));
			refresh();
		});
		this.register(() => this.forEachMarkdownView((view) => this.render(view, null)));
	}

	/** Brings the calendar and the date under each title up to date. */
	refresh(): void {
		this.forEachCalendar((view) => view.render());
		this.forEachMarkdownView((view) => {
			const date = this.settings.showDate && view.file ? getDailyNoteDate(this.app, view.file) : null;
			this.render(view, date);
		});
	}

	/** Opens the side panel, on the month of `date` if given. */
	async openCalendar(date?: GregorianDate): Promise<void> {
		const leaf = await this.app.workspace.ensureSideLeaf(CALENDAR_VIEW, 'right', { active: true, reveal: true });
		await leaf.loadIfDeferred();
		if (date && leaf.view instanceof CalendarView) leaf.view.show(date);
	}

	private forEachCalendar(callback: (view: CalendarView) => void): void {
		for (const leaf of this.app.workspace.getLeavesOfType(CALENDAR_VIEW)) {
			if (leaf.view instanceof CalendarView) callback(leaf.view);
		}
	}

	private format(date: GregorianDate): string {
		return formatIfc(toIfc(date), this.settings.format, this.strings);
	}

	private forEachMarkdownView(callback: (view: MarkdownView) => void): void {
		for (const leaf of this.app.workspace.getLeavesOfType('markdown')) {
			// Deferred tabs are not MarkdownViews yet; layout-change fires when they load.
			if (leaf.view instanceof MarkdownView) callback(leaf.view);
		}
	}

	/** Only touches the DOM: the note's file is never modified. */
	private render(view: MarkdownView, date: GregorianDate | null): void {
		let text = '';
		let key = '';
		if (date) {
			text = this.format(date);
			if (this.settings.showProgress) {
				const percent = this.strings.percent(yearProgress(date).percent);
				text += ` · ${this.strings.ofYear(percent)}`;
			}
			key = `${dayKey(date)} ${text}`;
		}

		// Editing and reading modes each have their own inline title.
		const titles = date ? Array.from(view.contentEl.querySelectorAll('.inline-title')) : [];
		const existing = Array.from(view.contentEl.querySelectorAll<HTMLElement>(`.${DATE_CLASS}`));
		// Keep what is already right: replacing it mid-click would lose the click.
		if (existing.length === titles.length && existing.every((element) => element.dataset.key === key)) return;

		existing.forEach((element) => element.remove());
		if (!date) return;
		titles.forEach((title) => {
			const element = title.parentElement?.createEl('button', {
				cls: DATE_CLASS,
				text,
				attr: { 'data-key': key, 'aria-label': `${text}. ${this.strings.openCalendar}` },
			});
			if (!element) return;
			element.addEventListener('click', () => void this.openCalendar(date));
			title.after(element);
		});
	}
}
