<template>
	<UCheckbox
		v-model="granted"
		:label="props.label === 'none' ? undefined : $t(`sharing.rights.${props.right}`)"
		:title="$t(`sharing.grants.${props.right}`)"
		:aria-label="$t(`sharing.grants.${props.right}`)"
		:class="{ 'lg:w-18 lg:justify-center': props.label === 'narrow' }"
		:ui="props.label === 'narrow' ? { wrapper: 'lg:hidden' } : {}"
	/>
</template>
<script setup lang="ts">
import { type Grant } from "@/v8/utils/grants";

/** One right of a share. `narrow`: the label is only there on a small screen, on a large one the column has it. */
const props = withDefaults(defineProps<{ right: Grant; label?: "always" | "narrow" | "none" }>(), { label: "always" });
const granted = defineModel<boolean>({ required: true });
</script>
