<template>
	<div class="w-full shrink-0 max-lg:sticky max-lg:top-(--settings-top) max-lg:z-20 lg:w-72">
		<button
			type="button"
			class="settings-nav flex w-full cursor-pointer items-center gap-3 rounded-lg border border-default bg-default px-4 py-3 font-semibold text-highlighted lg:hidden"
			aria-controls="settings-navigation"
			:aria-expanded="isOpen"
			@click="isOpen = !isOpen"
		>
			<UIcon name="lucide:list" class="size-5 shrink-0 text-primary" />
			<span class="flex-1 text-start">{{ props.current }}</span>
			<UIcon name="lucide:chevron-down" class="size-5 transition-transform" :class="{ 'rotate-180': isOpen }" />
		</button>
		<nav
			id="settings-navigation"
			@click="closeAfterChoice"
			:class="{ 'max-lg:hidden': !isOpen }"
			class="settings-nav flex flex-col rounded-lg border border-default bg-default p-2 max-h-[calc(100dvh-var(--settings-top)-5rem)] overflow-y-auto [scrollbar-color:var(--ui-border)_transparent] [scrollbar-width:thin] max-lg:absolute max-lg:inset-x-0 max-lg:top-full max-lg:mt-1 max-lg:shadow-xl lg:sticky lg:top-(--settings-top) lg:max-h-[calc(100dvh-var(--settings-top)-1rem)]"
		>
			<slot />
		</nav>
	</div>
</template>
<script setup lang="ts">
import { ref, watch } from "vue";

/** Dark navigation beside the settings; below lg it folds up to the entry it is on and opens over the page. */
const props = defineProps<{ current: string }>();
const isOpen = ref(false);
watch(
	() => props.current,
	() => {
		isOpen.value = false;
	},
);

/** Also when the current entry is chosen again. */
function closeAfterChoice(event: MouseEvent): void {
	if ((event.target as HTMLElement).closest("a")) {
		isOpen.value = false;
	}
}
</script>
