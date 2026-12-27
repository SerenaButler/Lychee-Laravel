/**
 * SPDX-License-Identifier: MIT
 * Copyright (c) 2017-2018 Tobias Reich
 * Copyright (c) 2018-2026 LycheeOrg.
 */

import { ref, type Ref } from "vue";

/** Unsaved edits of a settings page, kept apart from the stored values. */
export function usePendingSettings(stored: Ref<App.Http.Resources.Models.ConfigResource[]>) {
	const modified = ref<App.Http.Resources.Editable.EditableConfigResource[]>([]);

	/** The pending edit if there is one, else the stored value. */
	function valueOf(key: string): string | undefined {
		return modified.value.find((m) => m.key === key)?.value ?? stored.value.find((c) => c.key === key)?.value;
	}

	function update(key: string, value: string): void {
		const pending = modified.value.find((m) => m.key === key);
		if (pending) {
			pending.value = value;
		} else {
			modified.value.push({ key, value });
		}
	}

	function reset(key: string): void {
		modified.value = modified.value.filter((m) => m.key !== key);
	}

	return { modified, valueOf, update, reset };
}
