/**
 * SPDX-License-Identifier: MIT
 * Copyright (c) 2017-2018 Tobias Reich
 * Copyright (c) 2018-2026 LycheeOrg.
 */

// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { mount, type VueWrapper } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import { nextTick } from "vue";
import StructuredSettings from "@/v8/components/settings/structured/StructuredSettings.vue";
import { useLycheeStateStore } from "@/stores/LycheeState";
import { LANDING_EDITOR_LAYOUT, plainLayout } from "@/v8/utils/settingsLayout";

vi.mock("laravel-vue-i18n", () => ({ trans: (key: string) => key, loadLanguageAsync: vi.fn() }));
vi.mock("@/v8/composables/usePasswordStrength", () => ({
	usePasswordStrength: () => ({ color: "neutral", text: "", strength: 0, result: undefined }),
}));
// These two bring a tooltip, which needs the app around it.
vi.mock("@/v8/components/forms/settings/ResetField.vue", () => ({ default: { template: "<i />" } }));

vi.mock("@/v8/components/icons/SETag.vue", () => ({ default: { template: "<i />" } }));

type Config = App.Http.Resources.Models.ConfigResource;
type Change = App.Http.Resources.Editable.EditableConfigResource;

const config = (key: string, value: string, type = "0|1", more: Partial<Config> = {}): Config => ({
	key,
	type,
	value,
	is_set: value !== "",
	documentation: key,
	details: "",
	is_expert: false,
	require_se: false,
	order: 0,
	required_keys: [],
	...more,
});

let wrapper: VueWrapper | undefined;

function show(configs: Config[], props: { modified?: Change[]; flat?: boolean; editor?: boolean; layout?: typeof LANDING_EDITOR_LAYOUT } = {}) {
	wrapper = mount(StructuredSettings, {
		props: { layout: plainLayout("Test", configs), configs, allConfigs: configs, modified: [], ...props },
		global: { mocks: { $t: (key: string) => key }, stubs: { teleport: true } },
		attachTo: document.body,
	});
	return wrapper;
}
const row = (key: string) => document.getElementById(`setting-${key}`);
const radio = (key: string, value: string) => document.querySelector<HTMLInputElement>(`input[name="${key}"][value="${value}"]`);

beforeEach(() => {
	setActivePinia(createPinia());
});
afterEach(() => {
	wrapper?.unmount();
	wrapper = undefined;
});

describe("structured settings", () => {
	it("hides expert settings until expert mode is on", async () => {
		show([config("plain", "0"), config("special", "0", "0|1", { is_expert: true })]);
		expect(row("plain")).not.toBeNull();
		expect(row("special")).toBeNull();
		useLycheeStateStore().is_expert_mode = true;
		await nextTick();
		expect(row("special")).not.toBeNull();
	});

	it("shows a setting once the switch it needs is on, saved or not", async () => {
		const configs = [config("main", "0"), config("detail", "0", "0|1", { required_keys: ["main"] })];
		const page = show(configs);
		expect(row("detail")).toBeNull();
		await page.setProps({ modified: [{ key: "main", value: "1" }] });
		expect(row("detail")).not.toBeNull();
	});

	it("shows but locks it on the page with all settings", () => {
		show([config("main", "0"), config("detail", "0", "0|1", { required_keys: ["main"] })], { flat: true });
		expect(row("detail")?.closest("[inert]")).not.toBeNull();
		expect(row("main")?.closest("[inert]")).toBeNull();
	});

	it("empties the picture field for another source, and restores it for the stored one", async () => {
		const configs = [
			config("landing_background_landscape_mode", "static", "static|photo_id|random|latest_album_cover|random_from_album"),
			config("landing_background_landscape", "picture.jpg", "string"),
		];
		const page = show(configs);
		radio("landing_background_landscape_mode", "random_from_album")!.click();
		await nextTick();
		expect(page.emitted("filled")).toEqual([
			["landing_background_landscape", ""],
			["landing_background_landscape_mode", "random_from_album"],
		]);
		await page.setProps({
			modified: [
				{ key: "landing_background_landscape", value: "" },
				{ key: "landing_background_landscape_mode", value: "random_from_album" },
			],
		});
		radio("landing_background_landscape_mode", "static")!.click();
		await nextTick();
		expect(page.emitted("reset")).toEqual([["landing_background_landscape"], ["landing_background_landscape_mode"]]);
	});

	it("does not offer layouts that need Lychee SE without it", async () => {
		show([config("landing_layout", "classic", "classic|portfolio|meridian|studio")]);
		expect(radio("landing_layout", "portfolio")?.disabled).toBe(true);
		expect(radio("landing_layout", "classic")?.disabled).toBe(false);
		useLycheeStateStore().is_se_enabled = true;
		await nextTick();
		expect(radio("landing_layout", "portfolio")?.disabled).toBe(false);
	});

	it("removes a stored password only with the clear button", async () => {
		const page = show([config("gallery_password", "", "password", { is_set: true })]);
		const clear = page.findAll("button").find((b) => b.text().includes("password_field.clear"));
		await clear!.trigger("click");
		expect(page.emitted("filled")).toEqual([["gallery_password", ""]]);
	});

	it("keeps the landing page editable in its editor while the page is off", () => {
		const configs = [
			config("landing_page_enable", "0"),
			config("landing_subtitle", "Text", "string", { required_keys: ["landing_page_enable"] }),
		];
		show(configs, { editor: true, layout: LANDING_EDITOR_LAYOUT });
		expect(row("landing_subtitle")).not.toBeNull();
	});
});
