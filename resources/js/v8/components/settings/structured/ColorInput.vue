<template>
	<span class="flex items-center gap-2">
		<UInput
			:id="props.id"
			:model-value="text"
			class="w-28"
			:ui="{ base: 'uppercase' }"
			maxlength="7"
			@update:model-value="(v) => onText(String(v))"
			@blur="text = shown"
		/>
		<input
			type="color"
			:value="shown"
			:aria-label="props.label"
			class="size-9 cursor-pointer appearance-none overflow-hidden rounded-full border border-accented p-0 [&::-moz-color-swatch]:border-0 [&::-webkit-color-swatch]:border-0 [&::-webkit-color-swatch-wrapper]:p-0"
			@change="(e) => emits('update:modelValue', (e.target as HTMLInputElement).value)"
			@input="(e) => props.live && emits('update:modelValue', (e.target as HTMLInputElement).value)"
		/>
	</span>
</template>
<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { normalizeHex } from "@/v8/utils/settingsLooks";

/** Hex field with the browser's colour picker beside it; an incomplete entry is dropped on blur. */
const props = defineProps<{
	id: string;
	label: string;
	modelValue: string;
	/** Shown when the value is empty. */
	fallback?: string;
	/** Report every step while dragging in the picker, not only the final colour. */
	live?: boolean;
}>();
const emits = defineEmits<{ "update:modelValue": [value: string] }>();

const shown = computed(() => normalizeHex(props.modelValue) ?? props.fallback ?? "#000000");
const text = ref(shown.value);
watch(shown, (value) => {
	text.value = value;
});

function onText(value: string): void {
	text.value = value;
	const hex = normalizeHex(value);
	if (hex !== null) {
		emits("update:modelValue", hex);
	}
}
</script>
