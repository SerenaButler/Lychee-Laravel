/**
 * SPDX-License-Identifier: MIT
 * Copyright (c) 2017-2018 Tobias Reich
 * Copyright (c) 2018-2026 LycheeOrg.
 */

import { describe, expect, it } from "vite-plus/test";
import { ref } from "vue";
import { usePendingSettings } from "@/v8/composables/settings/usePendingSettings";

const stored = () => ref([{ key: "title", value: "Old" }] as App.Http.Resources.Models.ConfigResource[]);

describe("unsaved settings", () => {
	it("prefers the edit over the stored value until it is reset", () => {
		const { modified, valueOf, update, reset } = usePendingSettings(stored());
		expect(valueOf("title")).toBe("Old");
		update("title", "New");
		update("title", "Newer");
		expect(valueOf("title")).toBe("Newer");
		expect(modified.value).toHaveLength(1);
		reset("title");
		expect(valueOf("title")).toBe("Old");
		expect(modified.value).toEqual([]);
	});

	it("keeps an empty value as an edit, as that is how a password is removed", () => {
		const { valueOf, update } = usePendingSettings(stored());
		update("title", "");
		expect(valueOf("title")).toBe("");
	});
});
