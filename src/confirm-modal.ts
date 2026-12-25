import { App, Modal, Setting } from 'obsidian';
import type { Strings } from './i18n';

/** Asks before creating a note. Resolves to `false` if dismissed. */
export function confirmCreate(app: App, strings: Strings, name: string): Promise<boolean> {
	return new Promise((resolve) => {
		let confirmed = false;
		const modal = new (class extends Modal {
			onOpen(): void {
				this.setTitle(strings.createTitle);
				this.contentEl.createEl('p', { text: strings.createBody(name) });
				new Setting(this.contentEl)
					.addButton((button) => button.setButtonText(strings.cancel).onClick(() => this.close()))
					.addButton((button) =>
						button
							.setButtonText(strings.create)
							.setCta()
							.onClick(() => {
								confirmed = true;
								this.close();
							}),
					);
			}

			onClose(): void {
				this.contentEl.empty();
				resolve(confirmed);
			}
		})(app);
		modal.open();
	});
}
