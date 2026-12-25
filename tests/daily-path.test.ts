import { describe, expect, it } from 'vitest';
import { dailyNoteName } from '../src/daily-path';

describe('dailyNoteName', () => {
	it.each([
		['2026-01-01.md', '', '2026-01-01'],
		['Journal/2026-01-01.md', 'Journal', '2026-01-01'],
		['Journal/2026/01/01.md', 'Journal', '2026/01/01'],
		['Journal2/2026-01-01.md', 'Journal', null],
		['2026-01-01.md', 'Journal', null],
		['2026-01-01.canvas', '', null],
	])('%s in folder "%s"', (path, folder, expected) => {
		expect(dailyNoteName(path, folder)).toBe(expected);
	});
});
