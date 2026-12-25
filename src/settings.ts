import { App, PluginSettingTab, SettingDefinitionItem } from 'obsidian';
import type { DateFormat } from './i18n';
import type IfcDatePlugin from './main';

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

export class IfcDateSettingTab extends PluginSettingTab {
	constructor(app: App, private readonly ifcPlugin: IfcDatePlugin) {
		super(app, ifcPlugin);
	}

	getSettingDefinitions(): SettingDefinitionItem[] {
		const { strings } = this.ifcPlugin;
		return [
			{
				name: strings.showDateName,
				desc: strings.showDateDesc,
				control: { type: 'toggle', key: 'showDate' },
			},
			{
				name: strings.showProgressName,
				desc: strings.showProgressDesc,
				control: { type: 'toggle', key: 'showProgress' },
			},
			{
				name: strings.formatName,
				desc: strings.formatDesc,
				control: {
					type: 'dropdown',
					key: 'format',
					options: { long: strings.formatLong, short: strings.formatShort },
				},
			},
		];
	}

	async setControlValue(key: string, value: unknown): Promise<void> {
		await super.setControlValue(key, value);
		this.ifcPlugin.refresh();
	}
}
