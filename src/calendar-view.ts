import { displayTooltip, ItemView, Notice, Platform, setIcon, setTooltip, TFile, WorkspaceLeaf } from 'obsidian';
import { dayKey, followToday, IfcMonth, monthDays, monthOf, moveByKey, shiftMonth, summarize, today, yearProgress } from './calendar';
import { createDailyNote, dailyNotePath, DailyNotesConfig, getDailyNoteDate, getDailyNotesConfig } from './daily-notes';
import { GregorianDate, toIfc } from './ifc';
import type IfcDatePlugin from './main';
import { isMirrored, litPath, MoonPhase, moonPhaseOn } from './moon';

export const CALENDAR_VIEW = 'ifc-calendar';

/** Obsidian closes a tooltip on `pointerout`; losing focus or being removed is not enough. It expects a MouseEvent. */
function hideTooltip(element: Element): void {
	element.dispatchEvent(new MouseEvent('pointerout', { bubbles: true, relatedTarget: element.doc.body }));
}

/** Decorative: the phase is always also written out for screen readers. */
function moonIcon(parent: HTMLElement, phase: MoonPhase, mirrored: boolean): void {
	const icon = parent.createSvg('svg', { cls: 'ifc-moon-icon', attr: { viewBox: '-10 -10 20 20', 'aria-hidden': 'true' } });
	icon.createSvg('circle', { cls: 'ifc-moon-disc', attr: { r: '9' } });
	const path = litPath(phase);
	if (!path) return;
	const lit = icon.createSvg('path', { cls: 'ifc-moon-lit', attr: { d: path } });
	if (mirrored) lit.setAttr('transform', 'scale(-1 1)');
}

/** Makes element ids unique across panels. */
let panels = 0;

export class CalendarView extends ItemView {
	private now = today();
	private shown: IfcMonth = monthOf(toIfc(this.now));
	private selected: GregorianDate | null = null;
	/** What is on screen, to avoid rebuilding (and losing clicks) for nothing. */
	private gridSignature = '';
	private headerSignature = '';
	private header!: HTMLElement;
	private action!: HTMLElement;
	private month!: HTMLElement;
	private readonly id = `ifc-panel-${++panels}`;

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
		const root = this.contentEl;
		root.empty();
		root.addClass('ifc-panel');
		const body = root.createDiv({ cls: 'ifc-body' });
		// These stay in place so that screen readers announce changes to the header.
		this.header = body.createDiv({ cls: 'ifc-summary', attr: { 'aria-live': 'polite', 'aria-atomic': 'true' } });
		this.action = body.createDiv({ cls: 'ifc-action' });
		this.month = body.createDiv({ cls: 'ifc-month-view' });
		this.gridSignature = '';
		this.headerSignature = '';

