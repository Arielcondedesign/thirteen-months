import { describe, expect, it } from 'vitest';
import { formatIfc, getStrings } from '../src/i18n';
import { toIfc } from '../src/ifc';

const christmas = toIfc({ year: 2026, month: 12, day: 25 });

describe('formatIfc', () => {
	it.each([
		['en', 'IFC: Monday, December 23, 2026', 'IFC: Dec 23, 2026'],
		['ca', 'IFC: dilluns, 23 de desembre de 2026', 'IFC: 23 des. 2026'],
		['es', 'IFC: lunes, 23 de diciembre de 2026', 'IFC: 23 dic 2026'],
		['fr', 'IFC: Monday, December 23, 2026', 'IFC: Dec 23, 2026'],
	])('formats in %s', (language, long, short) => {
		expect(formatIfc(christmas, 'long', getStrings(language))).toBe(long);
		expect(formatIfc(christmas, 'short', getStrings(language))).toBe(short);
	});

	it.each([
		[3, "de març"],
		[4, "d'abril"],
		[8, "de juliol"],
		[9, "d'agost"],
		[11, "d'octubre"],
	])('elides the Catalan preposition for month %i', (month, expected) => {
		const date = { kind: 'day', year: 2026, month, day: 1, weekday: 0 } as const;
		expect(formatIfc(date, 'long', getStrings('ca'))).toContain(expected);
	});

	it('names the days outside the week', () => {
		expect(formatIfc({ kind: 'leap-day', year: 2028 }, 'long', getStrings('en'))).toBe('IFC: Leap Day 2028');
		expect(formatIfc({ kind: 'year-day', year: 2026 }, 'short', getStrings('ca'))).toBe("IFC: Dia de l'any 2026");
	});

	it('has 13 months and 7 weekdays in every language', () => {
		for (const strings of ['en', 'ca', 'es'].map(getStrings)) {
			expect([strings.months.length, strings.shortMonths.length, strings.weekdays.length]).toEqual([13, 13, 7]);
		}
	});
});

describe('panel strings', () => {
	it.each([
		['en', '98%', 'day 359 of 365'],
		['ca', '98 %', 'dia 359 de 365'],
		['es', '98 %', 'día 359 de 365'],
	])('writes progress in %s', (language, percent, days) => {
		const strings = getStrings(language);
		expect([strings.percent(98), strings.dayOfTotal(359, 365)]).toEqual([percent, days]);
		expect(strings.shortWeekdays).toHaveLength(7);
	});
});
