<template>
	<div class="flex items-center gap-4" :class="{ 'max-lg:flex-wrap max-lg:gap-y-2 lg:gap-0': props.labelled }">
		<div class="flex-1 min-w-0 truncate text-toned" :class="{ 'font-medium max-lg:basis-full': props.labelled }">
			<template v-if="props.withAlbum">
				<RouterLink :to="{ name: 'album', params: { albumId: props.perm.album_id } }" class="hover:text-highlighted underline">{{
					props.perm.album_title
				}}</RouterLink>
			</template>
			<template v-else>
				<UIcon v-if="props.perm.user_group_id !== null" name="lucide:users" class="ltr:mr-1 rtl:ml-1" />
				{{ props.perm.username ?? props.perm.user_group_name }}
			</template>
		</div>
		<div class="flex items-center" :class="props.labelled ? 'flex-1 flex-wrap gap-x-5 gap-y-2 lg:flex-none lg:gap-0' : 'shrink-0 gap-2'">
			<GrantBox v-model="grantsReadAccess" right="read" :label="props.labelled ? 'narrow' : 'none'" disabled />
			<GrantBox v-model="grantsFullPhotoAccess" right="original" :label="props.labelled ? 'narrow' : 'none'" @update:model-value="edit" />
			<GrantBox v-model="grantsDownload" right="download" :label="props.labelled ? 'narrow' : 'none'" @update:model-value="edit" />
			<GrantBox
				v-model="grantsUpload"
				right="upload"
				:label="props.labelled ? 'narrow' : 'none'"
				:disabled="lockUpload(grantsUpload)"
				@update:model-value="edit"
			/>
			<GrantBox
				v-model="grantsEdit"
				right="edit"
				:label="props.labelled ? 'narrow' : 'none'"
				:disabled="lockEdit(grantsEdit)"
				@update:model-value="edit"
			/>
			<GrantBox
				v-model="grantsMove"
				right="move"
				:label="props.labelled ? 'narrow' : 'none'"
				:disabled="lockEdit(grantsMove)"
				@update:model-value="edit"
			/>
			<GrantBox
				v-model="grantsDelete"
				right="delete"
				:label="props.labelled ? 'narrow' : 'none'"
				:disabled="lockEdit(grantsDelete)"
				@update:model-value="edit"
			/>
			<GrantBox
				v-model="highlightShown"
				right="highlight"
				:label="props.labelled ? 'narrow' : 'none'"
				:disabled="isHighlightLocked"
				@update:model-value="edit"
			/>
			<GrantBox
				v-if="isCullOffered"
				v-model="cullShown"
				right="cull"
				:label="props.labelled ? 'narrow' : 'none'"
				:disabled="isCullLocked"
				@update:model-value="edit"
			/>
			<UTooltip :text="$t('dialogs.button.delete')">
				<UButton
					color="error"
					variant="ghost"
					size="xs"
					icon="lucide:user-minus"
					:class="{ 'lg:mx-2': props.labelled }"
					:aria-label="$t('dialogs.button.delete')"
					@click="deletePermission"
				/>
			</UTooltip>
		</div>
	</div>
</template>

<script setup lang="ts">
import GrantBox from "@/v8/components/forms/sharing/GrantBox.vue";
import { useHeldGrants } from "@/composables/useHeldGrants";
import { ref, watch } from "vue";
import { useAppToast } from "@/v8/composables/useAppToast";
import { trans } from "laravel-vue-i18n";
import SharingService from "@/services/sharing-service";
import { useHighlightCullGrants } from "@/v8/composables/sharing/highlightCullGrants";

const { lockUpload, lockEdit } = useHeldGrants();

const props = defineProps<{
	withAlbum: boolean;
	/** Columns as wide as their names on the sharing page, with the names beside the boxes on a small screen. */
	labelled?: boolean;
	perm: App.Http.Resources.Models.AccessPermissionResource;
}>();

const toast = useAppToast();
const emits = defineEmits<{
	delete: [id: number];
}>();

const grantsFullPhotoAccess = ref(false);
const grantsDownload = ref(false);
const grantsUpload = ref(false);
const grantsEdit = ref(false);
const grantsMove = ref(false);
const grantsDelete = ref(false);
const grantsReadAccess = ref(true);
const highlightCull = useHighlightCullGrants(grantsEdit);
const { highlightShown, cullShown, isHighlightLocked, isCullLocked, isCullOffered } = highlightCull;

// Last values the server accepted: restored when a save is refused,
// so that the checkboxes never show a change that was not saved.
let saved = props.perm;

function load(permisison: App.Http.Resources.Models.AccessPermissionResource) {
	grantsFullPhotoAccess.value = permisison.grants_full_photo_access;
	grantsDownload.value = permisison.grants_download;
	grantsUpload.value = permisison.grants_upload;
	grantsEdit.value = permisison.grants_edit;
	grantsMove.value = permisison.grants_move;
	grantsDelete.value = permisison.grants_delete;
	highlightCull.load(permisison);
}

function edit() {
	const data = {
		perm_id: props.perm.id as number,
		grants_full_photo_access: grantsFullPhotoAccess.value,
		grants_download: grantsDownload.value,
		grants_upload: grantsUpload.value,
		grants_edit: grantsEdit.value,
		grants_move: grantsMove.value,
		grants_delete: grantsDelete.value,
		...highlightCull.payload(),
	};
	SharingService.edit(data)
		.then((response) => {
			saved = response.data;
			load(saved);
			toast.add({ severity: "success", summary: trans("toasts.success"), detail: trans("sharing.permission_edited"), life: 1000 });
		})
		.catch(() => load(saved));
}

load(props.perm);

const deletePermission = () => {
	if (props.perm.id === null) {
		return;
	}
	emits("delete", props.perm.id);
};

watch(
	() => props.perm,
	(newVal) => {
		saved = newVal;
		load(newVal);
	},
);
</script>