		const file = this.app.workspace.getActiveFile();
		const date = file && getDailyNoteDate(this.app, file);
		if (date) this.select(date);
		else this.render();
	}

	async onClose(): Promise<void> {
		this.hideTooltips();
	}

	private hideTooltips(): void {
		this.contentEl.querySelectorAll('.ifc-day').forEach(hideTooltip);
	}

	/** Selects a date and shows its month. */
	select(date: GregorianDate): void {
		this.selected = date;
		this.shown = monthOf(toIfc(date));
		this.render();
	}

	/** Selects a date and moves keyboard focus to it. */
	show(date: GregorianDate): void {
		this.select(date);
		this.focus(dayKey(date));
	}

	/** Called periodically: moves on when the local day changes. */
	tick(): void {
		const now = today();
		if (dayKey(now) === dayKey(this.now)) return;
		({ shown: this.shown, selected: this.selected } = followToday(this.shown, this.selected, this.now, now));
		this.now = now;
		this.render();
	}

	render(): void {
		// Not open yet: onOpen renders.
		if (!this.header) return;
		this.renderMonth();
		this.markSelected();
		this.renderHeader();
	}

	/** Rebuilds the month only when its contents change, so double clicks survive selection. */
	private renderMonth(): void {
		const config = getDailyNotesConfig(this.app);
		const { days, extra } = monthDays(this.shown);
		const notes = new Set(
			(extra ? [...days, extra] : days)
				.filter((date) => config && this.noteFile(config, date))
				.map(dayKey),
		);
		const { showGregorian, showMoon, hemisphere } = this.plugin.settings;
		const signature = JSON.stringify([dayKey(this.now), this.shown, [...notes], showGregorian, showMoon, hemisphere]);
		if (signature === this.gridSignature) return;
		this.gridSignature = signature;

		const root = this.month;
		const focused = root.contains(root.doc.activeElement)
			? (root.doc.activeElement as HTMLElement).dataset.focus
			: undefined;
		this.hideTooltips();
		root.empty();
		this.renderNav(root, days);
		this.renderGrid(root, days, extra, notes);
		if (focused) this.focus(focused);
	}

	private noteFile(config: DailyNotesConfig, date: GregorianDate): TFile | null {
		const path = dailyNotePath(config, date);
		return path === null ? null : this.app.vault.getFileByPath(path);
	}

	private markSelected(): void {
		const selected = this.selected && dayKey(this.selected);
		const buttons = Array.from(this.month.querySelectorAll<HTMLElement>('.ifc-day'));
		buttons.forEach((button) => {
			const isSelected = button.dataset.focus === selected;
			button.toggleClass('is-selected', isSelected);
			button.parentElement?.setAttr('aria-selected', String(isSelected));
		});
		// Only one day is in the tab order; arrows reach the rest.
		const stop =
			buttons.find((button) => button === button.doc.activeElement) ??
			buttons.find((button) => button.hasClass('is-selected')) ??
			buttons.find((button) => button.hasClass('is-today')) ??
			buttons[0];
		buttons.forEach((button) => (button.tabIndex = button === stop ? 0 : -1));
	}

	private focus(key: string): void {
		this.month.querySelector<HTMLElement>(`[data-focus="${key}"]`)?.focus();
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

	private renderHeader(): void {
		const { strings } = this.plugin;
		const summary = summarize(this.now, this.selected);
		const config = getDailyNotesConfig(this.app);
		const usable = config !== null && dailyNotePath(config, summary.date) !== null;
		const exists = config !== null && this.noteFile(config, summary.date) !== null;
		const { showMoon, hemisphere } = this.plugin.settings;
		const signature = JSON.stringify([summary, config !== null, usable, exists, showMoon, hemisphere]);
		if (signature === this.headerSignature) return;
		this.headerSignature = signature;

		const { date, day, total, percent, distance, fill, todayMark } = summary;
		const { weekday, name } = this.describe(date);
		const header = this.header;
		header.empty();
		header.createDiv({ cls: 'ifc-eyebrow', text: weekday ? `IFC · ${weekday}` : 'IFC' });
		header.createDiv({ cls: 'ifc-summary-date', text: name });
		const real = strings.weekdays[new Date(date.year, date.month - 1, date.day).getDay()] ?? '';
		header.createDiv({ cls: 'ifc-muted', text: strings.gregorian(`${real}, ${this.fullGregorian(date)}`) });
		header.createDiv({ cls: 'ifc-distance', text: strings.relativeDay(distance) });
		if (showMoon) {
			const phase = moonPhaseOn(date);
			const moon = header.createDiv({ cls: 'ifc-moon' });
			moonIcon(moon, phase, isMirrored(phase, hemisphere));
			moon.createSpan({ text: strings.moonPhases[phase] ?? '' });
		}

		const row = header.createDiv({ cls: 'ifc-progress-row' });
		const bar = row.createDiv({
			cls: 'ifc-progress',
			attr: {
				role: 'progressbar',
				'aria-label': strings.yearProgress,
				'aria-valuemin': '0',
				'aria-valuemax': '100',
				'aria-valuenow': String(percent),
			},
		});
		bar.createDiv({ cls: 'ifc-progress-track' })
			.createDiv({ cls: 'ifc-progress-fill' })
			.setCssProps({ '--ifc-progress': `${fill}%` });
		if (todayMark !== null) {
			bar.createDiv({ cls: 'ifc-progress-today' }).setCssProps({ '--ifc-today': `${todayMark}%` });
		}
		row.createDiv({ cls: 'ifc-percent', text: strings.percent(percent) });
		header.createDiv({ cls: 'ifc-muted', text: strings.dayOfTotal(day, total) });

		const hadFocus = this.action.contains(this.action.doc.activeElement);
		this.action.empty();
		if (!usable) {
			const text = config ? strings.invalidDailyNotes : strings.dailyNotesDisabled;
			this.action.createDiv({ cls: 'ifc-muted', text });
			return;
		}
		const button = this.action.createEl('button', { text: exists ? strings.openNote : strings.createNote });
		button.addEventListener('click', () => void this.openDay(date));
		if (hadFocus) button.focus();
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
			const month = shiftMonth(this.shown, delta);
			if (month.year < 1 || month.year > 9999) return;
			this.shown = month;
			this.render();
		};
		const previous = button('previous', strings.previousMonth, () => move(-1));
		setIcon(previous.element, 'chevron-left');
		previous.element.setAttr('aria-label', previous.label);
		const current = button('today', strings.today, () => {
			this.select(this.now);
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
		grid.toggleClass('is-compact', !this.plugin.settings.showGregorian);
		const header = grid.createDiv({ cls: 'ifc-week', attr: { role: 'row' } });
		strings.shortWeekdays.forEach((short, index) => {
			header.createDiv({
				cls: 'ifc-weekday',
				text: short,
				attr: { role: 'columnheader', 'aria-label': strings.weekdays[index] ?? short },
			});
		});

		for (let week = 0; week < 4; week++) {
			const row = grid.createDiv({ cls: 'ifc-week', attr: { role: 'row' } });
			days.slice(week * 7, week * 7 + 7).forEach((date) => this.renderDay(row, date, notes));
		}
		if (extra) this.renderDay(grid.createDiv({ cls: 'ifc-extra', attr: { role: 'row' } }), extra, notes);
	}

	private renderDay(row: HTMLElement, date: GregorianDate, notes: Set<string>): void {
		const { strings } = this.plugin;
		const ifc = toIfc(date);
		const key = dayKey(date);
		const isToday = key === dayKey(this.now);
		const { weekday, name } = this.describe(date);
		const { showGregorian, showMoon, hemisphere } = this.plugin.settings;
		// The grid only marks the four main phases, which have even numbers.
		const phase = showMoon ? moonPhaseOn(date) : null;
		const mainPhase = phase !== null && phase % 2 === 0 ? phase : null;
		const moonName = mainPhase === null ? '' : (strings.moonPhases[mainPhase] ?? '');
		const label = [
			weekday ? `${weekday}, ${name}` : name,
			strings.gregorian(this.fullGregorian(date)),
			isToday ? strings.today : '',
			notes.has(key) ? strings.hasNote : '',
			moonName,
			strings.ofYear(strings.percent(yearProgress(date).percent)),
		];

		const cell = row.createDiv({ cls: 'ifc-cell', attr: { role: 'gridcell' } });
		if (ifc.kind !== 'day') cell.setAttr('aria-colspan', '7');
		const button = cell.createEl('button', {
			cls: 'ifc-day',
			attr: {
				'data-focus': key,
				'aria-labelledby': `${this.id}-${key}`,
			},
		});
		button.toggleClass('is-today', isToday);
		if (isToday) button.setAttr('aria-current', 'date');

		if (ifc.kind === 'day') {
			button.createSpan({ cls: 'ifc-day-number', text: String(ifc.day) });
			// When hidden, the full Gregorian date is still in the accessible name.
			if (showGregorian) button.createSpan({ cls: 'ifc-day-gregorian', text: String(date.day) });
		} else {
			button.createSpan({ cls: 'ifc-day-number', text: ifc.kind === 'leap-day' ? strings.leapDay : strings.yearDay });
			button.createSpan({ cls: 'ifc-day-gregorian', text: this.shortGregorian(date) });
		}
		// With the moon on, every day keeps room for it so that rows stay level.
		const marks = showMoon ? button.createSpan({ cls: 'ifc-marks' }) : button;
		marks.createSpan({ cls: 'ifc-dot' }).toggleClass('is-empty', !notes.has(key));
		if (mainPhase !== null) moonIcon(marks, mainPhase, isMirrored(mainPhase, hemisphere));
		cell.createSpan({
			cls: 'ifc-hidden',
			text: label.filter(Boolean).join(', '),
			attr: { id: `${this.id}-${key}` },
		});

		// The tooltip uses aria-label; the accessible name comes from aria-labelledby.
		const tooltip = [strings.ofYear(strings.percent(yearProgress(date).percent)), moonName].filter(Boolean).join(' · ');
		setTooltip(button, tooltip);
		button.addEventListener('focus', () => {
			if (button.matches(':focus-visible')) displayTooltip(button, tooltip);
		});

		button.addEventListener('blur', () => hideTooltip(button));
		button.addEventListener('click', () => this.select(date));
		button.addEventListener('dblclick', () => void this.openDay(date));
		button.addEventListener('keydown', (event) => {
			if (event.altKey || event.ctrlKey || event.metaKey) return;
			if (event.key === 'Enter') {
				event.preventDefault();
				if (!event.repeat) void this.openDay(date);
				return;
			}
			// Stay within the years the conversion supports.
			const target = date.year > 1 && date.year < 9999 ? moveByKey(date, event.key) : null;
			if (!target) return;
			event.preventDefault();
			event.stopPropagation();
			// Moving focus does not select or open anything.
			this.shown = monthOf(toIfc(target));
			this.render();
			this.focus(dayKey(target));
			this.markSelected();
		});
	}

	/** Opens the day's note, creating it first if needed. */
	private async openDay(date: GregorianDate): Promise<void> {
		this.select(date);
		const { strings } = this.plugin;
		const config = getDailyNotesConfig(this.app);
		if (!config) {
			new Notice(strings.dailyNotesDisabled);
			return;
		}
		if (dailyNotePath(config, date) === null) {
			new Notice(strings.invalidDailyNotes);
			return;
		}
		try {
			const file = this.noteFile(config, date) ?? (await createDailyNote(this.app, config, date));
			await this.app.workspace.getLeaf(false).openFile(file);
		} catch (error) {
			console.error(error);
			new Notice(strings.createFailed);
			return;
		}
		this.render();
		if (Platform.isMobile) this.app.workspace.rightSplit.collapse();
	}
}
