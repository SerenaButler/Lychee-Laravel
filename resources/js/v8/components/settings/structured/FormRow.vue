<template>
	<div
		class="flex min-h-14 items-center gap-x-6 gap-y-2 border-default px-4 py-2.5 not-last:border-b sm:px-5"
		:class="props.inline ? 'flex-nowrap' : 'flex-wrap'"
	>
		<div class="flex min-w-0 flex-1 basis-48 items-start gap-3">
			<UCheckbox v-if="enabled !== undefined" :id="`${props.for}-enabled`" v-model="enabled" :disabled="props.locked" class="mt-0.5" />
			<div class="flex min-w-0 flex-col">
				<span class="flex items-center gap-2">
					<label :for="enabled === undefined ? props.for : `${props.for}-enabled`" class="font-medium text-highlighted">{{
						props.label
					}}</label>
					<SETag v-if="props.needsSe" />
				</span>
				<span v-if="props.hint" class="max-w-prose text-[0.8125rem]/5 text-muted">{{ props.hint }}</span>
				<span v-if="props.error" class="text-[0.8125rem]/5 text-error">{{ props.error }}</span>
			</div>
		</div>
		<div :class="props.inline ? 'shrink-0' : props.below ? 'w-full pb-1' : 'w-full sm:w-72'"><slot /></div>
	</div>
</template>
<script setup lang="ts">
import SETag from "@/v8/components/icons/SETag.vue";

/** Row of a form in the style of the settings page: label and explanation, the control to the right or below. */
const props = defineProps<{
	/** Id of the control. */
	for: string;
	label: string;
	hint?: string;
	error?: string;
	needsSe?: boolean;
	/** The control stays beside the label on a phone too, for switches. */
	inline?: boolean;
	/** The control goes below the label, for choices and long texts. */
	below?: boolean;
	/** The checkbox cannot be changed. */
	locked?: boolean;
}>();
/** With a value, a checkbox before the label says whether the field is applied at all. */
const enabled = defineModel<boolean | undefined>("enabled", { default: undefined });
</script>
