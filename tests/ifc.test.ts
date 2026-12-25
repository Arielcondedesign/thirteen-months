import { describe, expect, it } from 'vitest';
import { fromLocalDate, GregorianDate, IfcDate, toGregorian, toIfc } from '../src/ifc';

const gregorian = (iso: string): GregorianDate => {
	const [year = 0, month = 0, day = 0] = iso.split('-').map(Number);
	return { year, month, day };
};
const day = (year: number, month: number, dayOfMonth: number, weekday: number): IfcDate => ({
	kind: 'day',
	year,
	month,
	day: dayOfMonth,
	weekday,
});

describe('toIfc', () => {
	it.each<[string, IfcDate]>([
		['2026-01-01', day(2026, 1, 1, 0)],
		['2026-06-18', day(2026, 7, 1, 0)],
		['2026-12-25', day(2026, 13, 23, 1)],
		['2026-12-31', { kind: 'year-day', year: 2026 }],
		['2028-02-29', day(2028, 3, 4, 3)],
		['2028-06-17', { kind: 'leap-day', year: 2028 }],
		['2028-06-18', day(2028, 7, 1, 0)],
		['2028-12-31', { kind: 'year-day', year: 2028 }],
		['2028-06-16', day(2028, 6, 28, 6)],
		['2026-12-30', day(2026, 13, 28, 6)],
		['2100-06-18', day(2100, 7, 1, 0)],
		['2000-06-17', { kind: 'leap-day', year: 2000 }],
	])('converts %s', (iso, expected) => {
		expect(toIfc(gregorian(iso))).toEqual(expected);
	});

	it.each(['2026-02-29', '2026-13-01', '2026-00-10', '2026-04-31'])('rejects %s', (iso) => {
		expect(() => toIfc(gregorian(iso))).toThrow(RangeError);
	});
});

describe('toGregorian', () => {
	it('round-trips every day from 2024 to 2032', () => {
		const seen = new Set<string>();
		let days = 0;
		for (let time = Date.UTC(2024, 0, 1); time <= Date.UTC(2032, 11, 31); time += 86_400_000) {
			const date = gregorian(new Date(time).toISOString().slice(0, 10));
			const ifc = toIfc(date);
			expect(toGregorian(ifc)).toEqual(date);
			seen.add(JSON.stringify(ifc));
			days += 1;
		}
		expect(days).toBe(3288);
		expect(seen.size).toBe(days);
	});

	it('rejects a Leap Day in a common year', () => {
		expect(() => toGregorian({ kind: 'leap-day', year: 2026 })).toThrow(RangeError);
	});
});

describe('fromLocalDate', () => {
	it.each([0, 23])('keeps the local calendar day at hour %i', (hour) => {
		expect(fromLocalDate(new Date(2026, 2, 29, hour, 30))).toEqual(gregorian('2026-03-29'));
	});
});
