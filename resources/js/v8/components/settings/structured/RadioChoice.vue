<template>
	<div role="radiogroup" :aria-label="props.label" class="flex flex-wrap gap-2">
		<label
			v-for="option in props.options"
			:key="option.value"
			class="flex min-h-9 cursor-pointer items-center gap-2 rounded-lg border px-3 py-1 text-sm has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary"
			:class="[
				option.needsSe && 'cursor-not-allowed opacity-60',
				model === option.value
					? 'border-primary bg-primary/10 font-semibold text-highlighted'
					: 'border-accented bg-default text-default hover:bg-elevated',
			]"
		>
			<input
				v-model="model"
				type="radio"
				:name="props.name"
				:value="option.value"
				:disabled="option.needsSe"
				class="size-4 shrink-0 accent-primary"
			/>
			<span class="inline-block first-letter:uppercase">{{ option.label }}</span>
			<SETag v-if="option.needsSe" />
		</label>
	</div>
</template>
<script setup lang="ts">
import SETag from "@/v8/components/icons/SETag.vue";

/** Every option in sight as a radio button, for short lists of choices; what needs Lychee SE is shown but cannot be chosen without it. */
const props = defineProps<{
	options: readonly { value: string; label: string; needsSe?: boolean }[];
	name: string;
	label: string;
}>();

const model = defineModel<string | undefined>();
</script>
