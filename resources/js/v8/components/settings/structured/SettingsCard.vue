<template>
	<section class="overflow-hidden rounded-lg border border-accented bg-default">
		<h2 class="flex items-center gap-3 border-b border-accented bg-elevated px-5 py-2.5 font-semibold text-highlighted">
			<UIcon :name="props.icon" class="size-5 shrink-0 text-primary" />{{ props.title }}
		</h2>
		<slot />
	</section>
</template>
<script setup lang="ts">
/** Framed block with a shaded title bar, used all over the settings page. */
const props = defineProps<{ icon: string; title: string }>();
</script>
