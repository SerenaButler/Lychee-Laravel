<template>
	<UModal
		v-model:open="open"
		:title="props.title"
		:ui="{ content: [props.wide ? 'max-w-3xl' : props.narrow ? 'max-w-lg' : 'max-w-2xl', 'max-h-[calc(100dvh-2rem)]'] }"
	>
		<template #content>
			<div v-bind="lookAttributes" class="settings-page flex min-h-0 flex-1 flex-col bg-muted">
				<div
					class="flex shrink-0 items-center gap-3 border-b border-accented bg-default py-3 ps-5 pe-3 text-base font-semibold text-highlighted"
				>
					<UIcon :name="props.icon" class="size-5 shrink-0 text-primary" />
					<span class="min-w-0 flex-1 truncate" aria-hidden="true">{{ props.title }}</span>
					<UButton icon="lucide:x" color="neutral" variant="ghost" :aria-label="$t('dialogs.button.close')" @click="open = false" />
				</div>
				<div class="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4 *:shrink-0" :class="{ '[scrollbar-gutter:stable]': props.wide }">
					<slot />
				</div>
				<div class="flex shrink-0 justify-end gap-2 border-t border-accented bg-default px-4 py-3">
					<UButton size="lg" color="neutral" variant="outline" class="max-sm:flex-1 max-sm:justify-center" @click="open = false">{{
						props.cancel ?? $t("dialogs.button.cancel")
					}}</UButton>
					<UButton
						v-if="props.action"
						size="lg"
						:color="props.color ?? 'primary'"
						variant="solid"
						class="max-sm:flex-1 max-sm:justify-center"
						:icon="props.actionIcon ?? props.icon"
						:disabled="props.disabled"
						:loading="props.loading"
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
	/** Without it there is only the button that closes. */
	action?: string;
	/** Colour of the action, `error` for what cannot be undone. */
	color?: "primary" | "warning" | "error";
	loading?: boolean;
	disabled?: boolean;
	cancel?: string;
	actionIcon?: string;
	wide?: boolean;
	narrow?: boolean;
}>();
const emits = defineEmits<{ submit: [] }>();
const open = defineModel<boolean>("open", { required: true });

const { lookAttributes } = useSettingsLook();
</script>
