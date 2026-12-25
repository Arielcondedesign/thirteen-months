/** The few runtime values of `obsidian` that the tested modules use. */
export { default as moment } from 'moment';

/** Like Obsidian's: it tidies slashes and does NOT resolve `..`. */
export function normalizePath(path: string): string {
	return path.replace(/[\\/]+/g, '/').replace(/^\/+|\/+$/g, '') || '/';
}
