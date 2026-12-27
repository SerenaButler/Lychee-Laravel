<template>
	<div
		role="radiogroup"
		:aria-label="props.label"
		class="grid gap-2 sm:gap-3"
		:class="
			props.large
				? 'sm:grid-cols-2'
				: props.choices.length === 9
					? 'max-w-xl grid-cols-3'
					: [props.choices.length === 3 ? 'grid-cols-3' : 'grid-cols-2', 'sm:grid-cols-[repeat(auto-fit,minmax(5.5rem,1fr))]']
		"
	>
		<label
			v-for="choice in props.choices"
			:key="choice.id"
			class="flex flex-col overflow-hidden rounded-lg border-2 cursor-pointer has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-primary"
			:class="[
				model === choice.id ? 'border-primary bg-primary/10' : 'border-default bg-default hover:border-accented',
				choice.needsSe && 'cursor-not-allowed opacity-60',
			]"
		>
			<span class="relative block border-b border-default bg-elevated" :class="props.large ? 'h-28' : 'h-20'" aria-hidden="true">
				<PictureBoxes v-if="choice.boxes" :boxes="choice.boxes" class="size-full" />
				<span
					v-if="choice.captions"
					class="absolute inset-x-[11%] bottom-2 grid grid-cols-3 text-center text-sm font-semibold text-highlighted"
				>
					<span v-for="caption in choice.captions" :key="caption">{{ caption }}</span>
				</span>
				<span v-if="choice.icon" class="flex size-full items-center justify-center"
					><UIcon :name="choice.icon" class="size-12 text-primary"
				/></span>
			</span>
			<span class="flex items-start gap-2 px-2 py-2 sm:px-3">
				<input
					v-model="model"
					type="radio"
					:name="props.name"
					:value="choice.id"
					:disabled="choice.needsSe"
					class="mt-1 size-4 shrink-0 accent-primary"
				/>
				<span class="min-w-0">
					<span class="block font-semibold text-highlighted" :class="{ 'text-xs/5 wrap-break-word hyphens-auto sm:text-sm': !props.large }"
						>{{ choice.label }} <SETag v-if="choice.needsSe"
					/></span>
					<span v-if="choice.note" class="block text-sm text-muted">{{ choice.note }}</span>
				</span>
			</span>
		</label>
	</div>
</template>
<script lang="ts">
import type { PictureBox } from "@/v8/utils/settingsPictures";

export type Choice = {
	id: string;
	label: string;
	note?: string;
	boxes?: readonly PictureBox[];
	captions?: readonly string[];
	icon?: string;
	needsSe?: boolean;
};
</script>
<script setup lang="ts">
import SETag from "@/v8/components/icons/SETag.vue";
import PictureBoxes from "@/v8/components/settings/structured/PictureBoxes.vue";

/** Radio buttons drawn as picture cards, nine positions in three rows; `large` is the quick-setup size with a note per card. */
const props = defineProps<{
	choices: readonly Choice[];
	name: string;
	label: string;
	large?: boolean;
}>();

const model = defineModel<string | undefined>();
</script>
