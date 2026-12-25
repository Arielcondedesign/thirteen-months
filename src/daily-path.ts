/**
 * The part of a note's path that the Daily notes date format applies to, or
 * `null` if the note cannot be a daily note. Both paths must be normalized.
 */
export function dailyNoteName(path: string, folder: string): string | null {
	if (!path.endsWith('.md')) return null;
	const prefix = folder === '' || folder === '/' ? '' : `${folder}/`;
	if (!path.startsWith(prefix)) return null;
	return path.slice(prefix.length, -'.md'.length);
}

/**
 * Whether a normalized path may be written to. Rejects `..`, `.` and hidden
 * segments, which includes the configuration folder.
 */
export function isSafeNotePath(path: string): boolean {
	return path.split('/').every((segment) => segment !== '' && !segment.startsWith('.') && !segment.includes('\0'));
}
