/**
 * Moon phases, computed on the device with the method in chapter 49 of Jean
 * Meeus, "Astronomical Algorithms" (2nd ed.). No Obsidian, no network.
 */
import type { GregorianDate } from './ifc';

/**
 * 0 new, 1 waxing crescent, 2 first quarter, 3 waxing gibbous, 4 full,
 * 5 waning gibbous, 6 last quarter, 7 waning crescent. Even ones are instants,
 * odd ones the days in between.
 */
export type MoonPhase = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;

export type Hemisphere = 'north' | 'south';

const MS_PER_DAY = 86_400_000;
const JD_UNIX_EPOCH = 2440587.5;
const LUNATION = 29.530588861;
const FIRST_NEW_MOON = 2451550.09766;

const sin = (degrees: number) => Math.sin((degrees * Math.PI) / 180);
const cos = (degrees: number) => Math.cos((degrees * Math.PI) / 180);

/**
 * Julian Ephemeris Day of a main phase. `k` counts lunations from January 2000:
 * a whole number is a new moon, `.25`, `.5` and `.75` the phases after it.
 */
export function phaseJde(k: number): number {
	const T = k / 1236.85;
	const T2 = T * T;
	const T3 = T2 * T;
	const T4 = T3 * T;
	const E = 1 - 0.002516 * T - 0.0000074 * T2;
	const M = 2.5534 + 29.1053567 * k - 0.0000014 * T2 - 0.00000011 * T3;
	const N = 201.5643 + 385.81693528 * k + 0.0107582 * T2 + 0.00001238 * T3 - 0.000000058 * T4;
	const F = 160.7108 + 390.67050284 * k - 0.0016118 * T2 - 0.00000227 * T3 + 0.000000011 * T4;
	const O = 124.7746 - 1.56375588 * k + 0.0020672 * T2 + 0.00000215 * T3;
	const quarter = Math.round((k - Math.floor(k)) * 4) % 4;

	let jde = FIRST_NEW_MOON + LUNATION * k + 0.00015437 * T2 - 0.00000015 * T3 + 0.00000000073 * T4;

	if (quarter === 0 || quarter === 2) {
		const full = quarter === 2;
		jde +=
			(full ? -0.40614 : -0.4072) * sin(N) +
			(full ? 0.17302 : 0.17241) * E * sin(M) +
			(full ? 0.01614 : 0.01608) * sin(2 * N) +
			(full ? 0.01043 : 0.01039) * sin(2 * F) +
			(full ? 0.00734 : 0.00739) * E * sin(N - M) -
			(full ? 0.00515 : 0.00514) * E * sin(N + M) +
			(full ? 0.00209 : 0.00208) * E * E * sin(2 * M) -
			0.00111 * sin(N - 2 * F) -
			0.00057 * sin(N + 2 * F) +
			0.00056 * E * sin(2 * N + M) -
			0.00042 * sin(3 * N) +
			0.00042 * E * sin(M + 2 * F) +
			0.00038 * E * sin(M - 2 * F) -
			0.00024 * E * sin(2 * N - M) -
			0.00017 * sin(O) -
			0.00007 * sin(N + 2 * M) +
			0.00004 * sin(2 * N - 2 * F) +
			0.00004 * sin(3 * M) +
			0.00003 * sin(N + M - 2 * F) +
			0.00003 * sin(2 * N + 2 * F) -
			0.00003 * sin(N + M + 2 * F) +
			0.00003 * sin(N - M + 2 * F) -
			0.00002 * sin(N - M - 2 * F) -
			0.00002 * sin(3 * N + M) +
			0.00002 * sin(4 * N);
	} else {
		jde +=
			-0.62801 * sin(N) +
			0.17172 * E * sin(M) -
			0.01183 * E * sin(N + M) +
			0.00862 * sin(2 * N) +
			0.00804 * sin(2 * F) +
			0.00454 * E * sin(N - M) +
			0.00204 * E * E * sin(2 * M) -
			0.0018 * sin(N - 2 * F) -
			0.0007 * sin(N + 2 * F) -
			0.0004 * sin(3 * N) -
			0.00034 * E * sin(2 * N - M) +
			0.00032 * E * sin(M + 2 * F) +
			0.00032 * E * sin(M - 2 * F) -
			0.00028 * E * E * sin(N + 2 * M) +
			0.00027 * E * sin(2 * N + M) -
			0.00017 * sin(O) -
			0.00005 * sin(N - M - 2 * F) +
			0.00004 * sin(2 * N + 2 * F) -
			0.00004 * sin(N + M + 2 * F) +
			0.00004 * sin(N - 2 * M) +
			0.00003 * sin(N + M - 2 * F) +
			0.00003 * sin(3 * M) +
			0.00002 * sin(2 * N - 2 * F) +
			0.00002 * sin(N - M + 2 * F) -
			0.00002 * sin(3 * N + M);
		const W =
			0.00306 -
			0.00038 * E * cos(M) +
			0.00026 * cos(N) -
			0.00002 * cos(N - M) +
			0.00002 * cos(N + M) +
			0.00002 * cos(2 * F);
		jde += quarter === 1 ? W : -W;
	}

	// Smaller pull of the planets: [amplitude, angle at k = 0, degrees per lunation].
	const planets: [number, number, number][] = [
		[0.000325, 299.77 - 0.009173 * T2, 0.107408],
		[0.000165, 251.88, 0.016321],
		[0.000164, 251.83, 26.651886],
		[0.000126, 349.42, 36.412478],
		[0.00011, 84.66, 18.206239],
		[0.000062, 141.74, 53.303771],
		[0.00006, 207.14, 2.453732],
		[0.000056, 154.84, 7.30686],
		[0.000047, 34.52, 27.261239],
		[0.000042, 207.19, 0.121824],
		[0.00004, 291.34, 1.844379],
		[0.000037, 161.72, 24.198154],
		[0.000035, 239.56, 25.513099],
		[0.000023, 331.55, 3.592518],
	];
	for (const [amplitude, angle, rate] of planets) jde += amplitude * sin(angle + rate * k);
	return jde;
}

