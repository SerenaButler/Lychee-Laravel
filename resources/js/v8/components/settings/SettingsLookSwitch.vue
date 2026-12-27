<template>
	<div class="hidden items-center gap-2 sm:flex dark:hidden" role="group" :aria-label="$t('settings_layout.looks.title')">
		<span class="text-sm text-muted">{{ $t("settings_layout.looks.title") }}</span>
		<UFieldGroup>
			<UButton
				v-for="look in SETTINGS_LOOKS"
				:key="look"
				size="lg"
				:color="model === look ? 'primary' : 'neutral'"
				:variant="model === look ? 'solid' : 'outline'"
				:aria-pressed="model === look"
				:icon="look === 'custom' ? 'lucide:palette' : undefined"
				:title="look === 'custom' ? $t('settings_layout.looks.editor_title') : undefined"
				@click="choose(look)"
				>{{ $t(`settings_layout.looks.${look}`) }}</UButton
			>
		</UFieldGroup>
	</div>
</template>
<script setup lang="ts">
import { SETTINGS_LOOKS, type SettingsLook } from "@/v8/utils/settingsLooks";

/** Colour look of the settings page (light mode only), see `settings-looks.css`. */
/** "Custom" also opens the page where its colours are set. */
const emits = defineEmits<{ edit: [] }>();
const model = defineModel<SettingsLook>({ required: true });

function choose(look: SettingsLook): void {
	model.value = look;
	if (look === "custom") {
		emits("edit");
	}
}
</script>
