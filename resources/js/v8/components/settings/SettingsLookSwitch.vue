<template>
	<div class="hidden items-center gap-2 sm:flex dark:hidden" role="group" :aria-label="$t('settings_layout.looks.title')">
		<span class="text-sm text-muted">{{ $t("settings_layout.looks.title") }}</span>
		<UFieldGroup>
			<UButton
				v-for="look in SETTINGS_LOOKS"
				:key="look"
				size="sm"
				:color="model === look ? 'primary' : 'neutral'"
				:variant="model === look ? 'solid' : 'outline'"
				:aria-pressed="model === look"
				@click="model = look"
				>{{ $t(`settings_layout.looks.${look}`) }}</UButton
			>
		</UFieldGroup>
	</div>
</template>
<script lang="ts">
export const SETTINGS_LOOKS = ["light", "pastel", "bold"] as const;
export type SettingsLook = (typeof SETTINGS_LOOKS)[number];
</script>
<script setup lang="ts">
/** Colour look of the settings page (light mode only), see `settings-looks.css`. */
const model = defineModel<SettingsLook>({ required: true });
</script>
