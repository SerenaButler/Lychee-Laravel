<template>
	<div class="flex flex-col items-stretch gap-6 xl:flex-row xl:items-start">
		<TabFrame v-if="activeTab" v-model:active="activeId" :tabs="tabLabels" class="flex-1">
			<slot v-if="activeTab.id === tabs[0].id" name="intro" />
			<SettingsCard
				v-for="section in visibleSections"
				:key="section.id"
				:icon="section.icon"
				:title="section.id === '' ? undefined : $t(`settings_layout.sections.${section.id}`)"
			>
				<div class="divide-y divide-default">
					<SettingRow
						v-for="config in section.configs"
						:key="config.key"
						:config="config"
						:value="valueOf(config.key) ?? config.value"
						:hint="hintOf(config)"
						:label="sourceOf(config) && $t(`settings_layout.picture_values.${sourceOf(config)}`)"
						:pending="props.modified.some((m) => m.key === config.key)"
						@update="(v) => update(config, v)"
						@reset="emits('reset', config.key)"
						@clear="emits('filled', config.key, '')"
					/>
				</div>
			</SettingsCard>
			<slot :name="activeTab.id" />
			<p v-if="missing" class="py-6 text-center text-muted">{{ $t("settings_layout.available_when", { setting: missing }) }}</p>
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
		</TabFrame>
		<SettingsPreview
			v-if="props.preview"
			:configs="props.configs"
			:value-of="valueOf"
			:active="activeTab?.id"
			class="settings-preview hidden w-80 shrink-0 rounded-lg border border-default bg-elevated p-4 xl:sticky xl:top-16 xl:flex"
		/>
	</div>
</template>
<script setup lang="ts">
import { computed, ref } from "vue";
import { storeToRefs } from "pinia";
import { trans } from "laravel-vue-i18n";
import SettingRow from "@/v8/components/settings/structured/SettingRow.vue";
import SettingsCard from "@/v8/components/settings/structured/SettingsCard.vue";
import TabFrame from "@/v8/components/settings/structured/TabFrame.vue";
import SettingsPreview from "@/v8/components/settings/structured/SettingsPreview.vue";
import { useTranslation } from "@/composables/useTranslation";
import { useLycheeStateStore } from "@/stores/LycheeState";
import {
	CATEGORY_TAB,
	HIDDEN_SETTINGS,
	LANDING_LAYOUTS,
	PICTURE_SOURCES,
	SOURCES_WITH_VALUE,
	buildTabs,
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
}>();

const emits = defineEmits<{
	filled: [key: string, value: string];
	reset: [key: string];
}>();

const { t, tDoc } = useTranslation();
const { is_expert_mode } = storeToRefs(useLycheeStateStore());

/** Without what this page never shows, and without what the chosen landing page layout does not use. */
const shownConfigs = computed(() =>
	props.configs.filter((c) => !HIDDEN_SETTINGS.includes(c.key) && (LANDING_LAYOUTS[c.key]?.includes(valueOf("landing_layout") ?? "") ?? true)),
);

const tabs = computed(() => buildTabs(props.layout, shownConfigs.value));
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
const showsExpert = computed(() => expertTabs.value[activeTab.value?.id ?? ""] ?? is_expert_mode.value);

/** The pending edit if there is one, else the stored value. */
function valueOf(key: string): string | undefined {
	return props.modified.find((m) => m.key === key)?.value ?? props.allConfigs.find((c) => c.key === key)?.value;
}

/** For a picture setting: where the picture comes from. */
function sourceOf(config: Config): string | undefined {
	const key = PICTURE_SOURCES[config.key];
	return key === undefined ? undefined : valueOf(key);
}

function isAvailable(config: Config): boolean {
	const source = sourceOf(config);
	return config.required_keys.every((k) => valueOf(k) === "1") && (source === undefined || SOURCES_WITH_VALUE.includes(source));
}

const visibleSections = computed(() =>
	(activeTab.value?.sections ?? [])
		.map((s) => ({ ...s, configs: s.configs.filter((c) => isAvailable(c) && (showsExpert.value || !c.is_expert)) }))
		.filter((s) => s.configs.length > 0),
);

const expertCount = computed(() => (activeTab.value?.sections ?? []).flatMap((s) => s.configs).filter((c) => c.is_expert && isAvailable(c)).length);

/** A tab with nothing to show: the switch that has to be turned on for it. */
const missing = computed(() => {
	if (visibleSections.value.length > 0 || expertCount.value > 0) {
		return undefined;
	}
	const key = activeTab.value?.sections[0]?.configs[0]?.required_keys.find((k) => valueOf(k) !== "1");
	const config = props.allConfigs.find((c) => c.key === key);
	return config ? t(`settings_layout.labels.${config.key}`, tDoc(config)) : undefined;
});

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
</script>
