import { getLanguage, MarkdownView, Plugin } from 'obsidian';
import { getDailyNoteDate } from './daily-notes';
import { formatIfc, getStrings, Strings } from './i18n';
import { fromLocalDate, GregorianDate, toIfc } from './ifc';
import { DEFAULT_SETTINGS, IfcDateSettings, IfcDateSettingTab } from './settings';

const DATE_CLASS = 'ifc-date';

export default class IfcDatePlugin extends Plugin {
	settings: IfcDateSettings = { ...DEFAULT_SETTINGS };
	strings: Strings = getStrings('en');

	async onload(): Promise<void> {
		this.strings = getStrings(getLanguage());
		Object.assign(this.settings, (await this.loadData()) as Partial<IfcDateSettings> | null);
		this.addSettingTab(new IfcDateSettingTab(this.app, this));

		this.addCommand({
			id: 'insert-date',
			name: this.strings.insertCommand,
			editorCallback: (editor, context) => {
				const noteDate = context.file && getDailyNoteDate(this.app, context.file);
				editor.replaceSelection(this.format(noteDate ?? fromLocalDate(new Date())));
			},
		});

		const refresh = () => this.refresh();
		this.registerEvent(this.app.workspace.on('file-open', refresh));
		this.registerEvent(this.app.workspace.on('layout-change', refresh));
		this.registerEvent(this.app.workspace.on('active-leaf-change', refresh));
		this.registerEvent(this.app.vault.on('rename', refresh));
		this.app.workspace.onLayoutReady(refresh);
		this.register(() => this.forEachMarkdownView((view) => this.render(view, null)));
	}

	/** Brings the date under the title up to date in every open note. */
	refresh(): void {
		this.forEachMarkdownView((view) => {
			const date = this.settings.showDate && view.file ? getDailyNoteDate(this.app, view.file) : null;
			this.render(view, date ? this.format(date) : null);
		});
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
	private render(view: MarkdownView, text: string | null): void {
		view.contentEl.querySelectorAll(`.${DATE_CLASS}`).forEach((element) => element.remove());
		if (text === null) return;
		// Editing and reading modes each have their own inline title.
		view.contentEl.querySelectorAll('.inline-title').forEach((title) => {
			const element = title.parentElement?.createDiv({ cls: DATE_CLASS, text });
			if (element) title.after(element);
		});
	}
}
