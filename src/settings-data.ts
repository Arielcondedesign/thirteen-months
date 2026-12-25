import type { DateFormat } from './i18n';

export interface IfcDateSettings {
	showDate: boolean;
	format: DateFormat;
	showProgress: boolean;
}

export const DEFAULT_SETTINGS: IfcDateSettings = {
	showDate: true,
	format: 'long',
	showProgress: true,
};

/** Saved data may be missing, edited by hand or corrupted: keep only valid values. */
export function sanitizeSettings(data: unknown): IfcDateSettings {
	const saved = (typeof data === 'object' && data !== null ? data : {}) as Record<string, unknown>;
	const flag = (value: unknown, fallback: boolean) => (typeof value === 'boolean' ? value : fallback);
	return {
		showDate: flag(saved.showDate, DEFAULT_SETTINGS.showDate),
		format: saved.format === 'short' ? 'short' : DEFAULT_SETTINGS.format,
		showProgress: flag(saved.showProgress, DEFAULT_SETTINGS.showProgress),
	};
}
