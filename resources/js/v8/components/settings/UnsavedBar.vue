<template>
	<div
		class="settings-unsaved sticky top-[calc(var(--ui-header-height)+0.5rem)] z-40 flex flex-wrap items-center gap-3 rounded-xl border border-warning bg-default px-4 py-2 shadow-lg"
		role="status"
	>
		<UIcon name="lucide:circle-alert" class="size-5 shrink-0 text-warning" />
		<span class="flex-1 font-semibold text-highlighted">{{ $t("settings_layout.unsaved", { count: String(props.count) }) }}</span>
		<UButton color="neutral" variant="outline" size="lg" @click="emits('discard')">{{ $t("settings_layout.discard") }}</UButton>
		<UButton color="primary" size="lg" class="min-w-28 justify-center" :loading="props.saving" @click="emits('save')">{{
			$t("settings.all.save")
		}}</UButton>
	</div>
</template>
<script setup lang="ts">
/** Stays in sight while there are unsaved settings. */
const props = defineProps<{ count: number; saving?: boolean }>();
const emits = defineEmits<{ save: []; discard: [] }>();
</script>
