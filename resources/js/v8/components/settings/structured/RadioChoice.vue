<template>
	<div role="radiogroup" :aria-label="props.label" class="flex flex-wrap gap-2">
		<label
			v-for="option in props.options"
			:key="option.value"
			class="flex min-h-9 cursor-pointer items-center gap-2 rounded-lg border px-3 py-1 text-sm has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary"
			:class="
				model === option.value
					? 'border-primary bg-primary/10 font-semibold text-highlighted'
					: 'border-accented bg-default text-default hover:bg-elevated'
			"
		>
			<input v-model="model" type="radio" :name="props.name" :value="option.value" class="size-4 shrink-0 accent-primary" />
			<span class="inline-block first-letter:uppercase">{{ option.label }}</span>
		</label>
	</div>
</template>
<script setup lang="ts">
/** Every option in sight as a radio button, for short lists of choices. */
const props = defineProps<{
	options: readonly { value: string; label: string }[];
	name: string;
	label: string;
}>();

const model = defineModel<string | undefined>();
</script>
