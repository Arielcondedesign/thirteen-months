/** Pure calendar logic behind the side panel. No Obsidian, no time zones. */
import { fromLocalDate, GregorianDate, IfcDate, toGregorian, toIfc } from './ifc';

export interface IfcMonth {
	year: number;
	/** 1 to 13. */
	month: number;
}

const MS_PER_DAY = 86_400_000;

function toTime({ year, month, day }: GregorianDate): number {
	return new Date(0).setUTCFullYear(year, month - 1, day);
}

export function addDays(date: GregorianDate, days: number): GregorianDate {
	const result = new Date(toTime(date) + days * MS_PER_DAY);
	return { year: result.getUTCFullYear(), month: result.getUTCMonth() + 1, day: result.getUTCDate() };
}

/** `YYYY-MM-DD`, used to compare days. */
export function dayKey({ year, month, day }: GregorianDate): string {
	const pad = (value: number, length: number) => String(value).padStart(length, '0');
	return `${pad(year, 4)}-${pad(month, 2)}-${pad(day, 2)}`;
}

export function yearProgress(date: GregorianDate): { day: number; total: number; percent: number } {
	const start = toTime({ year: date.year, month: 1, day: 1 });
	const day = (toTime(date) - start) / MS_PER_DAY + 1;
	const total = (toTime({ year: date.year, month: 12, day: 31 }) - start) / MS_PER_DAY + 1;
	return { day, total, percent: Math.round((day / total) * 100) };
}

/** Calendar days from one date to another. Computed in UTC, so DST cannot shift it. */
export function daysBetween(from: GregorianDate, to: GregorianDate): number {
	return (toTime(to) - toTime(from)) / MS_PER_DAY;
}

/** Everything the panel header says about the selected day (today if none). */
export function summarize(now: GregorianDate, selected: GregorianDate | null) {
	const date = selected ?? now;
	const progress = yearProgress(date);
	const current = yearProgress(now);
	return {
		date,
		...progress,
		/** Days from today: negative in the past. */
		distance: daysBetween(now, date),
		/** Exact positions in the bar, from 0 to 100. Today is only marked in its own year. */
		fill: (progress.day / progress.total) * 100,
		todayMark: now.year === date.year ? (current.day / current.total) * 100 : null,
	};
}

/** The month a date is listed under: Leap Day goes with June, Year Day with December. */
export function monthOf(date: IfcDate): IfcMonth {
	if (date.kind === 'day') return { year: date.year, month: date.month };
	return { year: date.year, month: date.kind === 'leap-day' ? 6 : 13 };
}

export function shiftMonth({ year, month }: IfcMonth, delta: number): IfcMonth {
	const index = year * 13 + (month - 1) + delta;
	return { year: Math.floor(index / 13), month: (index % 13) + 1 };
}

/** The 28 days of a month, plus the day outside the week that follows it, if any. */
export function monthDays({ year, month }: IfcMonth): { days: GregorianDate[]; extra: GregorianDate | null } {
	const first = toGregorian({ kind: 'day', year, month, day: 1, weekday: 0 });
	const days = Array.from({ length: 28 }, (_, index) => addDays(first, index));
	const next = addDays(first, 28);
	const kind = toIfc(next).kind;
	return { days, extra: kind === 'day' ? null : next };
}

/**
 * Where keyboard focus goes. Up and down keep the weekday column, stopping on
 * Leap Day or Year Day when one lies in between. Returns `null` for other keys.
 */
export function moveByKey(date: GregorianDate, key: string): GregorianDate | null {
	const ifc = toIfc(date);
	if (key === 'ArrowLeft') return addDays(date, -1);
	if (key === 'ArrowRight') return addDays(date, 1);
	if (key === 'ArrowUp' || key === 'ArrowDown') {
		const step = key === 'ArrowUp' ? -1 : 1;
		if (ifc.kind !== 'day') return addDays(date, step);
		for (let distance = 1; distance <= 8; distance++) {
			const candidate = addDays(date, distance * step);
			const target = toIfc(candidate);
			if (target.kind !== 'day' || target.weekday === ifc.weekday) return candidate;
		}
	}
	if ((key === 'Home' || key === 'End') && ifc.kind === 'day') {
		return addDays(date, key === 'Home' ? -ifc.weekday : 6 - ifc.weekday);
	}
	if (key === 'PageUp' || key === 'PageDown') {
		const month = shiftMonth(monthOf(ifc), key === 'PageUp' ? -1 : 1);
		const day = ifc.kind === 'day' ? ifc.day : 28;
		return toGregorian({ kind: 'day', ...month, day, weekday: (day - 1) % 7 });
	}
	return null;
}

export function today(): GregorianDate {
	return fromLocalDate(new Date());
}

/**
 * The panel after the day changes: one that was on today follows it, one the
 * user browsed or selected elsewhere stays put.
 */
export function followToday(
	shown: IfcMonth,
	selected: GregorianDate | null,
	before: GregorianDate,
	after: GregorianDate,
): { shown: IfcMonth; selected: GregorianDate | null } {
	const wasSelected = selected !== null && dayKey(selected) === dayKey(before);
	if (selected !== null && !wasSelected) return { shown, selected };
	const previous = monthOf(toIfc(before));
	const wasCurrent = shown.year === previous.year && shown.month === previous.month;
	return {
		shown: wasCurrent ? monthOf(toIfc(after)) : shown,
		selected: wasSelected ? after : null,
	};
}
