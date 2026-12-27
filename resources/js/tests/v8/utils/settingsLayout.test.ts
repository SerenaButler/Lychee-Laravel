import { describe, expect, it } from "vite-plus/test";
import { SETTINGS_LAYOUTS, buildTabs, numberRange, settingOptions } from "@/v8/utils/settingsLayout";
import { SETUP_QUESTIONS, matchingOption, setupChanges } from "@/v8/utils/settingsQuickSetup";

const config = (key: string, type = "0|1"): App.Http.Resources.Models.ConfigResource => ({
	key,
	type,
	value: "0",
	is_set: true,
	documentation: key,
	details: "",
	is_expert: false,
	require_se: false,
	order: 0,
	required_keys: [],
});
const layoutKeys = SETTINGS_LAYOUTS.Gallery.flatMap((t) => t.sections.flatMap((s) => s.keys));

describe("settings layout", () => {
	it("lists every key once", () => {
		expect(new Set(layoutKeys).size).toBe(layoutKeys.length);
	});

	it("drops sections and tabs the server returned nothing for", () => {
		const tabs = buildTabs(SETTINGS_LAYOUTS.Gallery, [config("layout"), config("flags_enabled")]);
		expect(tabs.map((t) => [t.id, t.sections.map((s) => s.id)])).toEqual([
			["album", ["photo_layout"]],
			["icons", ["status_icons"]],
		]);
	});

	it("shows a setting the layout does not know", () => {
		const tabs = buildTabs(SETTINGS_LAYOUTS.Gallery, [config("layout"), config("brand_new_setting")]);
		expect(tabs.at(-1)?.sections.at(-1)).toMatchObject({ id: "other", configs: [{ key: "brand_new_setting" }] });
	});

	it("tells choices, numbers and texts apart", () => {
		expect(settingOptions(config("a"))).toBeNull();
		expect(settingOptions(config("a", "positive"))).toBeNull();
		expect(settingOptions(config("a", "small|large"))?.map((o) => o.value)).toEqual(["small", "large"]);
		expect(numberRange("int")).toEqual({ min: 0 });
		expect(numberRange("positive")).toEqual({ min: 1 });
		expect(numberRange("int:1:60")).toEqual({ min: 1, max: 60 });
		expect(numberRange("string")).toBeNull();
	});
});

describe("quick setup", () => {
	const stored: Record<string, string> = {
		layout: "justified",
		sorting_albums_col: "max_taken_at",
		sorting_albums_order: "ASC",
		sorting_photos_col: "taken_at",
		sorting_photos_order: "ASC",
		display_thumb_album_overlay: "always",
		display_thumb_photo_overlay: "hover",
	};
	const valueOf = (key: string): string | undefined => stored[key];
	const question = (id: string) => SETUP_QUESTIONS.find((q) => q.id === id)!;

	it("only sets keys of the gallery settings", () => {
		const keys = SETUP_QUESTIONS.flatMap((q) => q.options.flatMap((o) => Object.keys(o.values)));
		expect(keys.filter((k) => !layoutKeys.includes(k))).toEqual([]);
	});

	it("preselects the answer that matches the stored values, and none for a mix", () => {
		expect(matchingOption(question("order"), valueOf)?.id).toBe("oldest");
		expect(matchingOption(question("titles"), valueOf)).toBeUndefined();
	});

	it("reports only values that differ", () => {
		expect(setupChanges({ layout: "justified", order: "newest" }, valueOf)).toEqual([
			{ key: "sorting_albums_order", value: "DESC" },
			{ key: "sorting_photos_order", value: "DESC" },
		]);
	});

	it("leaves settings alone the server did not return", () => {
		expect(setupChanges({ covers: "portrait" }, valueOf)).toEqual([]);
	});
});
