<template>
	<AdminPage :title="$t('jobs.title')">
		<div v-if="jobs === undefined" class="flex justify-center py-12">
			<LycheeLoadingIcon fast class="text-3xl" />
		</div>
		<SettingsCard v-else-if="jobs.length === 0">
			<p class="px-4 py-12 text-center text-toned">{{ $t("jobs.no_data") }}</p>
		</SettingsCard>
		<SettingsCard v-else icon="lucide:list-checks" :title="$t('jobs.title')">
			<div class="flex flex-col gap-4 border-b border-accented px-4 py-4 sm:px-5">
				<div class="flex h-2 w-full overflow-hidden rounded-full bg-elevated" aria-hidden="true">
					<div v-for="s in present" :key="s.status" :class="BAR[s.status]" :style="{ width: `${(s.count * 100) / jobs.length}%` }" />
				</div>
				<div class="flex flex-wrap items-center gap-3">
					<UInput v-model="search" size="lg" icon="lucide:search" :placeholder="$t('jobs.search')" class="w-full sm:w-80" />
					<RadioChoice v-model="filter" :options="filterOptions" name="job_status" :label="$t('jobs.col_status')" />
				</div>
				<p v-if="total > jobs.length" class="text-sm text-muted">
					{{ $t("jobs.newest", { count: String(jobs.length), total: String(total) }) }}
				</p>
			</div>

			<!-- The page scrolls, not the table. Rows off screen are not rendered (`content-visibility`). -->
			<div role="table" :aria-label="$t('jobs.title')" class="text-sm">
				<div
					role="row"
					class="sticky top-(--ui-header-height) z-10 hidden border-b border-accented bg-elevated px-5 py-2.5 font-semibold text-highlighted md:grid"
					:class="COLUMNS"
				>
					<span role="columnheader">{{ $t("jobs.col_date") }}</span>
					<span role="columnheader">{{ $t("jobs.col_status") }}</span>
					<span role="columnheader">{{ $t("jobs.col_username") }}</span>
					<span role="columnheader">{{ $t("jobs.col_job") }}</span>
				</div>
				<div
					v-for="job in shown"
					:key="job.key"
					role="row"
					:data-status="job.status"
					class="grid grid-cols-2 gap-y-1 border-b border-default px-4 py-2.5 [contain-intrinsic-size:auto_2.6rem] [content-visibility:auto] last:border-b-0 hover:bg-primary/5 sm:px-5"
					:class="COLUMNS"
				>
					<span role="cell" class="whitespace-nowrap text-toned">{{ job.date }}</span>
					<span role="cell" class="flex items-center gap-2 max-md:justify-end">
						<span class="size-2 shrink-0 rounded-full" :class="BAR[job.status]" />
						<span class="font-medium text-highlighted">{{ translateStatus(job.status) }}</span>
					</span>
					<span role="cell" class="truncate text-toned max-md:hidden">{{ job.username }}</span>
					<span role="cell" class="break-words text-highlighted max-md:col-span-2 md:truncate" :title="job.job">{{ job.job }}</span>
				</div>
			</div>
			<p v-if="shown.length === 0" class="px-4 py-12 text-center text-toned">{{ $t("jobs.no_match") }}</p>
		</SettingsCard>
	</AdminPage>
</template>
<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from "vue";
import JobService from "@/services/jobs-service";
import LycheeLoadingIcon from "@/v8/components/LycheeLoadingIcon.vue";
import AdminPage from "@/v8/components/settings/structured/AdminPage.vue";
import RadioChoice from "@/v8/components/settings/structured/RadioChoice.vue";
import SettingsCard from "@/v8/components/settings/structured/SettingsCard.vue";
import { trans } from "laravel-vue-i18n";

type Job = App.Http.Resources.Models.JobHistoryResource;

/** Every status with the colour of its share in the bar and of its dot. */
const BAR: Readonly<Record<string, string>> = {
	started: "bg-primary",
	ready: "bg-warning",
	failure: "bg-error",
	success: "bg-success",
	skipped: "bg-accented",
};
const COLUMNS = "gap-x-6 md:grid-cols-[11rem_7rem_9rem_minmax(0,1fr)]";

const jobs = ref<Job[] | undefined>(undefined);
const total = ref(0);
const search = ref("");
/** Empty: every status. */
const filter = ref<string | undefined>("");
const shouldScroll = ref(true);

const present = computed(() =>
	Object.keys(BAR)
		.map((status) => ({ status, count: jobs.value?.filter((j) => j.status === status).length ?? 0 }))
		.filter((s) => s.count > 0),
);
const filterOptions = computed(() => [
	{ value: "", label: `${trans("jobs.all")} (${jobs.value?.length ?? 0})` },
	...present.value.map((s) => ({ value: s.status, label: `${translateStatus(s.status)} (${s.count})` })),
]);

const rows = computed(() => (jobs.value ?? []).map((j, key) => ({ ...j, key, date: new Date(j.created_at).toLocaleString() })));
const shown = computed(() => {
	const term = search.value.trim().toLowerCase();
	return rows.value.filter(
		(j) => (!filter.value || j.status === filter.value) && (term === "" || `${j.job} ${j.username} ${j.date}`.toLowerCase().includes(term)),
	);
});

async function load(): Promise<void> {
	return JobService.list().then((response) => {
		jobs.value = response.data.data;
		total.value = response.data.meta.total;
		// The last job of the filtered status has finished: its radio button is gone, so show all again.
		if (!present.value.some((s) => s.status === filter.value)) {
			filter.value = "";
		}
	});
}

function translateStatus(status: string): string {
	return status in BAR ? trans(`jobs.${status}`) : status;
}

const intervalId = setInterval(() => {
	if (jobs.value === undefined) {
		return;
	}
	if (jobs.value.some((j) => j.status === "ready" || j.status === "started")) {
		load().then(() => {
			// Auto-scroll to the latest started job, unless someone is reading or searching.
			if (shouldScroll.value && search.value === "" && !filter.value) {
				Array.from(document.querySelectorAll('[role="row"][data-status="started"]'))
					.at(-1)
					?.scrollIntoView({ behavior: "smooth", block: "center" });
			}
		});
		return;
	}
	window.clearInterval(intervalId);
}, 2000);

let resume: ReturnType<typeof setTimeout> | undefined;
function pauseAutoScroll() {
	shouldScroll.value = false;
	clearTimeout(resume);
	// Again after 10 seconds without scrolling.
	resume = setTimeout(() => {
		shouldScroll.value = true;
	}, 10000);
}

onMounted(() => {
	window.addEventListener("scroll", pauseAutoScroll, { capture: true, passive: true });
	load();
});
onUnmounted(() => {
	window.removeEventListener("scroll", pauseAutoScroll, { capture: true });
	clearTimeout(resume);
	window.clearInterval(intervalId);
});
</script>
