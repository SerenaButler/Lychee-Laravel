/**
 * SPDX-License-Identifier: MIT
 * Copyright (c) 2017-2018 Tobias Reich
 * Copyright (c) 2018-2026 LycheeOrg.
 */

// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { shallowMount } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import SetSharedAlbumsVisibility from "@/v8/components/forms/profile/SetSharedAlbumsVisibility.vue";
import { useUserStore } from "@/stores/UserState";

vi.mock("@/services/profile-service", () => ({ default: { updateSharedAlbumsVisibility: vi.fn() } }));
vi.mock("@/v8/composables/useAppToast", () => ({ useAppToast: () => ({ add: vi.fn() }) }));
vi.mock("laravel-vue-i18n", () => ({ trans: (key: string) => key }));

const slot = { template: "<div><slot /></div>" };
const radio = { name: "RadioChoice", props: ["modelValue"], emits: ["update:modelValue"], template: "<div />" };

describe("v8 SetSharedAlbumsVisibility", () => {
	beforeEach(() => {
		setActivePinia(createPinia());
	});

	it("shows the stored choice when the user is loaded after the form", async () => {
		const wrapper = shallowMount(SetSharedAlbumsVisibility, {
			global: { stubs: { SettingsCard: slot, FormRow: slot, RadioChoice: radio }, mocks: { $t: (key: string) => key } },
		});
		expect(wrapper.findComponent(radio).exists()).toBe(false);

		useUserStore().user = { id: 5, shared_albums_visibility: "separate" } as never;
		await wrapper.vm.$nextTick();

		expect(wrapper.findComponent(radio).props("modelValue")).toBe("separate");
	});
});
