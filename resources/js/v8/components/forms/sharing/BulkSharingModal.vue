<template>
	<DialogFrame
		v-model:open="visible"
		icon="lucide:user-plus"
		:title="$t('sharing.bluk_share')"
		:action="$t('sharing.share')"
		:disabled="!selectedAlbums.length || !selectedUsersOrGroups.length"
		@submit="create"
	>
		<p class="px-1 text-toned">{{ $t("sharing.bulk_share_instr") }}</p>
		<SettingsCard icon="lucide:users" :title="$t('sharing.title')">
			<FormRow for="share_albums" :label="$t('sharing.albums')">
				<USelectMenu
					id="share_albums"
					v-model="selectedAlbums"
					:items="targetAlbums"
					label-key="original"
					value-key="id"
					multiple
					class="w-full"
					:placeholder="$t('sharing.albums')"
				>
					<template #item-label="{ item }">{{ item.original.trim() }}</template>
				</USelectMenu>
			</FormRow>
			<FormRow for="share_users" :label="$t('sharing.users')">
				<USelectMenu
					id="share_users"
					v-model="selectedUserMenuValues"
					:items="userMenuItems"
					label-key="name"
					multiple
					class="w-full"
					:loading="usersGroupsList === undefined"
					:placeholder="$t('sharing.users')"
				>
					<template #item-leading="{ item }">
						<UIcon v-if="(item as unknown as UserOrGroup).type === 'group'" name="lucide:users" />
					</template>
				</USelectMenu>
			</FormRow>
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
import FormRow from "@/v8/components/settings/structured/FormRow.vue";
import SettingsCard from "@/v8/components/settings/structured/SettingsCard.vue";
import { useHeldGrants } from "@/composables/useHeldGrants";
import { computed, ref, watch } from "vue";
import { onMounted } from "vue";
import SharingService from "@/services/sharing-service";
import { useHighlightCullGrants } from "@/v8/composables/sharing/highlightCullGrants";
import { useAppToast } from "@/v8/composables/useAppToast";
import { trans } from "laravel-vue-i18n";
import { useLycheeStateStore } from "@/stores/LycheeState";
import { storeToRefs } from "pinia";
import { UserOrGroup, useUsersAndGroupStore } from "@/stores/UsersAndGroupsState";
import type { SelectMenuItem } from "@nuxt/ui";

const { lockUpload, lockEdit } = useHeldGrants();

const visible = defineModel("visible", { default: false });
const lycheeStore = useLycheeStateStore();
const usersAndGroupsStore = useUsersAndGroupStore();
const { usersGroupsList } = storeToRefs(usersAndGroupsStore);
const toast = useAppToast();
const emits = defineEmits<{
	createdPermission: [];
}>();

const targetAlbums = ref<App.Http.Resources.Models.TargetAlbumResource[] | undefined>(undefined);
const selectedAlbums = ref<string[]>([]);
const selectedUsersOrGroups = ref<UserOrGroup[]>([]);

// USelectMenu's generic item type reserves `type` for "label" | "item" | "separator";
// UserOrGroup's own `type` field ("user" | "group") collides structurally, so bind through
// an opaque cast rather than renaming the shared `UserOrGroup` type (used by v7 too).
const userMenuItems = computed(() => usersGroupsList.value as unknown as SelectMenuItem[] | undefined);
const selectedUserMenuValues = computed<SelectMenuItem[]>({
	get: () => selectedUsersOrGroups.value as unknown as SelectMenuItem[],
	set: (v) => {
		selectedUsersOrGroups.value = v as unknown as UserOrGroup[];
	},
});

const grantsFullPhotoAccess = ref(false);
const grantsDownload = ref(false);
const grantsUpload = ref(false);
const grantsEdit = ref(false);
const grantsMove = ref(false);
const grantsDelete = ref(false);
const grantsReadAccess = ref(true);
const highlightCull = useHighlightCullGrants(grantsEdit);
const { highlightShown, cullShown, isHighlightLocked, isCullLocked, isCullOffered } = highlightCull;

function reset() {
	selectedUsersOrGroups.value = [];
	selectedAlbums.value = [];
	grantsFullPhotoAccess.value = false;
	grantsDownload.value = false;
	grantsUpload.value = false;
	grantsEdit.value = false;
	grantsMove.value = false;
	grantsDelete.value = false;
	highlightCull.reset();
}

// Every opening starts empty, however the dialog was closed.
watch(visible, (isOpen) => {
	if (isOpen) {
		reset();
	}
});

function loadAlbums() {
	SharingService.listAlbums().then((response) => {
		targetAlbums.value = response.data;
	});
}

function create() {
	if (selectedUsersOrGroups.value === undefined || selectedUsersOrGroups.value.length === 0) {
		return;
	}
	if (selectedAlbums.value === undefined || selectedAlbums.value.length === 0) {
		return;
	}

	const userIds = selectedUsersOrGroups.value.filter((user) => user.type === "user").map((user) => user.id);
	const groupIds = selectedUsersOrGroups.value.filter((group) => group.type === "group").map((group) => group.id);

	const data = {
		album_ids: selectedAlbums.value,
		user_ids: userIds,
		group_ids: groupIds,
		grants_download: grantsDownload.value,
		grants_full_photo_access: grantsFullPhotoAccess.value,
		grants_upload: grantsUpload.value,
		grants_edit: grantsEdit.value,
		grants_move: grantsMove.value,
		grants_delete: grantsDelete.value,
		...highlightCull.payload(),
	};

	SharingService.add(data).then(() => {
		toast.add({ severity: "success", summary: trans("toasts.success"), detail: trans("sharing.permission_created"), life: 3000 });
		emits("createdPermission");
		visible.value = false;
	});
}

onMounted(async () => {
	await lycheeStore.load();
	await usersAndGroupsStore.load();
	loadAlbums();
});
</script>
