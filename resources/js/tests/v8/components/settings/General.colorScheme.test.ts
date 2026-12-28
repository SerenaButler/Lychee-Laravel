/**
 * SPDX-License-Identifier: MIT
 * Copyright (c) 2017-2018 Tobias Reich
 * Copyright (c) 2018-2026 LycheeOrg.
 */

// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { shallowMount, type VueWrapper } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import ConfigGroup from "@/v8/components/settings/ConfigGroup.vue";
import SelectOptionsField from "@/v8/components/forms/settings/SelectOptionsField.vue";
import { SelectBuilders, colorSchemeOptions, type SelectOption } from "@/config/constants";
import { settingOptions } from "@/v8/utils/settingsLayout";

vi.mock("laravel-vue-i18n", () => ({ trans: (key: string) => key, loadLanguageAsync: vi.fn() }));

// Its colour picker imports a stylesheet that Node cannot load; this test does not need it.
vi.mock("@/v8/components/forms/settings/ColorField.vue", () => ({ default: { name: "ColorField", render: () => null } }));

function colorSchemeConfig(value: string): App.Http.Resources.Models.ConfigResource {
	return {
		key: "color_scheme",
		type: "light|dark|system",
		value,
		documentation: "Colour scheme of Lychee",
		details: "",
		is_expert: false,
		require_se: false,
		required_keys: [],
	} as unknown as App.Http.Resources.Models.ConfigResource;
}

const mocks = { $t: (key: string) => key };

type SelectProps = {
	config: App.Http.Resources.Models.ConfigResource;
	label?: string;
	options: SelectOption<string>[];
	mapper: (value: string) => SelectOption<string> | undefined;
};

// SelectOptionsField is generic, so test-utils types its props as `never`.
function selects(wrapper: VueWrapper) {
	return wrapper.findAllComponents(SelectOptionsField).map((field) => ({
		props: field.props() as unknown as SelectProps,
	}));
}

// Feature 145 (FR-145-06, NFR-145-05, S-145-17, UI-145-01).
describe("Colour scheme setting", () => {
	beforeEach(() => {
		setActivePinia(createPinia());
	});

	it("is a choice of Light, Dark and System in the structured rows", () => {
		expect(settingOptions({ key: "color_scheme", type: "light|dark|system" })).toBe(colorSchemeOptions);
		expect(colorSchemeOptions.map((option) => option.value)).toEqual(["light", "dark", "system"]);
	});

	it("is the same choice as a select in ConfigGroup", () => {
		const config = colorSchemeConfig("light");
		const wrapper = shallowMount(ConfigGroup, { props: { configs: [config], allConfigs: [config], modified: [] }, global: { mocks } });
		const [select] = selects(wrapper);

		expect(select).toBeDefined();
		expect(select.props.mapper).toBe(SelectBuilders.buildColorScheme);
	});
});
