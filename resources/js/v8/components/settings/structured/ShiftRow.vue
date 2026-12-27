<template>
	<div class="px-4 py-3 sm:px-5" :class="{ 'bg-(--settings-expert)': props.expert }">
		<div class="flex flex-wrap items-center gap-x-6 gap-y-2">
			<span class="flex flex-1 basis-56 items-center gap-1.5">
				<label :for="id" class="font-medium text-highlighted">{{ props.label }}</label>
				<ResetField v-if="props.pending" @click="emits('reset')" />
			</span>
			<UInputNumber
				:id="id"
				:model-value="signed"
				:format-options="{ useGrouping: false }"
				class="w-full sm:w-60"
				@update:model-value="(v) => typeof v === 'number' && Number.isFinite(v) && set(v)"
			/>
		</div>
		<!-- Left and right mean the screen here, not the reading direction. -->
		<div class="mt-3 flex items-center gap-3 text-sm text-muted" dir="ltr">
			<span class="w-14 text-end">{{ $t(`settings_layout.values.${props.negative}`) }}</span>
			<USlider
				:model-value="Math.max(-100, Math.min(100, signed))"
				:min="-100"
				:max="100"
				:aria-label="props.label"
				@update:model-value="(v) => set(Number(v))"
			/>
			<span class="w-14">{{ $t(`settings_layout.values.${props.positive}`) }}</span>
		</div>
	</div>
</template>
<script setup lang="ts">
import { computed } from "vue";
import ResetField from "@/v8/components/forms/settings/ResetField.vue";

/** A distance and its direction, stored as two settings, as one signed slider. */
const props = defineProps<{
	name: string;
	label: string;
	distance: string;
	direction: string;
	negative: string;
	positive: string;
	pending: boolean;
	expert: boolean;
}>();
const emits = defineEmits<{ update: [distance: string, direction: string]; reset: [] }>();

const id = computed(() => `setting-${props.name}`);
const signed = computed(() => (Number(props.distance) || 0) * (props.direction === props.negative ? -1 : 1));

function set(value: number): void {
	emits("update", String(Math.abs(value)), value < 0 ? props.negative : value > 0 ? props.positive : props.direction);
}
</script>
