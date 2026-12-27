<template>
	<QuickSetup
		v-if="isSetupOpen"
		:configs="props.configs"
		:value-of="valueOf"
		@close="closeSetup"
		@apply="
			(changes) => {
				emits('apply', changes);
				closeSetup();
			}
		"
	/>
	<div v-else class="flex flex-col gap-6">
		<div class="flex flex-wrap items-center gap-4 settings-banner rounded-lg border border-primary/40 px-5 py-4">
			<UIcon name="lucide:wand-sparkles" class="size-7 text-primary" />
			<div class="flex-1 basis-60">
				<p class="text-lg font-semibold text-highlighted">{{ $t("settings_layout.setup.title") }}</p>
				<p class="text-toned">{{ $t("settings_layout.setup.intro") }}</p>
			</div>
			<UButton color="primary" size="lg" class="px-6 font-semibold" @click="openSetup">{{ $t("settings_layout.setup.start") }}</UButton>
		</div>

		<div class="flex flex-col items-stretch gap-6 xl:flex-row xl:items-start">
			<div class="min-w-0 flex-1">
				<div
					role="tablist"
					:aria-label="$t('settings_layout.areas')"
					class="no-scrollbar relative z-10 -mb-px flex items-end gap-1 overflow-x-auto overflow-y-hidden px-3"
				>
					<button
						v-for="(tab, i) in tabs"
						:id="`settings-tab-${tab.id}`"
						:key="tab.id"
						type="button"
						role="tab"
						:aria-selected="tab.id === activeTab?.id"
						:aria-controls="`settings-panel-${tab.id}`"
						:tabindex="tab.id === activeTab?.id ? 0 : -1"
						class="flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-t-lg border border-accented px-3.5 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-primary"
						:class="
							tab.id === activeTab?.id
								? 'h-12 border-t-4 border-t-primary bg-(--settings-panel) font-semibold text-highlighted [border-bottom-color:var(--settings-panel)]'
								: 'h-10 bg-elevated text-toned hover:bg-accented'
						"
						@click="activeId = tab.id"
						@keydown="(e) => onTabKey(e, i)"
					>
						<UIcon :name="tab.icon" class="size-4.5" :class="{ 'text-primary': tab.id === activeTab?.id }" />
						{{ $t(`settings_layout.tabs.${tab.id}`) }}
					</button>
				</div>

				<div
					v-if="activeTab"
					:id="`settings-panel-${activeTab.id}`"
					role="tabpanel"
					:aria-labelledby="`settings-tab-${activeTab.id}`"
					class="flex flex-col gap-5 rounded-lg border border-accented bg-(--settings-panel) p-5"
				>
					<SettingsCard
						v-for="section in visibleSections"
						:key="section.id"
						:icon="section.icon"
						:title="$t(`settings_layout.sections.${section.id}`)"
					>
						<div class="divide-y divide-default">
							<SettingRow
								v-for="config in section.configs"
								:key="config.key"
								:config="config"
								:value="valueOf(config.key) ?? config.value"
								:hint="hintOf(config)"
								@update="(v) => update(config, v)"
							/>
						</div>
					</SettingsCard>
					<UButton
						v-if="expertCount > 0"
						block
						color="primary"
						variant="subtle"
						size="lg"
						icon="lucide:sliders-horizontal"
						:aria-expanded="showsExpert"
						@click="expertTabs[activeTab.id] = !showsExpert"
					>
						{{ showsExpert ? $t("settings_layout.hide_advanced") : $t("settings_layout.show_advanced", { count: String(expertCount) }) }}
					</UButton>
				</div>
			</div>
			<SettingsPreview
				:configs="props.configs"
				:value-of="valueOf"
				:active="activeTab?.id"
				class="settings-preview hidden w-80 shrink-0 rounded-lg border border-default bg-elevated p-4 xl:sticky xl:top-16 xl:flex"
			/>
		</div>
	</div>
