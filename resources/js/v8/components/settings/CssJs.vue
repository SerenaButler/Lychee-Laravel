<template>
	<SettingsCard v-for="editor in editors" :key="editor.id" :icon="editor.icon" :title="editor.title">
		<SettingRow
			v-if="switchOf(editor.id)"
			class="border-b border-default"
			:config="switchOf(editor.id)!"
			:value="switchOf(editor.id)!.value"
			:pending="false"
			@update="(value) => turn(editor.id, value)"
		/>
		<div class="flex flex-col gap-4 p-4 sm:p-5">
			<UTextarea
				v-model="editor.text.value"
				:aria-label="editor.title"
				class="w-full"
				:ui="{ base: 'min-h-[55dvh] font-mono text-sm leading-relaxed' }"
				spellcheck="false"
				autocapitalize="off"
				autocomplete="off"
			/>
			<UButton
				size="lg"
				class="min-w-28 self-end justify-center"
				:disabled="editor.text.value === undefined || editor.text.value === editor.stored.value"
				@click="editor.save"
				>{{ editor.button }}</UButton
			>
		</div>
	</SettingsCard>
</template>
<script setup lang="ts">
import SettingsService from "@/services/settings-service";
import { trans } from "laravel-vue-i18n";
import { useAppToast } from "@/v8/composables/useAppToast";
import { useSettingsStore } from "@/stores/SettingsState";
import { onMounted } from "vue";
import { ref } from "vue";
import SettingRow from "@/v8/components/settings/structured/SettingRow.vue";
import SettingsCard from "@/v8/components/settings/structured/SettingsCard.vue";

/** The custom code, each with a switch that keeps it saved but not loaded. */
const props = defineProps<{ configs: App.Http.Resources.Models.ConfigResource[] }>();

const toast = useAppToast();
const settingsStore = useSettingsStore();

function switchOf(id: string): App.Http.Resources.Models.ConfigResource | undefined {
	return props.configs.find((c) => c.key === `custom_${id}_enabled`);
}

/** Saves at once. Only a fresh page shows the effect, so it is loaded again unless unsaved work would be lost. */
function turn(id: string, value: string): void {
	const configs = [{ key: `custom_${id}_enabled`, value }];
	settingsStore
		.write(configs, () => SettingsService.setConfigs({ configs }).then((response) => response.data))
		.then((done) => {
			if (!done) {
				return;
			}
			if (settingsStore.modified.length === 0 && editors.every((e) => e.text.value === e.stored.value)) {
				window.location.reload();
				return;
			}
			toast.add({ severity: "success", summary: trans("settings.toasts.change_saved"), detail: trans("settings.toasts.reload"), life: 5000 });
		})
		.catch((e) => {
			toast.add({ severity: "error", summary: trans("settings.toasts.error"), detail: e.response?.data?.message, life: 3000 });
		});
}

const css = ref<string | undefined>(undefined);
const js = ref<string | undefined>(undefined);
const storedCss = ref<string | undefined>(undefined);
const storedJs = ref<string | undefined>(undefined);

const editors = [
	{ id: "css", icon: "lucide:braces", title: "CSS", text: css, stored: storedCss, button: trans("settings.cssjs.change_css"), save: saveCss },
	{
		id: "js",
		icon: "lucide:square-code",
		title: "JavaScript",
		text: js,
		stored: storedJs,
		button: trans("settings.cssjs.change_js"),
		save: saveJs,
	},
];

function loadCssJs() {
	SettingsService.getCss()
		.then((response) => {
			css.value = storedCss.value = response.data;
		})
		.catch(() => {
			toast.add({ severity: "error", summary: trans("settings.toasts.error"), detail: trans("settings.toasts.error_load_css"), life: 3000 });
		});

	SettingsService.getJs()
		.then((response) => {
			js.value = storedJs.value = response.data;
		})
		.catch(() => {
			toast.add({ severity: "error", summary: trans("settings.toasts.error"), detail: trans("settings.toasts.error_load_js"), life: 3000 });
		});
}

function saveCss() {
	const saved = css.value ?? "";
	SettingsService.setCss(saved)
		.then(() => {
			storedCss.value = saved;
			toast.add({ severity: "success", summary: trans("settings.toasts.change_saved"), life: 3000 });
		})
		.catch(() => {
			toast.add({ severity: "error", summary: trans("settings.toasts.error"), detail: trans("settings.toasts.error_save_css"), life: 3000 });
		});
}

function saveJs() {
	const saved = js.value ?? "";
	SettingsService.setJs(saved)
		.then(() => {
			storedJs.value = saved;
			toast.add({ severity: "success", summary: trans("settings.toasts.change_saved"), life: 3000 });
		})
		.catch(() => {
			toast.add({ severity: "error", summary: trans("settings.toasts.error"), detail: trans("settings.toasts.error_save_js"), life: 3000 });
		});
}

onMounted(() => {
	loadCssJs();
});
</script>
