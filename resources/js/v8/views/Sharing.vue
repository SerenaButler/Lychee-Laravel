<template>
	<BulkSharingModal v-model:visible="bulkSharingVisible" @created-permission="load" />
	<AlbumCreateShareDialog
		v-if="createShareAlbum"
		v-model:open="createShareOpen"
		:album="createShareAlbum"
		:filtered-users-ids="createShareFilteredIds"
		@created-permission="load"
	/>
	<AdminPage :title="$t('sharing.title')" :description="$t('sharing.info')">
		<SettingsCard>
			<div class="flex flex-wrap items-center gap-x-6 gap-y-3 border-b border-accented px-4 py-3 sm:px-5">
				<UInput v-model="search" size="lg" icon="lucide:search" :placeholder="$t('sharing.filter_placeholder')" class="w-full sm:w-80" />
				<USwitch v-model="hideEmpty" :label="$t('sharing.hide_empty')" />
				<UButton
					size="lg"
					color="primary"
					variant="solid"
					class="sm:ms-auto"
					:label="$t('sharing.bluk_share')"
					icon="lucide:user-plus"
					@click="bulkSharingVisible = true"
				/>
			</div>
			<div v-if="loading" class="flex justify-center py-12">
				<LycheeLoadingIcon fast />
			</div>
			<p v-else-if="albumRows.length === 0" class="px-4 py-12 text-center text-toned">{{ $t("sharing.no_data") }}</p>
			<div v-else role="table" :aria-label="$t('sharing.title')">
				<div
					role="row"
					class="sticky top-(--ui-header-height) z-10 hidden items-end border-b border-accented bg-elevated py-2 text-xs font-semibold text-highlighted lg:grid"
					:class="COLUMNS"
				>
					<span role="columnheader">{{ $t("sharing.album_title") }}</span>
					<span role="columnheader" class="flex items-end">
						<span class="flex-1">{{ $t("sharing.username") }}</span>
						<span
							v-for="right in rights"
							:key="right"
							class="flex w-18 flex-col items-center gap-1"
							:title="$t(`sharing.grants.${right}`)"
						>
							<UIcon :name="GRANT_ICONS[right]" class="size-4 text-primary" />{{ $t(`sharing.rights.${right}`) }}
						</span>
						<span class="w-10" />
					</span>
				</div>
				<div
					v-for="(row, i) in albumRows"
					:key="row.id"
					role="row"
					class="grid items-start gap-y-3 border-b border-default py-2.5 [contain-intrinsic-size:auto_2.8rem] [content-visibility:auto] last:border-b-0 hover:bg-primary/5"
					:class="COLUMNS"
				>
					<span
						role="cell"
						class="flex min-h-6 min-w-0 items-center gap-1 max-lg:col-start-1"
						:style="{ paddingInlineStart: `${Math.max(albumDepths[i] - 1, 0) * 1.25}rem` }"
					>
						<UIcon v-if="albumDepths[i] > 0" name="lucide:corner-down-right" class="size-4 shrink-0 text-dimmed rtl:-scale-x-100" />
						<span class="truncate font-medium text-highlighted" :title="row.title">{{ row.title }}</span>
						<UButton
							:to="{ name: 'album', params: { albumId: row.id } }"
							target="_blank"
							size="xs"
							variant="ghost"
							color="neutral"
							icon="lucide:external-link"
							class="shrink-0 text-muted"
						/>
					</span>
					<div role="cell" class="flex min-h-6 min-w-0 flex-col justify-center gap-2 max-lg:col-span-2 max-lg:row-start-2">
						<ShareLine
							v-for="perm in row.permissions"
							:key="perm.id ?? undefined"
							labelled
							:perm="perm"
							:with-album="false"
							@delete="deletePermission"
						/>
						<span v-if="row.permissions.length === 0" class="text-dimmed">{{ $t("sharing.not_shared") }}</span>
					</div>
					<UButton
						size="xs"
						variant="outline"
						color="primary"
						icon="lucide:plus"
						class="justify-self-end"
						:aria-label="$t('sharing.add_new_access_permission')"
						:title="$t('sharing.add_new_access_permission')"
						@click="openCreateShareDialog(row)"
					/>
				</div>
			</div>
		</SettingsCard>
	</AdminPage>
</template>
<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import ShareLine from "@/v8/components/forms/sharing/ShareLine.vue";
import AdminPage from "@/v8/components/settings/structured/AdminPage.vue";
import SettingsCard from "@/v8/components/settings/structured/SettingsCard.vue";
import { GRANT_ICONS, type Grant } from "@/v8/utils/grants";
import LycheeLoadingIcon from "@/v8/components/LycheeLoadingIcon.vue";
import BulkSharingModal from "@/v8/components/forms/sharing/BulkSharingModal.vue";
import AlbumCreateShareDialog from "@/v8/components/forms/album/AlbumCreateShareDialog.vue";
import SharingService from "@/services/sharing-service";
import AlbumListV3Service from "@/services/album-list-v3-service";
import { useAppToast } from "@/v8/composables/useAppToast";
import { trans } from "laravel-vue-i18n";
import { type UserOrGroupId } from "@/stores/UsersAndGroupsState";
import { useLycheeStateStore } from "@/stores/LycheeState";

type Permission = App.Http.Resources.Models.AccessPermissionResource;
type AccessPermissionResource = App.Http.Resources.V3.AlbumAccessPermissionResource;

