<template>
	<section class="overflow-hidden rounded-lg border border-accented bg-default">
		<h2 v-if="props.title" class="settings-head flex items-center gap-3 border-b border-accented bg-elevated px-5 py-2.5 font-semibold">
			<UIcon :name="props.icon ?? 'lucide:settings'" class="size-5 shrink-0 text-primary" />{{ props.title }}
		</h2>
		<slot />
	</section>
</template>
<script setup lang="ts">
/** Framed block with a shaded title bar (none without a title), used all over the settings page. */
const props = defineProps<{ icon?: string; title?: string }>();
</script>
