import { describe, expect, it } from 'vitest';
import { dayKey, followToday, monthDays, monthOf, moveByKey, shiftMonth, summarize, yearProgress } from '../src/calendar';
import { GregorianDate, toIfc } from '../src/ifc';
import { formatIfc, getStrings } from '../src/i18n';
import { fillTemplate } from '../src/template';

const date = (iso: string): GregorianDate => {
	const [year = 0, month = 0, day = 0] = iso.split('-').map(Number);
	return { year, month, day };
};

describe('yearProgress', () => {
	it.each([
		['2026-01-01', 1, 365, 0],
		['2026-12-25', 359, 365, 98],
		['2028-06-17', 169, 366, 46],
		['2026-12-31', 365, 365, 100],
		['2028-12-31', 366, 366, 100],
	])('%s', (iso, day, total, percent) => {
		expect(yearProgress(date(iso))).toEqual({ day, total, percent });
	});
});

describe('monthDays', () => {
	const range = (year: number, month: number) => {
		const { days, extra } = monthDays({ year, month });
		return [days.length, dayKey(days[0]!), dayKey(days[27]!), extra && dayKey(extra)];
	};

	it('places Sol 2026 from 18 June to 15 July', () => {
		expect(range(2026, 7)).toEqual([28, '2026-06-18', '2026-07-15', null]);
	});

	it('adds Leap Day to June in leap years only', () => {
		expect(range(2028, 6)).toEqual([28, '2028-05-20', '2028-06-16', '2028-06-17']);
		expect(range(2026, 6)[3]).toBeNull();
	});

	it('adds Year Day to December', () => {
		expect(range(2026, 13)).toEqual([28, '2026-12-03', '2026-12-30', '2026-12-31']);
		expect(range(2028, 13)[3]).toBe('2028-12-31');
	});

	it('covers every day of a year exactly once', () => {
		for (const year of [2026, 2028]) {
			const keys = Array.from({ length: 13 }, (_, i) => monthDays({ year, month: i + 1 }))
				.flatMap(({ days, extra }) => (extra ? [...days, extra] : days))
				.map(dayKey);
			expect(new Set(keys).size).toBe(year === 2028 ? 366 : 365);
			expect(keys).toHaveLength(new Set(keys).size);
		}
	});
});

describe('navigation', () => {
	it('crosses years', () => {
		expect(shiftMonth({ year: 2026, month: 13 }, 1)).toEqual({ year: 2027, month: 1 });
		expect(shiftMonth({ year: 2026, month: 1 }, -1)).toEqual({ year: 2025, month: 13 });
	});

	it('lists Leap Day under June and Year Day under December', () => {
		expect(monthOf(toIfc(date('2028-06-17')))).toEqual({ year: 2028, month: 6 });
		expect(monthOf(toIfc(date('2028-12-31')))).toEqual({ year: 2028, month: 13 });
	});

	it.each([
		['2026-12-25', 'ArrowRight', '2026-12-26'],
		['2026-12-25', 'ArrowDown', '2026-12-31'],
		['2028-06-16', 'ArrowDown', '2028-06-17'],
		['2028-06-17', 'ArrowDown', '2028-06-18'],
		['2028-06-18', 'ArrowUp', '2028-06-17'],
		['2026-06-11', 'ArrowDown', '2026-06-18'],
		['2026-12-25', 'Home', '2026-12-24'],
		['2026-12-25', 'End', '2026-12-30'],
		['2028-06-17', 'PageDown', '2028-07-15'],
		['2026-07-15', 'PageUp', '2026-06-17'],
	])('%s + %s', (from, key, to) => {
		expect(dayKey(moveByKey(date(from), key)!)).toBe(to);
	});

	it('ignores other keys', () => {
		expect(moveByKey(date('2026-01-01'), 'a')).toBeNull();
	});
});

describe('followToday', () => {
	const before = date('2026-12-31');
	const after = date('2027-01-01');
	const december = { year: 2026, month: 13 };

	it('moves a panel that was on today', () => {
		expect(followToday(december, null, before, after)).toEqual({ shown: { year: 2027, month: 1 }, selected: null });
		expect(followToday(december, before, before, after)).toEqual({ shown: { year: 2027, month: 1 }, selected: after });
	});

	it('leaves a browsed month or another selected day alone', () => {
		const march = { year: 2026, month: 3 };
		expect(followToday(march, null, before, after).shown).toEqual(march);
		const other = date('2026-12-20');
		expect(followToday(december, other, before, after)).toEqual({ shown: december, selected: other });
	});
});

describe('summarize', () => {
	const now = date('2026-12-25');
	const ca = getStrings('ca');

	it('describes a selected day in the next year', () => {
		const summary = summarize(now, date('2027-01-18'));
		expect(formatIfc(toIfc(summary.date), 'long', ca)).toBe('IFC: dimecres, 18 de gener de 2027');
		expect(ca.percent(summary.percent)).toBe('5 %');
		expect(ca.dayOfTotal(summary.day, summary.total)).toBe('dia 18 de 365');
		expect(ca.relativeDay(summary.distance)).toBe("d'aquí a 24 dies");
		expect(summary.todayMark).toBeNull();
	});

	it.each([
		['2026-12-25', 'avui', 98],
		['2026-12-24', 'ahir', 98],
		['2026-12-26', 'demà', 99],
		['2026-12-01', 'fa 24 dies', 92],
	])('describes %s', (iso, distance, percent) => {
		const summary = summarize(now, date(iso));
		expect([ca.relativeDay(summary.distance), summary.percent]).toEqual([distance, percent]);
		expect(summary.todayMark).toBeCloseTo((359 / 365) * 100);
	});

	it('falls back to today when nothing is selected', () => {
		expect(summarize(now, null)).toMatchObject({ date: now, distance: 0, day: 359 });
	});

	it('counts calendar days across daylight saving changes', () => {
		expect(summarize(date('2026-03-28'), date('2026-03-30')).distance).toBe(2);
		expect(summarize(date('2026-10-26'), date('2026-10-24')).distance).toBe(-2);
	});
});

describe('fillTemplate', () => {
	it('fills title, date and time, with optional formats', () => {
		const result = fillTemplate('{{title}} {{date}} {{Date:DD}} {{time}} {{other}}', 'Note', (v, p) => `${v}(${p ?? ''})`);
		expect(result).toBe('Note date() date(DD) time() {{other}}');
	});
});
