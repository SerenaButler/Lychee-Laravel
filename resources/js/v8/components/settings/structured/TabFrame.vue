<template>
	<div class="min-w-0">
		<div
			role="tablist"
			:aria-label="$t('settings_layout.areas')"
			class="no-scrollbar relative z-10 -mb-px flex items-end gap-1 overflow-x-auto overflow-y-hidden px-3"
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
				class="flex shrink-0 items-center gap-2 whitespace-nowrap rounded-t-lg border border-accented px-3.5 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-primary"
				:class="[
					tab.id === active
						? 'h-12 border-t-4 border-t-primary bg-(--settings-panel) font-semibold text-highlighted [border-bottom-color:var(--settings-panel)]'
						: 'settings-head h-10 bg-elevated text-toned hover:bg-accented',
					props.tabs.length > 1 ? 'cursor-pointer' : 'cursor-default',
				]"
				@click="active = tab.id"
				@keydown="(e) => onKey(e, i)"
			>
				<UIcon :name="tab.icon" class="size-4.5" :class="{ 'text-primary': tab.id === active }" />
				{{ tab.label }}
			</button>
		</div>
		<div
			:id="`settings-panel-${active}`"
			role="tabpanel"
			:aria-labelledby="`settings-tab-${active}`"
			class="flex flex-col gap-5 rounded-lg border border-accented bg-(--settings-panel) p-5"
		>
			<slot />
		</div>
	</div>
</template>
<script setup lang="ts">
import { nextTick } from "vue";
import { useLtRorRtL } from "@/utils/Helpers";

/** Tab bar with the panel below it. Pages without a division use it with a single tab, so every page starts at the same height. */
const props = defineProps<{ tabs: readonly { id: string; icon: string; label: string }[] }>();
const active = defineModel<string>("active", { required: true });

const { isLTR } = useLtRorRtL();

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
