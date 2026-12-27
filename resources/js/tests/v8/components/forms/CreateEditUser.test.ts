/**
 * SPDX-License-Identifier: MIT
 * Copyright (c) 2017-2018 Tobias Reich
 * Copyright (c) 2018-2026 LycheeOrg.
 */

// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { flushPromises, shallowMount } from "@vue/test-utils";
import { createPinia, setActivePinia } from "pinia";
import CreateEditUser from "@/v8/components/forms/users/CreateEditUser.vue";
import UserManagementService from "@/services/user-management-service";

vi.mock("@/services/user-management-service", () => ({ default: { edit: vi.fn(() => Promise.resolve()), create: vi.fn(() => Promise.resolve()) } }));
vi.mock("@/services/users-service", () => ({ default: { clearCount: vi.fn() } }));
vi.mock("@/services/init-service", () => ({ default: { fetchInitData: vi.fn(() => new Promise(() => {})) } }));
vi.mock("@/composables/useGlobalRights", () => ({ useGlobalRights: () => ({ rights: { value: undefined } }) }));
vi.mock("@/v8/composables/useAppToast", () => ({ useAppToast: () => ({ add: vi.fn() }) }));
vi.mock("laravel-vue-i18n", () => ({ trans: (key: string) => key }));

const frame = { name: "DialogFrame", emits: ["submit"], template: "<div><slot /></div>" };
const slot = { template: "<div><slot /></div>" };
const input = { name: "UInput", props: ["modelValue"], emits: ["update:modelValue"], template: "<input />" };

const alice = { id: 7, username: "alice", note: "keep me", may_upload: true, upload_trust_level: "check", quota_kb: null };

function mountDialog() {
	return shallowMount(CreateEditUser, {
		props: { visible: false, user: undefined, isEdit: false } as never,
		global: {
			stubs: { DialogFrame: frame, SettingsCard: slot, FormRow: slot, UInput: input, Input: input },
			mocks: { $t: (key: string) => key },
		},
	});
}

describe("v8 CreateEditUser", () => {
	beforeEach(() => {
		setActivePinia(createPinia());
		vi.clearAllMocks();
	});

	it("sends back the stored note of the edited user", async () => {
		const wrapper = mountDialog();
		await wrapper.setProps({ visible: true, user: alice, isEdit: true } as never);

		wrapper.findComponent(frame).vm.$emit("submit");
		await flushPromises();

		expect(UserManagementService.edit).toHaveBeenCalledWith(
			expect.objectContaining({ id: 7, username: "alice", note: "keep me", may_upload: true, upload_trust_level: "check" }),
		);
	});

	it("drops what was typed before when it is opened again", async () => {
		const wrapper = mountDialog();
		await wrapper.setProps({ visible: true, user: alice, isEdit: true } as never);
		wrapper.findComponent(input).vm.$emit("update:modelValue", "mallory");
		await wrapper.setProps({ visible: false } as never);
		await wrapper.setProps({ visible: true } as never);

		wrapper.findComponent(frame).vm.$emit("submit");
		await flushPromises();

		expect(UserManagementService.edit).toHaveBeenCalledWith(expect.objectContaining({ username: "alice" }));
	});
});
