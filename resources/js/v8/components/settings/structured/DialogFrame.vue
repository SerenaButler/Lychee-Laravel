<template>
	<UModal v-model:open="open" :title="props.title" :ui="{ content: [props.wide ? 'max-w-3xl' : 'max-w-2xl', 'max-h-[calc(100dvh-2rem)]'] }">
		<template #content>
			<div v-bind="lookAttributes" class="settings-page flex min-h-0 flex-1 flex-col bg-muted">
				<div
					class="flex shrink-0 items-center gap-3 border-b border-accented bg-default py-3 ps-5 pe-3 text-base font-semibold text-highlighted"
				>
					<UIcon :name="props.icon" class="size-5 shrink-0 text-primary" />
					<span class="min-w-0 flex-1 truncate" aria-hidden="true">{{ props.title }}</span>
					<UButton icon="lucide:x" color="neutral" variant="ghost" :aria-label="$t('dialogs.button.close')" @click="open = false" />
				</div>
				<div class="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto [scrollbar-gutter:stable] p-4 *:shrink-0">
					<slot />
				</div>
				<div class="flex shrink-0 justify-end gap-2 border-t border-accented bg-default px-4 py-3">
					<UButton size="lg" color="neutral" variant="outline" class="max-sm:flex-1 max-sm:justify-center" @click="open = false">{{
						props.cancel ?? $t("dialogs.button.cancel")
					}}</UButton>
					<UButton
						size="lg"
						color="primary"
						variant="solid"
						class="max-sm:flex-1 max-sm:justify-center"
						:icon="props.actionIcon ?? props.icon"
						:disabled="props.disabled"
						@click="emits('submit')"
						>{{ props.action }}</UButton
					>
				</div>
			</div>
		</template>
	</UModal>
</template>
<script setup lang="ts">
import { useSettingsLook } from "@/v8/composables/settings/useSettingsLook";

/** Dialog in the style of the settings page: title bar, scrolling sections, "cancel" and one action at the bottom. */
const props = defineProps<{
	title: string;
	icon: string;
	action: string;
	disabled?: boolean;
	cancel?: string;
	actionIcon?: string;
	wide?: boolean;
}>();
const emits = defineEmits<{ submit: [] }>();
const open = defineModel<boolean>("open", { required: true });

const { lookAttributes } = useSettingsLook();
</script>
