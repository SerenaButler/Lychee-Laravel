<template>
	<SettingsCard icon="lucide:swatch-book" :title="$t('settings_layout.looks.editor_title')">
		<div class="flex flex-col gap-3 border-b border-default px-5 py-4">
			<p>{{ $t("settings_layout.looks.editor_intro") }}</p>
			<p class="hidden font-semibold dark:block">{{ $t("settings_layout.looks.editor_dark") }}</p>
			<div class="flex flex-wrap items-center gap-2">
				<span class="text-muted">{{ $t("settings_layout.looks.start_from") }}</span>
				<UButton v-for="preset in PRESETS" :key="preset" color="neutral" variant="outline" @click="apply(LOOK_PRESETS[preset])">{{
					$t(`settings_layout.looks.${preset}`)
				}}</UButton>
				<UButton class="ms-auto" icon="lucide:copy" variant="soft" @click="copy">{{ $t("settings_layout.looks.copy") }}</UButton>
			</div>
		</div>
		<div class="divide-y divide-default">
			<div v-for="area in LOOK_AREAS" :key="area" class="flex min-h-14 items-center justify-between gap-4 px-5 py-2.5">
				<label :for="`look-${area}`" class="font-medium text-highlighted">{{ $t(`settings_layout.looks.${area}`) }}</label>
				<ColorInput
					:id="`look-${area}`"
					live
					:label="$t(`settings_layout.looks.${area}`)"
					:model-value="colors[area]"
					@update:model-value="(v) => apply({ ...colors, [area]: v })"
				/>
			</div>
		</div>
	</SettingsCard>
</template>
<script setup lang="ts">
import { trans } from "laravel-vue-i18n";
import ColorInput from "@/v8/components/settings/structured/ColorInput.vue";
import SettingsCard from "@/v8/components/settings/structured/SettingsCard.vue";
import { useAppToast } from "@/v8/composables/useAppToast";
import { LOOK_AREAS, LOOK_PRESETS, type LookColors, type SettingsLook } from "@/v8/utils/settingsLooks";

/** Own colours for the settings page; the first change switches to the "custom" look. */
const look = defineModel<SettingsLook>("look", { required: true });
const colors = defineModel<LookColors>("colors", { required: true });

const PRESETS = ["light", "pastel", "bold"] as const;
const toast = useAppToast();

function apply(next: LookColors): void {
	colors.value = { ...next };
	look.value = "custom";
}

function copy(): void {
	navigator.clipboard
		.writeText(LOOK_AREAS.map((area) => `${area}: ${colors.value[area]}`).join("\n"))
		.then(() => toast.add({ severity: "success", summary: trans("settings_layout.looks.copied"), life: 3000 }));
}
</script>
