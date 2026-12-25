/**
 * Conversion between the Gregorian calendar and the International Fixed
 * Calendar (IFC). Pure integer arithmetic on year/month/day, so time zones and
 * daylight saving time cannot affect the result.
 */

export interface GregorianDate {
	year: number;
	/** 1 (January) to 12 (December). */
	month: number;
	day: number;
}

export type IfcDate =
	| {
			kind: 'day';
			year: number;
			/** 1 (January) to 13 (December); 7 is Sol. */
			month: number;
			/** 1 to 28. */
			day: number;
			/** 0 (Sunday) to 6 (Saturday), as defined by the IFC. */
			weekday: number;
	  }
	| { kind: 'leap-day'; year: number }
	| { kind: 'year-day'; year: number };

const DAYS_PER_MONTH = 28;
/** Day of the year taken by Leap Day: the day after 28 June. */
const LEAP_DAY_OF_YEAR = 6 * DAYS_PER_MONTH + 1;

function isLeapYear(year: number): boolean {
	return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
}

function gregorianMonthLengths(year: number): number[] {
	return [31, isLeapYear(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
}

function yearLength(year: number): number {
	return isLeapYear(year) ? 366 : 365;
}

function assertInteger(value: number, min: number, max: number, name: string): void {
	if (!Number.isInteger(value) || value < min || value > max) {
		throw new RangeError(`Invalid ${name}: ${value}`);
	}
}

export function toIfc({ year, month, day }: GregorianDate): IfcDate {
	assertInteger(year, 1, 9999, 'year');
	assertInteger(month, 1, 12, 'month');
	const lengths = gregorianMonthLengths(year);
	assertInteger(day, 1, lengths[month - 1] ?? 0, 'day');

	let dayOfYear = lengths.slice(0, month - 1).reduce((sum, length) => sum + length, day);

	if (dayOfYear === yearLength(year)) return { kind: 'year-day', year };
	if (isLeapYear(year)) {
		if (dayOfYear === LEAP_DAY_OF_YEAR) return { kind: 'leap-day', year };
		if (dayOfYear > LEAP_DAY_OF_YEAR) dayOfYear -= 1;
	}

	const index = dayOfYear - 1;
	const dayOfMonth = (index % DAYS_PER_MONTH) + 1;
	return {
		kind: 'day',
		year,
		month: Math.floor(index / DAYS_PER_MONTH) + 1,
		day: dayOfMonth,
		weekday: (dayOfMonth - 1) % 7,
	};
}

export function toGregorian(date: IfcDate): GregorianDate {
	const { year } = date;
	assertInteger(year, 1, 9999, 'year');

	let dayOfYear: number;
	if (date.kind === 'year-day') {
		dayOfYear = yearLength(year);
	} else if (date.kind === 'leap-day') {
		if (!isLeapYear(year)) throw new RangeError(`${year} has no Leap Day`);
		dayOfYear = LEAP_DAY_OF_YEAR;
	} else {
		assertInteger(date.month, 1, 13, 'month');
		assertInteger(date.day, 1, DAYS_PER_MONTH, 'day');
		dayOfYear = (date.month - 1) * DAYS_PER_MONTH + date.day;
		if (isLeapYear(year) && dayOfYear >= LEAP_DAY_OF_YEAR) dayOfYear += 1;
	}

	let month = 1;
	for (const length of gregorianMonthLengths(year)) {
		if (dayOfYear <= length) break;
		dayOfYear -= length;
		month += 1;
	}
	return { year, month, day: dayOfYear };
}

/** The calendar day of a `Date` as seen on the user's local clock. */
export function fromLocalDate(date: Date): GregorianDate {
	return { year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate() };
}
