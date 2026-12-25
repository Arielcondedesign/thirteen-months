import type { IfcDate } from './ifc';

export type DateFormat = 'long' | 'short';
type IfcDay = Extract<IfcDate, { kind: 'day' }>;

export interface Strings {
	months: string[];
	shortMonths: string[];
	weekdays: string[];
	leapDay: string;
	yearDay: string;
	long: (date: IfcDay, weekday: string, month: string) => string;
	short: (date: IfcDay, month: string) => string;
	insertCommand: string;
	showDateName: string;
	showDateDesc: string;
	formatName: string;
	formatDesc: string;
	formatLong: string;
	formatShort: string;
	showProgressName: string;
	showProgressDesc: string;
	shortWeekdays: string[];
	/** A full date without weekday, for either calendar. */
	fullDate: (day: number, month: string, year: number) => string;
	dayMonth: (day: number, shortMonth: string) => string;
	percent: (value: number) => string;
	ofYear: (percent: string) => string;
	dayOfTotal: (day: number, total: number) => string;
	gregorian: (date: string) => string;
	openCalendar: string;
	openCalendarCommand: string;
	panelTitle: string;
	previousMonth: string;
	nextMonth: string;
	today: string;
	hasNote: string;
	yearProgress: string;
	createTitle: string;
	createBody: (name: string) => string;
	create: string;
	cancel: string;
	dailyNotesDisabled: string;
	createFailed: string;
}

const en: Strings = {
	months: ['January', 'February', 'March', 'April', 'May', 'June', 'Sol', 'July', 'August', 'September', 'October', 'November', 'December'],
	shortMonths: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Sol', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
	weekdays: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
	leapDay: 'Leap Day',
	yearDay: 'Year Day',
	long: (d, weekday, month) => `${weekday}, ${month} ${d.day}, ${d.year}`,
	short: (d, month) => `${month} ${d.day}, ${d.year}`,
	insertCommand: 'Insert date',
	showDateName: 'Show date in daily notes',
	showDateDesc: 'Displays the International Fixed Calendar date under the title. Your files are not changed.',
	formatName: 'Date format',
	formatDesc: 'Used for the date under the title and for inserted dates.',
	formatLong: 'Long',
	formatShort: 'Short',
	showProgressName: 'Show year progress',
	showProgressDesc: 'Adds the percentage of the year to the line under the title.',
	shortWeekdays: ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'],
	fullDate: (day, month, year) => `${month} ${day}, ${year}`,
	dayMonth: (day, month) => `${month} ${day}`,
	percent: (value) => `${value}%`,
	ofYear: (percent) => `${percent} of the year`,
	dayOfTotal: (day, total) => `day ${day} of ${total}`,
	gregorian: (date) => `Gregorian: ${date}`,
	openCalendar: 'Open the calendar',
	openCalendarCommand: 'Open calendar',
	panelTitle: 'IFC calendar',
	previousMonth: 'Previous month',
	nextMonth: 'Next month',
	today: 'Today',
	hasNote: 'has a daily note',
	yearProgress: 'Year progress',
	createTitle: 'Create daily note?',
	createBody: (name) => `${name} does not exist yet.`,
	create: 'Create',
	cancel: 'Cancel',
	dailyNotesDisabled: 'Enable the Daily notes core plugin to open notes from the calendar.',
	createFailed: 'The daily note could not be created.',
};

