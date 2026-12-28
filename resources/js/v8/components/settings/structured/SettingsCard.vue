<template>
	<section class="overflow-clip rounded-lg border border-accented bg-default">
		<h2
			v-if="props.title"
			class="settings-head flex items-center gap-3 border-b border-accented bg-elevated px-4 py-2.5 text-[0.9375rem]/6 font-semibold sm:px-5"
		>
			<UIcon :name="props.icon ?? 'lucide:settings'" class="size-5 shrink-0 text-primary" /><span class="min-w-0 break-words"
				><span v-if="props.area && props.area !== props.title" class="font-normal text-muted">{{ props.area }} › </span
				>{{ props.title }}</span
			>
			<slot name="badge" />
			<span v-if="$slots.actions" class="ms-auto flex shrink-0 flex-wrap justify-end gap-2 font-normal"><slot name="actions" /></span>
		</h2>
		<slot />
	</section>
</template>
<script setup lang="ts">
/** Framed block with a shaded title bar (none without a title), used all over the settings page. */
const props = defineProps<{
	icon?: string;
	title?: string;
	/** Named before the title, where sections of several tabs follow each other. */ area?: string;
}>();
</script>
