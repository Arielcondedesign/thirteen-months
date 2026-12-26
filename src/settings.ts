import { App, PluginSettingTab, SettingDefinitionItem } from 'obsidian';
import type IfcDatePlugin from './main';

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
			{
				name: strings.showGregorianName,
				desc: strings.showGregorianDesc,
				control: { type: 'toggle', key: 'showGregorian' },
			},
			{
				name: strings.showMoonName,
				desc: strings.showMoonDesc,
				control: { type: 'toggle', key: 'showMoon' },
			},
			{
				name: strings.hemisphereName,
				desc: strings.hemisphereDesc,
				control: {
					type: 'dropdown',
					key: 'hemisphere',
					options: { north: strings.north, south: strings.south },
				},
			},
		];
	}

	async setControlValue(key: string, value: unknown): Promise<void> {
		await super.setControlValue(key, value);
		this.ifcPlugin.refresh();
	}
}