const ca: Strings = {
	months: ['gener', 'febrer', 'març', 'abril', 'maig', 'juny', 'Sol', 'juliol', 'agost', 'setembre', 'octubre', 'novembre', 'desembre'],
	shortMonths: ['gen.', 'febr.', 'març', 'abr.', 'maig', 'juny', 'Sol', 'jul.', 'ag.', 'set.', 'oct.', 'nov.', 'des.'],
	weekdays: ['diumenge', 'dilluns', 'dimarts', 'dimecres', 'dijous', 'divendres', 'dissabte'],
	leapDay: 'Dia de traspàs',
	yearDay: "Dia de l'any",
	long: (d, weekday, month) => `${weekday}, ${d.day} ${/^[ao]/.test(month) ? "d'" : 'de '}${month} de ${d.year}`,
	short: (d, month) => `${d.day} ${month} ${d.year}`,
	insertCommand: 'Insereix la data',
	showDateName: 'Mostra la data a les notes diàries',
	showDateDesc: "Mostra la data del Calendari Fix Internacional sota el títol. Els fitxers no es modifiquen.",
	formatName: 'Format de la data',
	formatDesc: 'S’aplica a la data de sota el títol i a les dates inserides.',
	formatLong: 'Llarg',
	formatShort: 'Curt',
	showProgressName: "Mostra el progrés de l'any",
	showProgressDesc: "Afegeix el percentatge de l'any a la línia de sota el títol.",
	shortWeekdays: ['dg', 'dl', 'dt', 'dc', 'dj', 'dv', 'ds'],
	fullDate: (day, month, year) => `${day} ${/^[ao]/.test(month) ? "d'" : 'de '}${month} de ${year}`,
	dayMonth: (day, month) => `${day} ${month}`,
	percent: (value) => `${value} %`,
	ofYear: (percent) => `${percent} de l'any`,
	dayOfTotal: (day, total) => `dia ${day} de ${total}`,
	gregorian: (date) => `Gregorià: ${date}`,
	openCalendar: 'Obre el calendari',
	openCalendarCommand: 'Obre el calendari',
	panelTitle: 'Calendari IFC',
	previousMonth: 'Mes anterior',
	nextMonth: 'Mes següent',
	today: 'Avui',
	hasNote: 'té nota diària',
	yearProgress: "Progrés de l'any",
	createTitle: 'Vols crear la nota diària?',
	createBody: (name) => `${name} encara no existeix.`,
	create: 'Crea',
	cancel: 'Cancel·la',
	dailyNotesDisabled: 'Activa el connector principal Notes diàries per obrir notes des del calendari.',
	createFailed: "No s'ha pogut crear la nota diària.",
};

const es: Strings = {
	months: ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'Sol', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'],
	shortMonths: ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'Sol', 'jul', 'ago', 'sept', 'oct', 'nov', 'dic'],
	weekdays: ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'],
	leapDay: 'Día bisiesto',
	yearDay: 'Día del año',
	long: (d, weekday, month) => `${weekday}, ${d.day} de ${month} de ${d.year}`,
	short: (d, month) => `${d.day} ${month} ${d.year}`,
	insertCommand: 'Insertar la fecha',
	showDateName: 'Mostrar la fecha en las notas diarias',
	showDateDesc: 'Muestra la fecha del Calendario Fijo Internacional bajo el título. Los archivos no se modifican.',
	formatName: 'Formato de fecha',
	formatDesc: 'Se aplica a la fecha bajo el título y a las fechas insertadas.',
	formatLong: 'Largo',
	formatShort: 'Corto',
	showProgressName: 'Mostrar el progreso del año',
	showProgressDesc: 'Añade el porcentaje del año a la línea bajo el título.',
	shortWeekdays: ['do', 'lu', 'ma', 'mi', 'ju', 'vi', 'sá'],
	fullDate: (day, month, year) => `${day} de ${month} de ${year}`,
	dayMonth: (day, month) => `${day} ${month}`,
	percent: (value) => `${value} %`,
	ofYear: (percent) => `${percent} del año`,
	dayOfTotal: (day, total) => `día ${day} de ${total}`,
	gregorian: (date) => `Gregoriano: ${date}`,
	openCalendar: 'Abrir el calendario',
	openCalendarCommand: 'Abrir el calendario',
	panelTitle: 'Calendario IFC',
	previousMonth: 'Mes anterior',
	nextMonth: 'Mes siguiente',
	today: 'Hoy',
	hasNote: 'tiene nota diaria',
	yearProgress: 'Progreso del año',
	createTitle: '¿Crear la nota diaria?',
	createBody: (name) => `${name} todavía no existe.`,
	create: 'Crear',
	cancel: 'Cancelar',
	dailyNotesDisabled: 'Activa el complemento principal Notas diarias para abrir notas desde el calendario.',
	createFailed: 'No se ha podido crear la nota diaria.',
};

/** Strings for an Obsidian language code, falling back to English. */
export function getStrings(language: string): Strings {
	const code = language.split('-')[0];
	if (code === 'ca') return ca;
	if (code === 'es') return es;
	return en;
}

/** Human-readable IFC date, labelled so it is not mistaken for a Gregorian one. */
export function formatIfc(date: IfcDate, format: DateFormat, strings: Strings): string {
	return `IFC: ${describe(date, format, strings)}`;
}

function describe(date: IfcDate, format: DateFormat, strings: Strings): string {
	if (date.kind === 'leap-day') return `${strings.leapDay} ${date.year}`;
	if (date.kind === 'year-day') return `${strings.yearDay} ${date.year}`;
	const index = date.month - 1;
	if (format === 'short') return strings.short(date, strings.shortMonths[index] ?? '');
	return strings.long(date, strings.weekdays[date.weekday] ?? '', strings.months[index] ?? '');
}
