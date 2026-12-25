import { ItemView, Notice, Platform, setIcon, WorkspaceLeaf } from 'obsidian';
import { dayKey, followToday, IfcMonth, monthDays, monthOf, moveByKey, shiftMonth, today, yearProgress } from './calendar';
import { confirmCreate } from './confirm-modal';
import { createDailyNote, dailyNotePath, DailyNotesConfig, getDailyNotesConfig } from './daily-notes';
import { GregorianDate, toIfc } from './ifc';
import type IfcDatePlugin from './main';

export const CALENDAR_VIEW = 'ifc-calendar';

export class CalendarView extends ItemView {
	private now = today();
	private shown: IfcMonth = monthOf(toIfc(this.now));
	private selected: GregorianDate | null = null;
	/** What is on screen, to avoid rebuilding (and losing clicks) for nothing. */
	private signature = '';

	constructor(leaf: WorkspaceLeaf, private readonly plugin: IfcDatePlugin) {
		super(leaf);
		this.navigation = false;
	}

	getViewType(): string {
		return CALENDAR_VIEW;
	}

	getDisplayText(): string {
		return this.plugin.strings.panelTitle;
	}

	getIcon(): string {
		return 'calendar-range';
	}

	async onOpen(): Promise<void> {
		this.signature = '';
		this.render();
	}

	/** Shows the month of a date, selects it and moves focus to it. */
	show(date: GregorianDate): void {
		this.select(date);
		this.focus(dayKey(date));
	}

	/** Called periodically: moves on when the local day changes. */
	tick(): void {
		const now = today();
		if (dayKey(now) === dayKey(this.now)) return;
		this.shown = followToday(this.shown, this.now, now);
		this.now = now;
		this.render();
	}

	render(): void {
		const config = getDailyNotesConfig(this.app);
		const { days, extra } = monthDays(this.shown);
		const notes = new Set(
			(extra ? [...days, extra] : days)
				.filter((date) => config && this.app.vault.getFileByPath(dailyNotePath(config, date)))
				.map(dayKey),
		);
		const selected = this.selected && dayKey(this.selected);
		const signature = JSON.stringify([dayKey(this.now), this.shown, selected, [...notes]]);
		if (signature === this.signature) return;
		this.signature = signature;

		const root = this.contentEl;
		const focused = root.contains(root.doc.activeElement)
			? (root.doc.activeElement as HTMLElement).dataset.focus
			: undefined;
		root.empty();
		root.addClass('ifc-panel');
		const body = root.createDiv({ cls: 'ifc-body' });
		this.renderToday(body);
		this.renderNav(body, days);
		this.renderGrid(body, days, extra, notes);
		if (focused) this.focus(focused);
	}

	private focus(key: string): void {
		this.contentEl.querySelector<HTMLElement>(`[data-focus="${key}"]`)?.focus();
	}

	private select(date: GregorianDate): void {
		this.selected = date;
		this.shown = monthOf(toIfc(date));
		this.render();
	}

	private fullGregorian({ year, month, day }: GregorianDate): string {
		const { strings } = this.plugin;
		// The IFC month list without Sol is the Gregorian one.
		const months = strings.months.filter((_, index) => index !== 6);
		return strings.fullDate(day, months[month - 1] ?? '', year);
	}

	private shortGregorian({ month, day }: GregorianDate): string {
		const { strings } = this.plugin;
		const months = strings.shortMonths.filter((_, index) => index !== 6);
		return strings.dayMonth(day, months[month - 1] ?? '');
	}

	/** Weekday (if any) and name of a date in the IFC. */
	private describe(date: GregorianDate): { weekday: string; name: string } {
		const { strings } = this.plugin;
		const ifc = toIfc(date);
		if (ifc.kind !== 'day') {
			const label = ifc.kind === 'leap-day' ? strings.leapDay : strings.yearDay;
			return { weekday: '', name: `${label} ${ifc.year}` };
		}
		return {
			weekday: strings.weekdays[ifc.weekday] ?? '',
			name: strings.fullDate(ifc.day, strings.months[ifc.month - 1] ?? '', ifc.year),
		};
	}