// Feature 129 (FR-129-07): the Cull column is Pro only.
const lycheeStore = useLycheeStateStore();

// One row per album (tree-ordered), each folding in its own zero-or-more
// permissions — mirrors BulkAlbumEdit.vue's one-row-per-album table, with a
// stacked ShareLine list standing in for BulkAlbumEdit's per-field columns.
type AlbumSharesRow = {
	id: string;
	title: string;
	_lft: number;
	_rgt: number;
	permissions: Permission[];
};

const toast = useAppToast();
const bulkSharingVisible = ref(false);
const loading = ref(false);
const search = ref("");
const hideEmpty = ref(false);

const fullAlbumRows = ref<AlbumSharesRow[]>([]);

const albumRows = computed<AlbumSharesRow[]>(() => {
	const term = search.value.trim().toLowerCase();
	return fullAlbumRows.value.filter((row) => {
		if (hideEmpty.value && row.permissions.length === 0) {
			return false;
		}
		return term === "" || row.title.toLowerCase().includes(term);
	});
});

/** O(n) depth computation using a stack of ancestor _rgt values (mirrors BulkAlbumEdit.vue). */
const albumDepths = computed<number[]>(() => {
	const depths: number[] = [];
	const stack: number[] = [];
	for (const row of albumRows.value) {
		while (stack.length > 0 && row._lft > stack[stack.length - 1]) {
			stack.pop();
		}
		depths.push(stack.length);
		stack.push(row._rgt);
	}
	return depths;
});

const COLUMNS = "gap-x-6 px-4 sm:px-5 grid-cols-[minmax(0,1fr)_2rem] lg:grid-cols-[minmax(0,1fr)_minmax(0,3.2fr)_2rem]";
const rights = computed(() =>
	(Object.keys(GRANT_ICONS) as Grant[]).filter((r) => r !== "cull" || (lycheeStore.is_pro_enabled && lycheeStore.is_culling_enabled)),
);

// Rebuilds the flat per-permission object ShareLine already knows how to
// render from the Struct-of-Arrays response at index `i`.
function adaptPermissionRow(data: AccessPermissionResource, i: number): Permission {
	return {
		id: data.permission_ids[i],
		user_id: data.user_ids[i],
		user_group_id: data.group_ids[i],
		username: data.user_names[i],
		user_group_name: data.group_names[i],
		album_title: data.album_titles[i],
		album_id: data.album_ids[i],
		grants_full_photo_access: data.grants_full_photo_accesses[i] ?? false,
		grants_download: data.grants_downloads[i] ?? false,
		grants_upload: data.grants_uploads[i] ?? false,
		grants_edit: data.grants_edits[i] ?? false,
		grants_delete: data.grants_deletes[i] ?? false,
		grants_move: data.grants_moves[i] ?? false,
		grants_highlight: data.grants_highlights[i] ?? false,
		grants_cull: data.grants_culls[i] ?? false,
	};
}

// Rebuilds one row per album (tree-ordered, matching BulkAlbumEdit's approach) from
// the flat (album, permission) Struct-of-Arrays response, folding each album's
// permissions (zero, one, or many) into that album's own row.
function groupIntoAlbumRows(data: AccessPermissionResource): AlbumSharesRow[] {
	const rows: AlbumSharesRow[] = [];
	const byAlbumId = new Map<string, AlbumSharesRow>();

	data.album_ids.forEach((album_id, i) => {
		let row = byAlbumId.get(album_id);
		if (row === undefined) {
			row = { id: album_id, title: data.album_titles[i], _lft: data._lft[i], _rgt: data._rgt[i], permissions: [] };
			byAlbumId.set(album_id, row);
			rows.push(row);
		}
		if (data.permission_ids[i] !== null) {
			row.permissions.push(adaptPermissionRow(data, i));
		}
	});

	return rows;
}

function deletePermission(id: number) {
	SharingService.delete(id).then(() => {
		toast.add({ severity: "success", summary: trans("toasts.success"), detail: trans("sharing.permission_deleted"), life: 3000 });
		for (const row of fullAlbumRows.value) {
			const idx = row.permissions.findIndex((perm) => perm.id === id);
			if (idx !== -1) {
				row.permissions.splice(idx, 1);
				return;
			}
		}
	});
}

// ── Per-row "add a share" dialog ─────────────────────────────────────────────

const createShareOpen = ref(false);
const createShareAlbum = ref<{ id: string } | undefined>(undefined);
const createShareFilteredIds = ref<UserOrGroupId[]>([]);

function sharedUserIds(permissions: Permission[]): UserOrGroupId[] {
	return permissions.map((perm) => {
		if (perm.user_group_id !== null) {
			return { id: perm.user_group_id, type: "group" };
		}
		return { id: perm.user_id, type: "user" };
	}) as UserOrGroupId[];
}

function openCreateShareDialog(row: AlbumSharesRow) {
	createShareAlbum.value = { id: row.id };
	createShareFilteredIds.value = sharedUserIds(row.permissions);
	createShareOpen.value = true;
}

function load() {
	loading.value = true;
	AlbumListV3Service.getAccessPermissions()
		.then((response) => {
			fullAlbumRows.value = groupIntoAlbumRows(response.data);
		})
		.catch((e) => {
			toast.add({ severity: "error", summary: trans("toasts.error"), detail: e.response?.data?.message, life: 3000 });
			fullAlbumRows.value = [];
		})
		.finally(() => {
			loading.value = false;
		});
}

onMounted(() => {
	load();
});
</script>