</template>
<script setup lang="ts">
import { computed, nextTick, ref } from "vue";
import { storeToRefs } from "pinia";
import { trans } from "laravel-vue-i18n";
import QuickSetup from "@/v8/components/settings/structured/QuickSetup.vue";
import SettingRow from "@/v8/components/settings/structured/SettingRow.vue";
import SettingsCard from "@/v8/components/settings/structured/SettingsCard.vue";
import SettingsPreview from "@/v8/components/settings/structured/SettingsPreview.vue";
import { useLycheeStateStore } from "@/stores/LycheeState";
import { useLtRorRtL } from "@/utils/Helpers";
import { buildTabs, type SettingsTab } from "@/v8/utils/settingsLayout";

type Config = App.Http.Resources.Models.ConfigResource;
type Change = App.Http.Resources.Editable.EditableConfigResource;

/** A settings category in tabs and sections, with the quick setup in front (layout in `settingsLayout.ts`). */
const props = defineProps<{
	layout: readonly SettingsTab[];
	configs: Config[];
	/** Every config across all categories, as a required key may live elsewhere. */
	allConfigs: Config[];
	modified: Change[];
}>();

const emits = defineEmits<{
	filled: [key: string, value: string];
	reset: [key: string];
	/** Changes confirmed in the quick setup, to be saved at once. */
	apply: [changes: Change[]];
}>();

const { isLTR } = useLtRorRtL();
const { is_expert_mode } = storeToRefs(useLycheeStateStore());

const tabs = computed(() => buildTabs(props.layout, props.configs));
const activeId = ref<string>();
const activeTab = computed(() => tabs.value.find((tab) => tab.id === activeId.value) ?? tabs.value[0]);

const expertTabs = ref<Record<string, boolean>>({});
const showsExpert = computed(() => expertTabs.value[activeTab.value?.id ?? ""] ?? is_expert_mode.value);

/** The pending edit if there is one, else the stored value. */
function valueOf(key: string): string | undefined {
	return props.modified.find((m) => m.key === key)?.value ?? props.allConfigs.find((c) => c.key === key)?.value;
}

function isAvailable(config: Config): boolean {
	return config.required_keys.every((k) => valueOf(k) === "1");
}

const visibleSections = computed(() =>
	(activeTab.value?.sections ?? [])
		.map((s) => ({ ...s, configs: s.configs.filter((c) => isAvailable(c) && (showsExpert.value || !c.is_expert)) }))
		.filter((s) => s.configs.length > 0),
);

const expertCount = computed(() => (activeTab.value?.sections ?? []).flatMap((s) => s.configs).filter((c) => c.is_expert && isAvailable(c)).length);

/** On a switch that is off: how many settings turning it on brings back. */
function hintOf(config: Config): string | undefined {
	if (config.type !== "0|1" || valueOf(config.key) === "1") {
		return undefined;
	}
	const count = props.configs.filter((c) => c.required_keys.includes(config.key)).length;
	return count > 0 ? trans("settings_layout.unlocks", { count: String(count) }) : undefined;
}

function update(config: Config, value: string): void {
	if (value === config.value) {
		emits("reset", config.key);
	} else {
		emits("filled", config.key, value);
	}
}

function onTabKey(event: KeyboardEvent, index: number): void {
	const last = tabs.value.length - 1;
	const forward = isLTR() ? "ArrowRight" : "ArrowLeft";
	const backward = isLTR() ? "ArrowLeft" : "ArrowRight";
	const target = { [forward]: index === last ? 0 : index + 1, [backward]: index === 0 ? last : index - 1, Home: 0, End: last }[event.key];
	if (target === undefined) {
		return;
	}
	event.preventDefault();
	activeId.value = tabs.value[target].id;
	nextTick(() => document.getElementById(`settings-tab-${tabs.value[target].id}`)?.focus());
}

const isSetupOpen = ref(false);
function openSetup(): void {
	isSetupOpen.value = true;
	window.scrollTo({ top: 0 });
}
function closeSetup(): void {
	isSetupOpen.value = false;
	window.scrollTo({ top: 0 });
}
</script>
