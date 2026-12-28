<template>
	<div class="flex flex-col items-stretch gap-6 xl:flex-row" :class="{ 'xl:items-start': !props.editor }">
		<slot name="aside" />
		<component
			:is="props.flat ? 'div' : TabFrame"
			v-if="activeTab"
			v-bind="props.flat ? {} : { tabs: tabLabels, active: activeId, 'onUpdate:active': (id: string) => (activeId = id) }"
			class="flex-1"
			:class="{ 'flex min-w-0 flex-col gap-5': props.flat }"
		>
			<slot v-if="activeTab.id === tabs[0].id" name="intro" />
			<SettingsCard
				v-for="section in visibleSections"
				:key="section.key"
				:icon="section.icon"
				:area="section.area"
				:title="section.id === '' ? undefined : $t(`settings_layout.sections.${section.id}`)"
			>
				<div class="divide-y divide-default">
					<template v-for="config in section.configs" :key="config.key">
						<ShiftRow
							v-if="SHIFTS[config.key]"
							:name="config.key"
							:label="t(`settings_layout.labels.${config.key}`, tDoc(config))"
							:distance="valueOf(config.key) ?? config.value"
							:direction="valueOf(SHIFTS[config.key].direction) ?? ''"
							:negative="SHIFTS[config.key].negative"
							:positive="SHIFTS[config.key].positive"
							:pending="isPending(config.key) || isPending(SHIFTS[config.key].direction)"
							:expert="config.is_expert"
							:class="{ 'opacity-60': isClosed(config) }"
							:inert="isClosed(config) || undefined"
							@update="(distance, direction) => updateShift(config, distance, direction)"
							@reset="[config.key, SHIFTS[config.key].direction].forEach((key) => emits('reset', key))"
						/>
						<SettingRow
							v-else
							:config="config"
							:value="valueOf(config.key) ?? config.value"
							:hint="hintOf(config)"
							:class="{ 'opacity-60': isClosed(config) }"
							:inert="isClosed(config) || undefined"
							:label="sourceOf(config) && $t(`settings_layout.picture_values.${sourceOf(config)}`)"
							:pending="isPending(config.key)"
							:only="config.key === 'landing_animation_preset' ? LANDING_ANIMATIONS[valueOf('landing_layout') ?? ''] : undefined"
							@update="(v) => update(config, v)"
							@reset="emits('reset', config.key)"
							@clear="emits('filled', config.key, '')"
						/>
					</template>
				</div>
			</SettingsCard>
			<slot v-if="!props.flat" :name="activeTab.id" />
			<p v-if="missing" class="py-6 text-center text-muted">{{ $t("settings_layout.available_when", { setting: missing }) }}</p>
			<UButton
				v-if="expertCount > 0 && !props.editor && !props.flat"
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
		</component>
		<SettingsPreview
			v-if="props.preview"
			:configs="props.configs"
			:value-of="valueOf"
			:active="activeTab?.id"
			class="settings-preview hidden w-80 shrink-0 rounded-lg border border-default bg-elevated p-4 xl:sticky xl:top-(--settings-top) xl:flex"
		/>
	</div>
</template>
<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { storeToRefs } from "pinia";
import { trans } from "laravel-vue-i18n";
import SettingRow from "@/v8/components/settings/structured/SettingRow.vue";
import SettingsCard from "@/v8/components/settings/structured/SettingsCard.vue";
import ShiftRow from "@/v8/components/settings/structured/ShiftRow.vue";
import TabFrame from "@/v8/components/settings/structured/TabFrame.vue";
import SettingsPreview from "@/v8/components/settings/structured/SettingsPreview.vue";
import { useTranslation } from "@/composables/useTranslation";
import { useLycheeStateStore } from "@/stores/LycheeState";
import {
	CATEGORY_TAB,
	HIDDEN_SETTINGS,
	LANDING_ANIMATIONS,
	LANDING_LAYOUTS,
	PICTURE_SOURCES,
	SHIFTS,
	SHIFT_DIRECTIONS,
	buildTabs,
	hasUse,
	type SettingsTab,
} from "@/v8/utils/settingsLayout";

type Config = App.Http.Resources.Models.ConfigResource;
type Change = App.Http.Resources.Editable.EditableConfigResource;

/** A settings category in tabs and sections, layout in `settingsLayout.ts`. A slot named after a tab adds to it. */
const props = defineProps<{
	layout: readonly SettingsTab[];
	configs: Config[];
	/** Name of the category, for a layout with one tab named after it. */
	title?: string;
	/** Every config across all categories, as a required key may live elsewhere. */
	allConfigs: Config[];
	modified: Change[];
	/** Show the gallery preview beside the settings. */
	preview?: boolean;
	/** Further tabs that hold nothing but their slot. */
	slotTabs?: readonly { id: string; icon: string }[];
	/** Landing page editor: every setting in sight, also while the landing page itself is still turned off. */
	editor?: boolean;
	/** For the page with all settings: no tabs, and what is not available yet is shown but cannot be changed. */
	flat?: boolean;
	/** For the search: expert settings are listed while expert mode is off, but cannot be changed. */
	lockExperts?: boolean;
}>();

const emits = defineEmits<{
	filled: [key: string, value: string];
	reset: [key: string];
}>();

const { t, tDoc } = useTranslation();
const { is_expert_mode } = storeToRefs(useLycheeStateStore());

