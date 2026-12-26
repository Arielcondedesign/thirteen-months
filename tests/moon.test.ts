import { describe, expect, it } from 'vitest';
import { getStrings } from '../src/i18n';
import { isMirrored, litPath, MoonPhase, moonPhase, moonPhaseOn, phaseJde, phaseTime } from '../src/moon';
import { DEFAULT_SETTINGS, sanitizeSettings } from '../src/settings-data';

const HOUR = 3_600_000;

describe('phaseJde', () => {
	it('matches the worked examples in Meeus', () => {
		expect(phaseJde(-283)).toBeCloseTo(2443192.65118, 4);
		expect(phaseJde(544.75)).toBeCloseTo(2467636.49186, 4);
	});
});

/** Published by the US Naval Observatory, in UTC. */
const published: [number, string][] = [
	// k, instant
	[321, '2025-12-20T01:43Z'],
	[321.5, '2026-01-03T10:03Z'],
	[322, '2026-01-18T19:52Z'],
	[322.25, '2026-01-26T04:47Z'],
	[324.5, '2026-04-02T02:12Z'],
	[329.75, '2026-09-04T07:51Z'],
	[333.5, '2026-12-24T01:28Z'],
];

describe('phaseTime', () => {
	it.each(published)('is within two minutes for k = %d', (k, instant) => {
		expect(Math.abs(phaseTime(k) - Date.parse(instant))).toBeLessThan(120_000);
	});
});

/** The day starting at local midnight, `offset` hours ahead of UTC. */
function day(date: string, offset = 0): MoonPhase {
	const start = Date.parse(`${date}T00:00Z`) - offset * HOUR;
	return moonPhase(start, start + 24 * HOUR);
}

describe('moonPhase', () => {
	it('walks through the eight phases', () => {
		expect(
			['2026-01-18', '2026-01-22', '2026-01-26', '2026-01-29', '2026-02-01', '2026-02-05', '2026-02-09', '2026-02-13'].map(
				(date) => day(date),
			),
		).toEqual([0, 1, 2, 3, 4, 5, 6, 7]);
	});

	it('names each main phase on exactly one day', () => {
		const phases = Array.from({ length: 365 }, (_, index) => {
			const start = Date.UTC(2026, 0, 1 + index);
			return moonPhase(start, start + 24 * HOUR);
		});
		const count = (phase: number) => phases.filter((value) => value === phase).length;
		// The year's USNO table has 13 full moons and 12 new moons.
		expect([count(0), count(4)]).toEqual([12, 13]);
	});

	it('puts a phase on the day it happens in the given time zone', () => {
		// Full moon of 29 June 2026 at 23:56 UTC: already the 30th further east.
		expect([day('2026-06-29'), day('2026-06-30')]).toEqual([4, 5]);
		expect([day('2026-06-29', 2), day('2026-06-30', 2)]).toEqual([3, 4]);
	});

	it('uses the local day of a calendar date', () => {
		expect([0, 1, 2, 3, 4, 5, 6, 7]).toContain(moonPhaseOn({ year: 2026, month: 12, day: 26 }));
		// Full moon of 24 January 2024 at 17:54 UTC, far from midnight almost anywhere.
		const around = [24, 25, 26].map((value) => moonPhaseOn({ year: 2024, month: 1, day: value }));
		expect(around).toContain(4);
	});

	it('stays defined at both ends of the supported years', () => {
		for (const year of [1, 9999]) expect(moonPhaseOn({ year, month: 6, day: 15 })).toBeGreaterThanOrEqual(0);
	});
});

describe('moon icon', () => {
	it('draws nothing lit at new moon', () => {
		expect(litPath(0)).toBeNull();
	});

	it('draws waning phases as mirrored waxing ones', () => {
		expect([litPath(5), litPath(6), litPath(7)]).toEqual([litPath(3), litPath(2), litPath(1)]);
		expect([isMirrored(2, 'north'), isMirrored(6, 'north')]).toEqual([false, true]);
	});

	it('flips south of the equator', () => {
		expect([isMirrored(2, 'south'), isMirrored(6, 'south')]).toEqual([true, false]);
	});
});

describe('moon settings', () => {
	it('is off and northern by default', () => {
		expect([DEFAULT_SETTINGS.showMoon, DEFAULT_SETTINGS.hemisphere]).toEqual([false, 'north']);
		expect(sanitizeSettings({ showMoon: 'yes', hemisphere: 'east' })).toMatchObject({ showMoon: false, hemisphere: 'north' });
		expect(sanitizeSettings({ showMoon: true, hemisphere: 'south' })).toMatchObject({ showMoon: true, hemisphere: 'south' });
	});

	it.each(['en', 'ca', 'es'])('names eight phases in %s', (language) => {
		expect(new Set(getStrings(language).moonPhases).size).toBe(8);
	});
});
