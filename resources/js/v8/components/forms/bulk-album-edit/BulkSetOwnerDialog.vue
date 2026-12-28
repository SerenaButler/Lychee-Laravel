<template>
	<DialogFrame
		v-model:open="visible"
		narrow
		icon="lucide:user"
		color="error"
		:title="$t('bulk_album_edit.action_set_owner')"
		:action="$t('bulk_album_edit.transfer')"
		:disabled="selectedOwner === undefined"
		@submit="doSetOwner"
	>
		<SettingsCard>
			<FormRow for="new_owner" below :label="$t('bulk_album_edit.set_owner_select_user')" :hint="$t('bulk_album_edit.set_owner_description')">
				<USelectMenu
					id="new_owner"
					v-model="selectedOwner"
					:items="users"
					label-key="username"
					size="lg"
					:placeholder="$t('bulk_album_edit.set_owner_select_user')"
					class="w-full"
				/>
			</FormRow>
		</SettingsCard>
	</DialogFrame>
</template>

<script setup lang="ts">
import DialogFrame from "@/v8/components/settings/structured/DialogFrame.vue";
import FormRow from "@/v8/components/settings/structured/FormRow.vue";
import SettingsCard from "@/v8/components/settings/structured/SettingsCard.vue";
import { ref, watch } from "vue";
import { useAppToast } from "@/v8/composables/useAppToast";
import { trans } from "laravel-vue-i18n";
import BulkAlbumEditService from "@/services/bulk-album-edit-service";
import UsersService from "@/services/users-service";

const props = defineProps<{
	albumIds: string[];
}>();

const emits = defineEmits<{
	transferred: [];
}>();

const visible = defineModel<boolean>("visible", { default: false });

const toast = useAppToast();
const users = ref<App.Http.Resources.Models.LightUserResource[]>([]);
const selectedOwner = ref<App.Http.Resources.Models.LightUserResource | undefined>(undefined);

watch(visible, (val) => {
	if (val) {
		selectedOwner.value = undefined;
		if (users.value.length === 0) {
			UsersService.get()
				.then((r) => {
					users.value = r.data;
				})
				.catch(() => {
					toast.add({ severity: "error", summary: trans("toasts.error"), detail: trans("bulk_album_edit.error_load_users"), life: 3000 });
				});
		}
	}
});

function doSetOwner(): void {
	if (selectedOwner.value === undefined) {
		return;
	}
	BulkAlbumEditService.setOwner({ album_ids: props.albumIds, owner_id: selectedOwner.value.id })
		.then(() => {
			toast.add({ severity: "success", summary: trans("toasts.success"), detail: trans("bulk_album_edit.success_set_owner"), life: 3000 });
			visible.value = false;
			emits("transferred");
		})
		.catch(() => {
			toast.add({ severity: "error", summary: trans("toasts.error"), detail: trans("bulk_album_edit.error_set_owner"), life: 3000 });
		});
}
</script>