	private renderToday(parent: HTMLElement): void {
		const { strings } = this.plugin;
		const { weekday, name } = this.describe(this.now);
		const header = parent.createDiv({ cls: 'ifc-today' });
		header.createDiv({ cls: 'ifc-eyebrow', text: weekday ? `IFC · ${weekday}` : 'IFC' });
		header.createDiv({ cls: 'ifc-today-date', text: name });
		const real = strings.weekdays[new Date(this.now.year, this.now.month - 1, this.now.day).getDay()] ?? '';
		header.createDiv({
			cls: 'ifc-muted',
			text: strings.gregorian(`${real}, ${this.fullGregorian(this.now)}`),
		});

		const { day, total, percent } = yearProgress(this.now);
		const bar = header.createDiv({
			cls: 'ifc-progress',
			attr: {
				role: 'progressbar',
				'aria-label': strings.yearProgress,
				'aria-valuemin': '0',
				'aria-valuemax': '100',
				'aria-valuenow': String(percent),
			},
		});
		bar.createDiv({ cls: 'ifc-progress-fill' }).setCssProps({ '--ifc-progress': `${percent}%` });
		const legend = header.createDiv({ cls: 'ifc-progress-legend ifc-muted' });
		legend.createSpan({ text: strings.percent(percent) });
		legend.createSpan({ text: strings.dayOfTotal(day, total) });
	}

	private renderNav(parent: HTMLElement, days: GregorianDate[]): void {
		const { strings } = this.plugin;
		const nav = parent.createDiv({ cls: 'ifc-nav' });
		const title = nav.createDiv({ cls: 'ifc-title', attr: { 'aria-live': 'polite' } });
		title.createDiv({ cls: 'ifc-month', text: `${strings.months[this.shown.month - 1] ?? ''} ${this.shown.year}` });
		const first = days[0];
		const last = days[days.length - 1];
		if (first && last) {
			title.createDiv({ cls: 'ifc-muted', text: `${this.shortGregorian(first)} – ${this.shortGregorian(last)}` });
		}

		const buttons = nav.createDiv({ cls: 'ifc-buttons' });
		const button = (key: string, label: string, onClick: () => void) => {
			const element = buttons.createEl('button', { cls: 'clickable-icon', attr: { 'data-focus': key } });
			element.addEventListener('click', onClick);
			return { element, label };
		};
		const move = (delta: number) => {
			this.shown = shiftMonth(this.shown, delta);
			this.render();
		};
		const previous = button('previous', strings.previousMonth, () => move(-1));
		setIcon(previous.element, 'chevron-left');
		previous.element.setAttr('aria-label', previous.label);
		const current = button('today', strings.today, () => {
			this.selected = null;
			this.shown = monthOf(toIfc(this.now));
			this.render();
		});
		current.element.setText(current.label);
		const next = button('next', strings.nextMonth, () => move(1));
		setIcon(next.element, 'chevron-right');
		next.element.setAttr('aria-label', next.label);
	}

	private renderGrid(parent: HTMLElement, days: GregorianDate[], extra: GregorianDate | null, notes: Set<string>): void {
		const { strings } = this.plugin;
		const grid = parent.createDiv({
			cls: 'ifc-grid',
			attr: { role: 'grid', 'aria-label': `${strings.months[this.shown.month - 1] ?? ''} ${this.shown.year}` },
		});
		const header = grid.createDiv({ cls: 'ifc-week', attr: { role: 'row' } });
		strings.shortWeekdays.forEach((short, index) => {
			header.createDiv({
				cls: 'ifc-weekday',
				text: short,
				attr: { role: 'columnheader', 'aria-label': strings.weekdays[index] ?? short },
			});
		});

		// Only one day is in the tab order; arrows reach the rest.
		const keys = [...days, ...(extra ? [extra] : [])].map(dayKey);
		const preferred = [this.selected, this.now].map((date) => date && dayKey(date));
		const tabStop = preferred.find((key) => key && keys.includes(key)) ?? keys[0];

		for (let week = 0; week < 4; week++) {
			const row = grid.createDiv({ cls: 'ifc-week', attr: { role: 'row' } });
			days.slice(week * 7, week * 7 + 7).forEach((date) => this.renderDay(row, date, notes, tabStop));
		}
		if (extra) this.renderDay(grid.createDiv({ cls: 'ifc-extra', attr: { role: 'row' } }), extra, notes, tabStop);
	}