/** Without what this page never shows, and without what the chosen landing page layout does not use. */
const shownConfigs = computed(() =>
	props.configs.filter(
		(c) =>
			!HIDDEN_SETTINGS.includes(c.key) &&
			!SHIFT_DIRECTIONS.includes(c.key) &&
			(props.flat || (LANDING_LAYOUTS[c.key]?.includes(valueOf("landing_layout") ?? "") ?? true)),
	),
);

const tabs = computed(() => [...buildTabs(props.layout, shownConfigs.value), ...(props.slotTabs ?? []).map((tab) => ({ ...tab, sections: [] }))]);
const tabLabels = computed(() =>
	tabs.value.map((tab) => ({
		id: tab.id,
		icon: tab.icon,
		label: tab.id === CATEGORY_TAB && props.title ? props.title : trans(`settings_layout.tabs.${tab.id}`),
	})),
);
const chosenId = ref<string>();
const activeTab = computed(() => tabs.value.find((tab) => tab.id === chosenId.value) ?? tabs.value[0]);
const activeId = computed<string>({
	get: () => activeTab.value?.id ?? "",
	set: (id) => {
		chosenId.value = id;
	},
});

const expertTabs = ref<Record<string, boolean>>({});
// The switch in the header counts for every tab, also those opened or closed by hand before.
watch(is_expert_mode, () => {
	expertTabs.value = {};
});
const showsExpert = computed(() => props.editor || (expertTabs.value[activeTab.value?.id ?? ""] ?? is_expert_mode.value));

/** The pending edit if there is one, else the stored value. */
function valueOf(key: string): string | undefined {
	return props.modified.find((m) => m.key === key)?.value ?? props.allConfigs.find((c) => c.key === key)?.value;
}

/** For a picture setting: where the picture comes from. */
function sourceOf(config: Config): string | undefined {
	const key = PICTURE_SOURCES[config.key];
	return key === undefined ? undefined : valueOf(key);
}

/** What has to be turned on before a setting can be used, only on the page with all settings. */
function requirementOf(config: Config): string | undefined {
	return props.flat ? config.required_keys.find((k) => valueOf(k) !== "1") : undefined;
}

function isAvailable(config: Config): boolean {
	return (
		hasUse(config.key, valueOf) &&
		config.required_keys.every((k) => props.flat || valueOf(k) === "1" || (props.editor && k === "landing_page_enable"))
	);
}

/** Shown although expert mode is off, but not to be changed. */
function isLocked(config: Config): boolean {
	return props.lockExperts === true && config.is_expert && !is_expert_mode.value;
}

function isClosed(config: Config): boolean {
	return isLocked(config) || requirementOf(config) !== undefined;
}

const visibleSections = computed(() =>
	(props.flat ? tabs.value : activeTab.value ? [activeTab.value] : [])
		.flatMap((tab) =>
			tab.sections.map((s) => ({
				...s,
				key: `${tab.id}-${s.id}`,
				area: props.flat && tabs.value.length > 1 ? trans(`settings_layout.tabs.${tab.id}`) : undefined,
				configs: s.configs.filter((c) => isAvailable(c) && (showsExpert.value || !c.is_expert || props.lockExperts)),
			})),
		)
		.filter((s) => s.configs.length > 0),
);

const expertCount = computed(() => (activeTab.value?.sections ?? []).flatMap((s) => s.configs).filter((c) => c.is_expert && isAvailable(c)).length);

function labelOf(key: string | undefined): string | undefined {
	const config = props.allConfigs.find((c) => c.key === key);
	return config ? t(`settings_layout.labels.${config.key}`, tDoc(config)) : undefined;
}

/** A tab with nothing to show: the switch that has to be turned on for it. */
const missing = computed(() => {
	if (visibleSections.value.length > 0 || expertCount.value > 0) {
		return undefined;
	}
	return labelOf(activeTab.value?.sections[0]?.configs[0]?.required_keys.find((k) => valueOf(k) !== "1"));
});

function isPending(key: string): boolean {
	return props.modified.some((m) => m.key === key);
}

/** On a switch that is off: how many settings turning it on brings back. */
function hintOf(config: Config): string | undefined {
	if (props.flat) {
		const setting = isLocked(config) ? trans("settings.all.expert_settings") : labelOf(requirementOf(config));
		return setting ? trans("settings_layout.available_when", { setting }) : undefined;
	}
	if (config.type !== "0|1" || valueOf(config.key) === "1") {
		return undefined;
	}
	const count = props.configs.filter((c) => c.required_keys.includes(config.key)).length;
	return count > 0 ? trans("settings_layout.unlocks", { count: String(count) }) : undefined;
}

function updateShift(config: Config, distance: string, direction: string): void {
	update(config, distance);
	const other = props.allConfigs.find((c) => c.key === SHIFTS[config.key].direction);
	if (other) {
		update(other, direction);
	}
}

function update(config: Config, value: string): void {
	// Another source needs another kind of value; back at the stored source the stored value fits again.
	const picture = Object.keys(PICTURE_SOURCES).find((key) => PICTURE_SOURCES[key] === config.key);
	if (picture !== undefined) {
		if (value === config.value) {
			emits("reset", picture);
		} else {
			emits("filled", picture, "");
		}
	}
	if (value === config.value) {
		emits("reset", config.key);
	} else {
		emits("filled", config.key, value);
	}
}
</script>
