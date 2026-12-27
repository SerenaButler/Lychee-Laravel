<template>
	<SettingsCard v-for="editor in editors" :key="editor.id" :icon="editor.icon" :title="editor.title">
		<div class="flex flex-col gap-4 p-5">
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
import { onMounted } from "vue";
import { ref } from "vue";
import SettingsCard from "@/v8/components/settings/structured/SettingsCard.vue";

const toast = useAppToast();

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
