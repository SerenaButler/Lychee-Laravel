/**
 * SPDX-License-Identifier: MIT
 * Copyright (c) 2017-2018 Tobias Reich
 * Copyright (c) 2018-2026 LycheeOrg.
 */

import { computed } from "vue";
import { useLocalStorage } from "@vueuse/core";
import { DEFAULT_LOOK, SETTINGS_LOOKS, completeColors, lookVariables, type LookColors, type SettingsLook } from "@/v8/utils/settingsLooks";

/** Colour look of the settings pages, kept per browser; anything unknown in the storage falls back to the standard look. */
export function useSettingsLook() {
	const storedLook = useLocalStorage<string>("lychee-settings-look", DEFAULT_LOOK);
	const look = computed<SettingsLook>({
		get: () => SETTINGS_LOOKS.find((l) => l === storedLook.value) ?? DEFAULT_LOOK,
		set: (value) => {
			storedLook.value = value;
		},
	});

	const storedColors = useLocalStorage<Partial<LookColors>>("lychee-settings-look-colors", {});
	const lookColors = computed<LookColors>({
		get: () => completeColors(storedColors.value),
		set: (value) => {
			storedColors.value = value;
		},
	});

	/** For the `.settings-page` element. */
	const lookAttributes = computed(() => ({
		"data-look": look.value,
		style: look.value === "custom" ? lookVariables(lookColors.value) : undefined,
	}));

	return { look, lookColors, lookAttributes };
}
