/**
 * SPDX-License-Identifier: MIT
 * Copyright (c) 2017-2018 Tobias Reich
 * Copyright (c) 2018-2026 LycheeOrg.
 */

import { beforeEach, describe, expect, it } from "vite-plus/test";
import { useSettingsLook } from "@/v8/composables/settings/useSettingsLook";

describe("settings looks (FR-146-14)", () => {
	beforeEach(() => localStorage.clear());

	it("starts with Light (S-146-15)", () => {
		expect(useSettingsLook().lookAttributes.value["data-look"]).toBe("light");
	});

	it("keeps the stored choice and falls back to Light for an unknown one (S-146-16)", () => {
		localStorage.setItem("lychee-settings-look", "bold");
		expect(useSettingsLook().look.value).toBe("bold");

		localStorage.setItem("lychee-settings-look", "neon");
		expect(useSettingsLook().look.value).toBe("light");
	});
});
