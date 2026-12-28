<template>
	<!-- Dialogs have no z-index: the last one in the page is the one on top. This host is mounted once, before
	     any view, so its modal is made anew for each confirmation: it then comes after every dialog open by
	     then, the full-screen photo view included, instead of opening behind it. -->
	<ConfirmFrame
		:key="asked"
		v-model:open="state.open"
		:icon="acceptColor === 'primary' ? 'lucide:circle-help' : 'lucide:triangle-alert'"
		:title="state.options.title ?? $t('dialogs.button.confirm')"
		:message="state.options.message"
		:color="acceptColor"
		:cancel="state.options.rejectLabel ?? $t('dialogs.button.cancel')"
		:action="state.options.acceptLabel ?? $t('dialogs.button.confirm')"
		@submit="settleConfirmDialog(true)"
		@update:open="onUpdateOpen"
	/>
</template>

<script setup lang="ts">
import ConfirmFrame from "@/v8/components/settings/structured/ConfirmFrame.vue";
import { computed, ref, watch } from "vue";
import { confirmDialogState as state, settleConfirmDialog } from "@/v8/composables/useConfirmDialog";

/** Counts the confirmations asked: each one gets a modal of its own (see the template). */
const asked = ref(0);

watch(
	() => state.open,
	(open) => {
		if (open) {
			asked.value++;
		}
	},
);

const acceptColor = computed(() => {
	switch (state.options.severity) {
		case "danger":
			return "error";
		case "warning":
			return "warning";
		default:
			return "primary";
	}
});

function onUpdateOpen(open: boolean): void {
	if (!open) {
		settleConfirmDialog(false);
	}
}
</script>
