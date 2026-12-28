<template>
	<DialogFrame
		v-model:open="visible"
		icon="lucide:mail-plus"
		:title="$t('users.invite.button')"
		:cancel="$t('dialogs.button.close')"
		:action="$t('dialogs.embed_code.copy')"
		action-icon="lucide:copy"
		:disabled="!link"
		@submit="copy"
	>
		<SettingsCard>
			<div class="flex flex-col gap-2 px-4 py-4 sm:px-5">
				<UInput
					:model-value="link"
					readonly
					size="lg"
					class="w-full"
					:ui="{ base: 'font-mono text-xs' }"
					:loading="!link"
					:aria-label="$t('users.invite.button')"
					@focus="($event.target as HTMLInputElement).select()"
				/>
				<p v-if="link" class="text-toned">{{ sprintf($t("users.invite.link_is_valid_x_days"), days) }}</p>
			</div>
			<p class="flex items-start gap-2 border-t border-default px-4 py-3 text-toned sm:px-5">
				<UIcon name="lucide:triangle-alert" class="mt-0.5 size-4 shrink-0 text-warning" />{{ $t("users.invite.links_are_not_revokable") }}
			</p>
		</SettingsCard>
	</DialogFrame>
</template>
<script setup lang="ts">
import { ref, watch } from "vue";
import UserManagementService from "@/services/user-management-service";
import { trans } from "laravel-vue-i18n";
import { useAppToast } from "@/v8/composables/useAppToast";
import { sprintf } from "@/utils/sprintf";
import DialogFrame from "@/v8/components/settings/structured/DialogFrame.vue";
import SettingsCard from "@/v8/components/settings/structured/SettingsCard.vue";

const visible = defineModel<boolean>("visible", { default: false });
const toast = useAppToast();

const link = ref<string | undefined>(undefined);
const days = ref(0);

// A link cannot be revoked: it is made when the dialog opens, not on every visit of the page.
watch(visible, (isOpen) => {
	if (!isOpen) {
		return;
	}
	link.value = undefined;
	UserManagementService.invite().then((response) => {
		link.value = response.data.invitation_link;
		days.value = response.data.valid_for;
	});
});

function copy() {
	if (!link.value) {
		return;
	}
	navigator.clipboard
		.writeText(link.value)
		.then(() => toast.add({ severity: "success", summary: trans("gallery.photo.details.links.copy_success"), life: 3000 }));
}
</script>
