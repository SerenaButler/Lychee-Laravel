<template>
	<div class="flex min-w-0 flex-col">
		<div
			ref="bar"
			role="tablist"
			:style="edges"
			:aria-label="$t('settings_layout.areas')"
			class="no-scrollbar relative z-10 -mb-px flex items-end gap-1 overflow-x-auto overflow-y-hidden px-2 sm:px-3"
		>
			<button
				v-for="(tab, i) in props.tabs"
				:id="`settings-tab-${tab.id}`"
				:key="tab.id"
				type="button"
				role="tab"
				:aria-selected="tab.id === active"
				:aria-controls="`settings-panel-${tab.id}`"
				:tabindex="tab.id === active ? 0 : -1"
				class="flex items-center justify-center rounded-t-lg border border-accented focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-primary"
				:class="[
					tab.id === active
						? 'border-t-4 border-t-primary bg-(--settings-panel) font-semibold text-highlighted [border-bottom-color:var(--settings-panel)]'
						: 'settings-head bg-elevated text-toned hover:bg-(--settings-panel) hover:text-highlighted',
					props.tabs.length > 1
						? 'cursor-pointer max-sm:min-w-min max-sm:flex-1 max-sm:flex-col max-sm:gap-1 max-sm:self-stretch max-sm:px-1 max-sm:py-2 max-sm:text-xs max-sm:leading-tight sm:h-10 sm:shrink-0 sm:gap-2 sm:whitespace-nowrap sm:px-3.5 sm:aria-selected:h-12'
						: 'h-12 cursor-default gap-2 whitespace-nowrap px-3.5',
				]"
				@click="active = tab.id"
				@keydown="(e) => onKey(e, i)"
			>
				<UIcon :name="tab.icon" class="size-4.5" :class="{ 'text-primary': tab.id === active }" />
				<span class="max-sm:text-center">{{ tab.label }}</span>
			</button>
		</div>
		<div
			:id="`settings-panel-${active}`"
			role="tabpanel"
			:aria-labelledby="`settings-tab-${active}`"
			class="flex flex-1 flex-col gap-5 rounded-lg border border-accented bg-(--settings-panel) p-3 sm:p-5"
		>
			<slot />
		</div>
	</div>
</template>
<script setup lang="ts">
import { computed, nextTick, onMounted, useTemplateRef, watch } from "vue";
import { useElementSize, useScroll } from "@vueuse/core";
import { useLtRorRtL } from "@/utils/Helpers";

/** Tab bar with the panel below it. Pages without a division use it with a single tab, so every page starts at the same height. */
const props = defineProps<{ tabs: readonly { id: string; icon: string; label: string }[] }>();
const active = defineModel<string>("active", { required: true });

const { isLTR } = useLtRorRtL();

// More tabs than fit: the bar scrolls, fades out where it goes on, and keeps the open tab in sight.
const bar = useTemplateRef<HTMLElement>("bar");
const { arrivedState, measure } = useScroll(bar);
const { width } = useElementSize(bar);
watch([width, () => props.tabs.length], () => nextTick(measure));
const edges = computed(() => {
	const [left, right] = [arrivedState.left ? "0px" : "2rem", arrivedState.right ? "0px" : "2rem"];
	return { maskImage: `linear-gradient(to right, transparent, black ${left}, black calc(100% - ${right}), transparent)` };
});
function reveal(): void {
	const tab = document.getElementById(`settings-tab-${active.value}`);
	if (bar.value && tab) {
		bar.value.scrollTo({ left: tab.offsetLeft - (bar.value.clientWidth - tab.offsetWidth) / 2, behavior: "smooth" });
	}
}
watch(active, () => nextTick(reveal));
onMounted(measure);

function onKey(event: KeyboardEvent, index: number): void {
	const last = props.tabs.length - 1;
	const forward = isLTR() ? "ArrowRight" : "ArrowLeft";
	const backward = isLTR() ? "ArrowLeft" : "ArrowRight";
	const target = { [forward]: index === last ? 0 : index + 1, [backward]: index === 0 ? last : index - 1, Home: 0, End: last }[event.key];
	if (target === undefined) {
		return;
	}
	event.preventDefault();
	const id = props.tabs[target].id;
	active.value = id;
	nextTick(() => document.getElementById(`settings-tab-${id}`)?.focus());
}
</script>
