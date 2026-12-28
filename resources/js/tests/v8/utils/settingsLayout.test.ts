/**
 * SPDX-License-Identifier: MIT
 * Copyright (c) 2017-2018 Tobias Reich
 * Copyright (c) 2018-2026 LycheeOrg.
 */

import { describe, expect, it } from "vite-plus/test";
import { GENERAL_LAYOUT, SETTINGS_LAYOUTS, LANDING_LAYOUTS, buildTabs, numberRange, plainLayout, settingOptions } from "@/v8/utils/settingsLayout";
import { LOOK_PRESETS, completeColors, readableOn } from "@/v8/utils/settingsLooks";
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
const LAYOUTS = Object.entries(SETTINGS_LAYOUTS);
const layoutKeys = SETTINGS_LAYOUTS.Gallery.flatMap((t) => t.sections.flatMap((s) => s.keys));

describe("settings layout", () => {
	it("lists every key once", () => {
		for (const [cat, layout] of [...LAYOUTS, ["General", GENERAL_LAYOUT] as const]) {
			const keys = layout.flatMap((t) => t.sections.flatMap((s) => s.keys));
			expect(new Set(keys).size, cat).toBe(keys.length);
		}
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

	it("puts a category without a layout into one block", () => {
		const configs = [config("rss_enable"), config("rss_title", "string")];
		expect(buildTabs(plainLayout("Mod RSS", configs), configs)).toMatchObject([
			{ id: "category", icon: "lucide:rss", sections: [{ id: "", configs }] },
		]);
	});

	it("limits only landing page settings that exist to certain layouts", () => {
		const keys = SETTINGS_LAYOUTS["Mod Welcome"].flatMap((t) => t.sections.flatMap((s) => s.keys));
		expect(Object.keys(LANDING_LAYOUTS).filter((k) => !keys.includes(k))).toEqual([]);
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

describe("own colours", () => {
	it("repairs stored colours", () => {
		expect(completeColors({ page: "ABCDEF", nav: "red", accent: 7 })).toMatchObject({
			page: "#abcdef",
			nav: LOOK_PRESETS.light.nav,
			accent: LOOK_PRESETS.light.accent,
		});
		expect(completeColors(null)).toEqual(LOOK_PRESETS.light);
	});

	it("picks the text colour with more contrast", () => {
		expect(readableOn("#1d293d")).toBe("#ffffff");
		expect(readableOn("#c5d5e7")).toBe("#0f172b");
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
