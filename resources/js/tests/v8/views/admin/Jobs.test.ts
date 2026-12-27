/**
 * SPDX-License-Identifier: MIT
 * Copyright (c) 2017-2018 Tobias Reich
 * Copyright (c) 2018-2026 LycheeOrg.
 */

// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vite-plus/test";
import { flushPromises, shallowMount } from "@vue/test-utils";
import Jobs from "@/v8/views/admin/Jobs.vue";
import JobService from "@/services/jobs-service";

vi.mock("@/services/jobs-service", () => ({ default: { list: vi.fn() } }));
vi.mock("laravel-vue-i18n", () => ({ trans: (key: string) => key }));

const slot = { template: "<div><slot /></div>" };
const input = { name: "UInput", props: ["modelValue"], emits: ["update:modelValue"], template: "<input />" };
const radio = { name: "RadioChoice", props: ["modelValue", "options"], emits: ["update:modelValue"], template: "<div />" };

const job = (status: string, name: string) => ({ status, job: name, username: "alice", created_at: "2026-01-02T03:04:05Z" });
const answer = (data: unknown[], total = data.length) => ({ data: { data, meta: { total } } }) as never;

async function mountJobs() {
	const wrapper = shallowMount(Jobs, {
		global: {
			stubs: { AdminPage: slot, SettingsCard: slot, UInput: input, Input: input, RadioChoice: radio },
			mocks: { $t: (key: string) => key },
		},
	});
	await flushPromises();
	return { wrapper, names: () => wrapper.findAll("[data-status]").map((r) => r.findAll("[role=cell]")[3].text()) };
}

describe("v8 Jobs", () => {
	beforeEach(() => {
		vi.useFakeTimers();
	});
	afterEach(() => {
		vi.useRealTimers();
	});

	it("filters by status and text together", async () => {
		vi.mocked(JobService.list).mockResolvedValue(answer([job("success", "boat 1"), job("failure", "boat 2"), job("failure", "plane")]));
		const { wrapper, names } = await mountJobs();
		expect(names()).toEqual(["boat 1", "boat 2", "plane"]);

		wrapper.findComponent(radio).vm.$emit("update:modelValue", "failure");
		wrapper.findComponent(input).vm.$emit("update:modelValue", "BOAT");
		await flushPromises();

		expect(names()).toEqual(["boat 2"]);
	});

	it("offers only the statuses there are, and shows all again when the filtered one is gone", async () => {
		vi.mocked(JobService.list).mockResolvedValue(answer([job("started", "boat")]));
		const { wrapper, names } = await mountJobs();
		expect(wrapper.findComponent(radio).props("options")).toHaveLength(2);
		wrapper.findComponent(radio).vm.$emit("update:modelValue", "started");

		vi.mocked(JobService.list).mockResolvedValue(answer([job("success", "boat")]));
		await vi.advanceTimersByTimeAsync(2000);
		await flushPromises();

		expect(names()).toEqual(["boat"]);
	});

	it("says when there are more jobs than shown", async () => {
		vi.mocked(JobService.list).mockResolvedValue(answer([job("success", "boat")], 5));
		const { wrapper } = await mountJobs();
		expect(wrapper.text()).toContain("jobs.newest");
	});
});
