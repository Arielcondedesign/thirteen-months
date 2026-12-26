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
	openNote: string;
	createNote: string;
	/** Distance from today in calendar days: negative in the past. */
	relativeDay: (days: number) => string;
	dailyNotesDisabled: string;
	createFailed: string;
	invalidDailyNotes: string;
	/** Eight names, from new moon to waning crescent. */
	moonPhases: string[];
	showGregorianName: string;
	showGregorianDesc: string;
	showMoonName: string;
	showMoonDesc: string;
	hemisphereName: string;
	hemisphereDesc: string;
	north: string;
	south: string;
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
	openNote: 'Open note',
	createNote: 'Create note',
	relativeDay: (days) => {
		if (days === 0) return 'today';
		if (days === 1) return 'tomorrow';
		if (days === -1) return 'yesterday';
		return days > 0 ? `in ${days} days` : `${-days} days ago`;
	},
	dailyNotesDisabled: 'Enable the Daily notes core plugin to open notes from the calendar.',
	createFailed: 'The daily note could not be created.',
	invalidDailyNotes: 'The Daily notes folder or date format points to a place notes cannot be saved.',
	moonPhases: ['New moon', 'Waxing crescent', 'First quarter', 'Waxing gibbous', 'Full moon', 'Waning gibbous', 'Last quarter', 'Waning crescent'],
	showGregorianName: 'Show Gregorian days',
	showGregorianDesc: 'In the calendar panel: the Gregorian day in small type below each day.',
	showMoonName: 'Show moon phases',
	showMoonDesc: 'In the calendar panel: the phase of the selected day, and the four main phases on their days. Calculated on your device.',
	hemisphereName: 'Hemisphere',
	hemisphereDesc: 'Draws the moon the way you see it.',
	north: 'Northern',
	south: 'Southern',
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
	openNote: 'Obre la nota',
	createNote: 'Crea la nota',
	relativeDay: (days) => {
		if (days === 0) return 'avui';
		if (days === 1) return 'demà';
		if (days === -1) return 'ahir';
		return days > 0 ? `d'aquí a ${days} dies` : `fa ${-days} dies`;
	},
	dailyNotesDisabled: 'Activa el connector principal Notes diàries per obrir notes des del calendari.',
	createFailed: "No s'ha pogut crear la nota diària.",
	invalidDailyNotes: 'La carpeta o el format de data de Notes diàries apunta a un lloc on no es poden desar notes.',
	moonPhases: ['Lluna nova', 'Lluna creixent', 'Quart creixent', 'Gibosa creixent', 'Lluna plena', 'Gibosa minvant', 'Quart minvant', 'Lluna minvant'],
	showGregorianName: 'Mostra els dies del gregorià',
	showGregorianDesc: 'Al panell del calendari: el dia gregorià en petit sota cada dia.',
	showMoonName: 'Mostra les fases de la lluna',
	showMoonDesc: 'Al panell del calendari: la fase del dia seleccionat i les quatre fases principals al seu dia. Es calculen al teu aparell.',
	hemisphereName: 'Hemisferi',
	hemisphereDesc: 'Dibuixa la lluna tal com la veus.',
	north: 'Nord',
	south: 'Sud',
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
	openNote: 'Abrir la nota',
	createNote: 'Crear la nota',
	relativeDay: (days) => {
		if (days === 0) return 'hoy';
		if (days === 1) return 'mañana';
		if (days === -1) return 'ayer';
		return days > 0 ? `dentro de ${days} días` : `hace ${-days} días`;
	},
	dailyNotesDisabled: 'Activa el complemento principal Notas diarias para abrir notas desde el calendario.',
	createFailed: 'No se ha podido crear la nota diaria.',
	invalidDailyNotes: 'La carpeta o el formato de fecha de Notas diarias apunta a un lugar donde no se pueden guardar notas.',
	moonPhases: ['Luna nueva', 'Luna creciente', 'Cuarto creciente', 'Gibosa creciente', 'Luna llena', 'Gibosa menguante', 'Cuarto menguante', 'Luna menguante'],
	showGregorianName: 'Mostrar los días del gregoriano',
	showGregorianDesc: 'En el panel del calendario: el día gregoriano en pequeño bajo cada día.',
	showMoonName: 'Mostrar las fases de la luna',
	showMoonDesc: 'En el panel del calendario: la fase del día seleccionado y las cuatro fases principales en su día. Se calculan en tu dispositivo.',
	hemisphereName: 'Hemisferio',
	hemisphereDesc: 'Dibuja la luna tal como la ves.',
	north: 'Norte',
	south: 'Sur',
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
