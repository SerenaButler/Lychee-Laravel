<template>
	<DialogFrame v-model:open="open" narrow v-bind="props" @submit="emits('submit')">
		<SettingsCard>
			<p class="px-4 py-4 text-highlighted sm:px-5">{{ props.message }}</p>
			<p v-if="props.warning" class="flex items-start gap-2 border-t border-default px-4 py-3 text-toned sm:px-5">
				<UIcon name="lucide:triangle-alert" class="mt-0.5 size-4 shrink-0 text-warning" />{{ props.warning }}
			</p>
		</SettingsCard>
	</DialogFrame>
</template>
<script setup lang="ts">
import DialogFrame from "@/v8/components/settings/structured/DialogFrame.vue";
import SettingsCard from "@/v8/components/settings/structured/SettingsCard.vue";

/** Question before something that cannot be taken back lightly. */
const props = defineProps<{
	title: string;
	icon: string;
	action: string;
	message?: string;
	warning?: string;
	color?: "primary" | "warning" | "error";
	cancel?: string;
}>();
const emits = defineEmits<{ submit: [] }>();
const open = defineModel<boolean>("open", { required: true });
</script>
