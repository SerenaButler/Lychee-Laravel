<template>
	<div class="flex flex-col gap-8">
		<template v-if="is_old_style">
			<!-- A row stays mounted once mounted, so a field keeps its edit on screen while the query changes (FR-139-07). -->
			<template v-for="category in props.configs" :key="category.cat">
				<SettingsCard
					v-if="category.configs.some((c) => mountedKeys.has(c.key))"
					v-show="shownCategories.has(category.cat)"
					:title="tCatName({ key: category.cat, name: category.name })"
				>
					<div class="p-5">
						<ConfigGroup
							v-model:hovered-required-keys="hoveredRequiredKeys"
							:configs="category.configs.filter((c) => mountedKeys.has(c.key))"
							:all-configs="allConfigs"
							:modified="props.modified"
							:visible-keys="visibleKeys"
							:dim-experts="true"
							@filled="filled"
							@reset="reset"
						/>
					</div>
				</SettingsCard>
			</template>
		</template>
		<section v-for="category in is_old_style ? [] : shownMatches" :key="category.cat">
			<h2 class="mb-3 flex items-center gap-3 px-1 text-lg font-semibold text-highlighted">
				<UIcon :name="CATEGORY_ICONS[category.cat] ?? DEFAULT_CATEGORY_ICON" class="size-6 shrink-0 text-primary" />{{
					tCatName({ key: category.cat, name: category.name })
				}}
			</h2>
			<StructuredSettings
				flat
				lock-experts
				:layout="SETTINGS_LAYOUTS[category.cat] ?? plainLayout(category.cat, category.configs)"
				:configs="category.configs"
				:all-configs="allConfigs"
				:modified="props.modified"
				@filled="filled"
				@reset="reset"
			/>
		</section>
		<UEmpty v-if="props.matches.length === 0" icon="lucide:search-x" :title="$t('settings.search.no_results')" class="w-full mt-6" />
	</div>
</template>
<script setup lang="ts">
import { computed, onBeforeUnmount, reactive, ref, watch } from "vue";
import ConfigGroup from "@/v8/components/settings/ConfigGroup.vue";
import SettingsCard from "@/v8/components/settings/structured/SettingsCard.vue";
import StructuredSettings from "@/v8/components/settings/structured/StructuredSettings.vue";
import { useLycheeStateStore } from "@/stores/LycheeState";
import { CATEGORY_ICONS, DEFAULT_CATEGORY_ICON, SETTINGS_LAYOUTS, plainLayout } from "@/v8/utils/settingsLayout";
import { storeToRefs } from "pinia";
import { useTranslation } from "@/composables/useTranslation";

const props = defineProps<{
	configs: App.Http.Resources.Models.ConfigCategoryResource[];
	// The shown matching settings per category, from `filterConfigCategories` (FR-139-02, FR-139-04).
	matches: App.Http.Resources.Models.ConfigCategoryResource[];
	modified: App.Http.Resources.Editable.EditableConfigResource[];
}>();

const emits = defineEmits<{
	filled: [key: string, value: string];
	reset: [key: string];
}>();

const { tCatName } = useTranslation();
const { is_old_style } = storeToRefs(useLycheeStateStore());

const allConfigs = computed(() => props.configs.flatMap((c) => c.configs));
const shownCategories = computed(() => new Set(props.matches.map((c) => c.cat)));
const visibleKeys = computed(() => new Set(props.matches.flatMap((c) => c.configs.map((config) => config.key))));

// One hover state for every group: a required setting may sit in another category (FR-139-03).
const hoveredRequiredKeys = ref<string[]>([]);

// Mounting every field at once blocked the first keystroke for about a second (NFR-139-02): the rows mount in
// chunks of 40, one chunk a frame, the shown ones first.
const ROWS_PER_FRAME = 40;
const mountedKeys = reactive(new Set<string>());
let frame = 0;
let timer = 0;

function mountChunk() {
	// A stable sort: the shown rows first, both parts in loaded order.
	const pending = allConfigs.value
		.filter((c) => !mountedKeys.has(c.key))
		.sort((a, b) => Number(visibleKeys.value.has(b.key)) - Number(visibleKeys.value.has(a.key)));
	pending.slice(0, ROWS_PER_FRAME).forEach((c) => mountedKeys.add(c.key));
	if (pending.length > ROWS_PER_FRAME) {
		// Right after the next paint, so the first chunk shows with the keystroke and each chunk gets a frame.
		frame = requestAnimationFrame(() => (timer = window.setTimeout(mountChunk)));
	}
}

function stop() {
	cancelAnimationFrame(frame);
	clearTimeout(timer);
}

// The rows of the new style take their value from the page, so only the matches are mounted, in chunks as well.
const limit = ref(ROWS_PER_FRAME);
const shownMatches = computed(() => {
	let left = limit.value;
	return props.matches
		.map((category) => {
			const configs = category.configs.slice(0, Math.max(left, 0));
			left -= category.configs.length;
			return { ...category, configs };
		})
		.filter((category) => category.configs.length > 0);
});

function growMatches() {
	if (limit.value < visibleKeys.value.size) {
		frame = requestAnimationFrame(
			() =>
				(timer = window.setTimeout(() => {
					limit.value += ROWS_PER_FRAME;
					growMatches();
				})),
		);
	}
}

// A reload can bring new keys (saving `enable_se_preview` adds the SE settings): the chain starts again, still one.
// The same matches after a save stay as they are, so the page does not jump.
watch(
	[allConfigs, is_old_style, () => [...visibleKeys.value].join()],
	([, isOld, keys], [, , previousKeys]) => {
		stop();
		if (isOld) {
			mountChunk();
			return;
		}
		if (keys !== previousKeys) {
			limit.value = ROWS_PER_FRAME;
		}
		growMatches();
	},
	{ immediate: true },
);
onBeforeUnmount(stop);

function filled(key: string, value: string) {
	emits("filled", key, value);
}

function reset(configKey: string) {
	emits("reset", configKey);
}
</script>
