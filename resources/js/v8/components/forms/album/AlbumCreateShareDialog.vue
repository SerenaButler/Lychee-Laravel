<template>
	<DialogFrame
		v-model:open="open"
		icon="lucide:user-plus"
		:title="$t('sharing.add_new_access_permission')"
		:action="$t('sharing.share')"
		:loading="isSharing"
		:disabled="!newShareUser || isSharing"
		@submit="create"
	>
		<SettingsCard icon="lucide:user" :title="$t('sharing.username')">
			<div class="px-4 py-4 sm:px-5">
				<div v-if="newShareUser" class="flex items-center gap-2 font-medium text-highlighted">
					<UIcon :name="newShareUser.type === 'group' ? 'lucide:users' : 'lucide:user'" class="size-4" />
					<span class="min-w-0 flex-1 truncate">{{ newShareUser.name }}</span>
					<UButton
						icon="lucide:x"
						size="sm"
						color="neutral"
						variant="ghost"
						:aria-label="$t('dialogs.button.delete')"
						@click="newShareUser = undefined"
					/>
				</div>
				<SearchTargetUser v-else :filtered-users-ids="props.filteredUsersIds" :with-groups="true" @selected="selectUser" />
			</div>
		</SettingsCard>
		<SettingsCard icon="lucide:key-round" :title="$t('users.sections.rights')">
			<div class="grid grid-cols-2 gap-x-4 gap-y-3 px-4 py-4 sm:grid-cols-3 sm:px-5">
				<GrantBox v-model="grantsReadAccess" right="read" disabled />
				<GrantBox v-model="grantsFullPhotoAccess" right="original" />
				<GrantBox v-model="grantsDownload" right="download" />
				<GrantBox v-model="grantsUpload" right="upload" :disabled="lockUpload(grantsUpload)" />
				<GrantBox v-model="grantsEdit" right="edit" :disabled="lockEdit(grantsEdit)" />
				<GrantBox v-model="grantsMove" right="move" :disabled="lockEdit(grantsMove)" />
				<GrantBox v-model="grantsDelete" right="delete" :disabled="lockEdit(grantsDelete)" />
				<GrantBox v-model="highlightShown" right="highlight" :disabled="isHighlightLocked" />
				<GrantBox v-if="isCullOffered" v-model="cullShown" right="cull" :disabled="isCullLocked" />
			</div>
		</SettingsCard>
	</DialogFrame>
</template>

<script setup lang="ts">
import GrantBox from "@/v8/components/forms/sharing/GrantBox.vue";
import DialogFrame from "@/v8/components/settings/structured/DialogFrame.vue";
import SettingsCard from "@/v8/components/settings/structured/SettingsCard.vue";
import { useHeldGrants } from "@/composables/useHeldGrants";
import SharingService from "@/services/sharing-service";
import { useHighlightCullGrants } from "@/v8/composables/sharing/highlightCullGrants";
import { trans } from "laravel-vue-i18n";
import { useAppToast } from "@/v8/composables/useAppToast";
import { ref } from "vue";
import SearchTargetUser from "./SearchTargetUser.vue";
import { type UserOrGroup, type UserOrGroupId } from "@/stores/UsersAndGroupsState";

const { lockUpload, lockEdit } = useHeldGrants();

const props = defineProps<{
	// Only `.id` is ever read below — kept minimal (rather than the full
	// Head*AlbumResource union) so any album-identified row (e.g. a
	// Sharing.vue tree row) can be passed in without adapting to a full
	// album resource shape.
	album: { id: string };
	filteredUsersIds?: UserOrGroupId[];
}>();

const open = defineModel<boolean>("open", { required: true });

const toast = useAppToast();
const emits = defineEmits<{
	createdPermission: [];
}>();

const newShareUser = ref<UserOrGroup | undefined>(undefined);
// Set while the request runs, so a second click does not send the share twice.
const isSharing = ref(false);
const grantsFullPhotoAccess = ref(false);
const grantsDownload = ref(false);
const grantsUpload = ref(false);
const grantsEdit = ref(false);
const grantsMove = ref(false);
const grantsDelete = ref(false);
const grantsReadAccess = ref(true);
const highlightCull = useHighlightCullGrants(grantsEdit);
const { highlightShown, cullShown, isHighlightLocked, isCullLocked, isCullOffered } = highlightCull;

function selectUser(target: UserOrGroup) {
	newShareUser.value = target;
}

function reset() {
	newShareUser.value = undefined;
	grantsFullPhotoAccess.value = false;
	grantsDownload.value = false;
	grantsUpload.value = false;
	grantsEdit.value = false;
	grantsMove.value = false;
	grantsDelete.value = false;
	highlightCull.reset();
}

function create() {
	if (newShareUser.value === undefined || isSharing.value) {
		return;
	}
	isSharing.value = true;
	const data = {
		album_ids: [props.album.id],
		user_ids: [] as number[],
		group_ids: [] as number[],
		grants_download: grantsDownload.value,
		grants_full_photo_access: grantsFullPhotoAccess.value,
		grants_upload: grantsUpload.value,
		grants_edit: grantsEdit.value,
		grants_move: grantsMove.value,
		grants_delete: grantsDelete.value,
		...highlightCull.payload(),
	};

	if (newShareUser.value.type === "group") {
		data.group_ids = [newShareUser.value.id];
	} else {
		data.user_ids = [newShareUser.value.id];
	}

	SharingService.add(data)
		.then(() => {
			toast.add({ severity: "success", summary: trans("toasts.success"), detail: trans("sharing.permission_created"), life: 3000 });
			open.value = false;
			reset();
			emits("createdPermission");
		})
		.finally(() => {
			isSharing.value = false;
		});
}
</script>
