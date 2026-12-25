/**
 * Fills the `{{title}}`, `{{date}}`, `{{time}}`, `{{date:FORMAT}}` and
 * `{{time:FORMAT}}` variables of a note template.
 */
export function fillTemplate(
	template: string,
	title: string,
	format: (variable: 'date' | 'time', pattern?: string) => string,
): string {
	return template.replace(
		/\{\{\s*(title|date|time)\s*(?::([^}]*))?\}\}/gi,
		(_, name: string, pattern?: string) => {
			const variable = name.toLowerCase();
			if (variable === 'title') return title;
			return format(variable as 'date' | 'time', pattern?.trim() || undefined);
		},
	);
}