/** Seconds between astronomical time and clock time. An estimate away from our era. */
function deltaT(jde: number): number {
	const year = 2000 + (jde - 2451545) / 365.25;
	if (year >= 1900 && year <= 2100) return 69;
	const centuries = (year - 1820) / 100;
	return -20 + 32 * centuries * centuries;
}

/** The instant of a main phase, in milliseconds since 1970 (UTC). */
export function phaseTime(k: number): number {
	const jde = phaseJde(k);
	return (jde - JD_UNIX_EPOCH) * MS_PER_DAY - deltaT(jde) * 1000;
}

/**
 * The phase of the day that runs from `start` to `end` (ms, UTC): a main phase
 * if its instant falls within it, otherwise the stretch after the previous one.
 */
export function moonPhase(start: number, end: number): MoonPhase {
	// Start two lunations past the estimate and walk back quarter by quarter.
	const estimate = Math.floor((end / MS_PER_DAY + JD_UNIX_EPOCH - FIRST_NEW_MOON) / LUNATION);
	let quarter = (estimate + 2) * 4;
	let time = phaseTime(quarter / 4);
	while (time >= end) time = phaseTime(--quarter / 4);
	const phase = (((quarter % 4) + 4) % 4) * 2;
	return (time >= start ? phase : phase + 1) as MoonPhase;
}

/** The phase of a calendar day in the device's time zone. */
export function moonPhaseOn({ year, month, day }: GregorianDate): MoonPhase {
	// `setFullYear` rather than the constructor, which reads years 0-99 as 1900-1999.
	const midnight = (offset: number) => {
		const date = new Date(2000, 0, 1);
		date.setFullYear(year, month - 1, day + offset);
		return date.getTime();
	};
	return moonPhase(midnight(0), midnight(1));
}

/**
 * The lit part of a disc of radius 9 centred on 0,0, as an SVG path, seen from
 * the northern hemisphere while waxing. `null` for a new moon.
 */
export function litPath(phase: MoonPhase): string | null {
	if (phase === 0) return null;
	if (phase === 4) return 'M0,-9 A9,9 0 0 1 0,9 A9,9 0 0 1 0,-9 Z';
	// Width of the line between light and shadow: a straight line at the quarters.
	const width = phase === 2 || phase === 6 ? 0 : 4.5;
	const gibbous = phase === 3 || phase === 5;
	return `M0,-9 A9,9 0 0 1 0,9 A${width},9 0 0 ${gibbous ? 1 : 0} 0,-9 Z`;
}

/** Whether to flip `litPath`: the lit side changes when waning and south of the equator. */
export function isMirrored(phase: MoonPhase, hemisphere: Hemisphere): boolean {
	return (phase > 4) !== (hemisphere === 'south');
}