	private renderDay(row: HTMLElement, date: GregorianDate, notes: Set<string>, tabStop: string | undefined): void {
		const { strings } = this.plugin;
		const ifc = toIfc(date);
		const key = dayKey(date);
		const isToday = key === dayKey(this.now);
		const isSelected = this.selected !== null && key === dayKey(this.selected);
		const { weekday, name } = this.describe(date);
		const label = [
			weekday ? `${weekday}, ${name}` : name,
			strings.gregorian(this.fullGregorian(date)),
			isToday ? strings.today : '',
			notes.has(key) ? strings.hasNote : '',
		];

		const cell = row.createDiv({
			cls: 'ifc-cell',
			attr: { role: 'gridcell', 'aria-selected': String(isSelected) },
		});
		if (ifc.kind !== 'day') cell.setAttr('aria-colspan', '7');
		const button = cell.createEl('button', {
			cls: 'ifc-day',
			attr: {
				'data-focus': key,
				'aria-label': label.filter(Boolean).join(', '),
				tabindex: key === tabStop ? '0' : '-1',
			},
		});
		button.toggleClass('is-today', isToday);
		button.toggleClass('is-selected', isSelected);
		if (isToday) button.setAttr('aria-current', 'date');

		if (ifc.kind === 'day') {
			button.createSpan({ cls: 'ifc-day-number', text: String(ifc.day) });
			button.createSpan({ cls: 'ifc-day-gregorian', text: String(date.day) });
		} else {
			button.createSpan({ cls: 'ifc-day-number', text: ifc.kind === 'leap-day' ? strings.leapDay : strings.yearDay });
			button.createSpan({ cls: 'ifc-day-gregorian', text: this.shortGregorian(date) });
		}
		button.createSpan({ cls: 'ifc-dot' }).toggleClass('is-empty', !notes.has(key));

		button.addEventListener('click', () => void this.openDay(date));
		button.addEventListener('keydown', (event) => {
			if (event.altKey || event.ctrlKey || event.metaKey) return;
			// Stay within the years the conversion supports.
			const target = date.year > 1 && date.year < 9999 ? moveByKey(date, event.key) : null;
			if (!target) return;
			event.preventDefault();
			event.stopPropagation();
			// Moving focus does not select or open anything.
			this.shown = monthOf(toIfc(target));
			this.render();
			this.contentEl.querySelectorAll<HTMLElement>('.ifc-day').forEach((day) => (day.tabIndex = -1));
			const next = this.contentEl.querySelector<HTMLElement>(`[data-focus="${dayKey(target)}"]`);
			if (next) {
				next.tabIndex = 0;
				next.focus();
			}
		});
	}

	private async openDay(date: GregorianDate): Promise<void> {
		this.select(date);
		const { strings } = this.plugin;
		const config = getDailyNotesConfig(this.app);
		if (!config) {
			new Notice(strings.dailyNotesDisabled);
			return;
		}
		const file = this.app.vault.getFileByPath(dailyNotePath(config, date)) ?? (await this.confirmAndCreate(config, date));
		if (!file) return;
		await this.app.workspace.getLeaf(false).openFile(file);
		if (Platform.isMobile) this.app.workspace.rightSplit.collapse();
	}

	private async confirmAndCreate(config: DailyNotesConfig, date: GregorianDate) {
		const { strings } = this.plugin;
		const path = dailyNotePath(config, date);
		if (!(await confirmCreate(this.app, strings, path))) return null;
		try {
			// It may have appeared while the dialog was open.
			const file = this.app.vault.getFileByPath(path) ?? (await createDailyNote(this.app, config, date));
			this.render();
			return file;
		} catch (error) {
			console.error(error);
			new Notice(strings.createFailed);
			return null;
		}
	}
}
