<template>
	<!-- Set Owner Dialog -->
	<BulkSetOwnerDialog v-model:visible="isSetOwnerVisible" :album-ids="selectedIds" @transferred="onTransferred" />

	<!-- Delete Confirmation Dialog -->
	<DeleteDialog v-model:open="isDeleteVisible" :album-ids="selectedIds" @deleted="onDeleted" />

	<!-- Edit Fields Dialog -->
	<BulkEditFieldsDialog v-model:visible="isEditFieldsVisible" :album-ids="selectedIds" @patched="onPatched" />

	<AdminPage :title="$t('bulk_album_edit.title')" :description="$t('bulk_album_edit.description')">
		<UAlert
			color="neutral"
			variant="outline"
			icon="lucide:triangle-alert"
			class="shrink-0"
			:ui="{ icon: 'text-warning' }"
			:title="$t('bulk_album_edit.warning')"
		/>

		<SettingsCard>
			<!-- The buttons stay in place without a selection, so the table does not jump. The page scrolls: bar and table header stay
			     in sight, on a narrow screen the bar only while something is selected. -->
			<div
				class="top-(--ui-header-height) z-2 flex flex-wrap items-center gap-2 border-b border-accented bg-default px-4 py-3 min-[87rem]:sticky min-[87rem]:h-16"
				:class="{ sticky: selectedIds.length > 0 }"
			>
				<UInput
					v-model="search"
					size="lg"
					icon="lucide:search"
					:placeholder="$t('bulk_album_edit.filter_placeholder')"
					class="w-full sm:w-80"
					@update:model-value="onSearchInput"
				/>
				<UButton
					size="lg"
					color="neutral"
					variant="outline"
					icon="lucide:list-checks"
					:label="$t('bulk_album_edit.select_all_matching')"
					@click="selectAllMatching"
				/>
				<span class="text-sm sm:ms-auto" :class="selectedIds.length > 0 ? 'font-semibold text-highlighted' : 'text-muted'">
					{{ trans_choice("bulk_album_edit.total_selected", selectedIds.length, { n: String(selectedIds.length) }) }}
				</span>
				<UButton
					size="lg"
					color="primary"
					variant="solid"
					icon="lucide:pencil"
					:disabled="selectedIds.length === 0"
					:label="$t('bulk_album_edit.action_edit_fields')"
					@click="isEditFieldsVisible = true"
				/>
				<UButton
					v-if="numUsers > 1"
					size="lg"
					color="neutral"
					variant="outline"
					icon="lucide:user"
					:disabled="selectedIds.length === 0"
					:label="$t('bulk_album_edit.action_set_owner')"
					@click="isSetOwnerVisible = true"
				/>
				<UButton
					size="lg"
					color="error"
					variant="outline"
					icon="lucide:trash"
					:disabled="selectedIds.length === 0"
					:label="$t('bulk_album_edit.action_delete')"
					@click="isDeleteVisible = true"
				/>
			</div>

			<div v-if="loading" class="flex justify-center py-12">
				<LycheeLoadingIcon fast />
			</div>
			<UTable
				v-else
				:data="albums"
				:columns="columns"
				sticky
				:meta="{ class: { tr: (row) => (selectedIds.includes(row.original.id) ? 'bg-primary/10' : '') } }"
				:ui="{
					base: ['w-full table-fixed', isPhone ? '' : 'min-w-[82rem]'],
					thead: 'bg-elevated backdrop-blur-none min-[87rem]:top-[calc(var(--ui-header-height)+4rem)]',
					th: 'px-2 py-2 text-xs',
					td: 'px-2 py-0 text-toned',
					tr: 'h-11 hover:bg-primary/5',
				}"
				:virtualize="virtualize"
				ref="table"
				class="text-sm min-[87rem]:overflow-visible"
			>
				<template #select-header>
					<UCheckbox
						:model-value="isPageAllSelected"
						@update:model-value="(v: boolean | 'indeterminate') => toggleSelectPage(v === true)"
					/>
				</template>
				<template #select-cell="{ row }">
					<UCheckbox :model-value="selectedIds.includes(row.original.id)" @update:model-value="() => toggleRow(row.original.id)" />
				</template>
				<template #title-cell="{ row }">
					<span class="flex items-center gap-1" :style="{ paddingInlineStart: `${Math.max(albumDepths[row.index] - 1, 0) * 1.25}rem` }">
						<UIcon
							v-if="albumDepths[row.index] > 0"
							name="lucide:corner-down-right"
							class="size-4 shrink-0 text-dimmed rtl:-scale-x-100"
						/>
						<UInput
							v-if="editingTitleId === row.original.id"
							v-model="editingTitleValue"
							autofocus
							class="flex-1"
							@blur="saveTitle(row.original)"
							@keyup.enter="saveTitle(row.original)"
							@keyup.escape="cancelEditTitle"
						/>
						<span
							v-else
							class="cursor-text truncate font-medium text-highlighted hover:text-primary"
							:title="row.original.title"
							@click="startEditTitle(row.original)"
							>{{ row.original.title }}</span
						>
						<UButton
							:to="{ name: 'album', params: { albumId: row.original.id } }"
							target="_blank"
							size="xs"
							variant="ghost"
							color="neutral"
							icon="lucide:external-link"
							class="shrink-0 text-muted"
						/>
					</span>
				</template>
				<template v-for="hint in switchHeaders" :key="hint.id" #[`${hint.id}-header`]>
					<span class="flex flex-col items-center gap-1">
						<UIcon :name="hint.icon" class="size-4 text-primary" />
						<span class="whitespace-normal leading-tight">{{ $t(hint.label) }}</span>
					</span>
				</template>
				<template #is_nsfw-cell="{ row }">
					<USwitch
						size="sm"
						class="justify-center"
						:model-value="row.original.is_nsfw"
						color="error"
						@update:model-value="(val: boolean) => onInlineToggle(row.original.id, 'is_nsfw', val)"
					/>
				</template>
				<template #is_public-cell="{ row }">
					<USwitch
						size="sm"
						class="justify-center"
						:model-value="row.original.is_public"
						@update:model-value="(val: boolean) => onInlineToggle(row.original.id, 'is_public', val)"
					/>
				</template>
				<template #is_link_required-cell="{ row }">
					<USwitch
						size="sm"
						class="justify-center"
						:model-value="row.original.is_link_required"
						:disabled="!row.original.is_public"
						@update:model-value="(val: boolean) => onInlineToggle(row.original.id, 'is_link_required', val)"
					/>
				</template>
				<template #grants_download-cell="{ row }">
					<USwitch
						size="sm"
						class="justify-center"
						:model-value="row.original.grants_download"
						:disabled="!row.original.is_public"
						@update:model-value="(val: boolean) => onInlineToggle(row.original.id, 'grants_download', val)"
					/>
				</template>
				<template #grants_full_photo_access-cell="{ row }">
					<USwitch
						size="sm"
						class="justify-center"
						:model-value="row.original.grants_full_photo_access"
						:disabled="!row.original.is_public"
						@update:model-value="(val: boolean) => onInlineToggle(row.original.id, 'grants_full_photo_access', val)"
					/>
				</template>
				<template #grants_upload-cell="{ row }">
					<USwitch
						size="sm"
						class="justify-center"
						:model-value="row.original.grants_upload"
						:disabled="!row.original.is_public || !is_se_enabled"
						color="error"
						@update:model-value="(val: boolean) => onInlineToggle(row.original.id, 'grants_upload', val)"
					/>
				</template>
				<template #photo_sorting-cell="{ row }">
					<div class="flex items-center gap-1">
						<USelectMenu
							v-if="editingSortingId === row.original.id + '_photo'"
							:model-value="optionFor(photoSortingColumnItems, row.original.photo_sorting_col)"
							:items="photoSortingColumnItems"
							label-key="label"
							size="sm"
							default-open
							:search-input="false"
							:ui="{ content: 'min-w-48' }"
							class="min-w-0 flex-1 text-xs"
							@update:model-value="
								(v: SelectOption<App.Enum.ColumnSortingPhotoType | null> | undefined) =>
									savePhotoSortingCol(row.original.id, v?.value ?? null)
							"
							@update:open="(o: boolean) => !o && closeEditSorting()"
						>
							<template #default="{ modelValue }">{{ selectedLabel(modelValue) }}</template>
							<template #item-label="{ item }">{{ $t(item.label) }}</template>
						</USelectMenu>
						<span
							v-else
							class="min-w-0 flex-1 cursor-pointer truncate rounded-md border border-accented px-2 py-1 text-start text-xs hover:border-primary"
							@click="startEditPhotoSorting(row.original.id)"
							>{{ sortingColumnLabel(photoSortingColumnItems, row.original.photo_sorting_col) }}</span
						>
						<UButton
							size="sm"
							variant="ghost"
							color="neutral"
							:icon="row.original.photo_sorting_order === 'DESC' ? 'lucide:arrow-down-wide-narrow' : 'lucide:arrow-up-wide-narrow'"
							:disabled="row.original.photo_sorting_col === null"
							@click="
								onInlineSortingChange(
									row.original.id,
									'photo_sorting_order',
									row.original.photo_sorting_order === 'DESC' ? 'ASC' : 'DESC',
								)
							"
						/>
					</div>
				</template>
				<template #album_sorting-cell="{ row }">
					<div class="flex items-center gap-1">
						<USelectMenu
							v-if="editingSortingId === row.original.id + '_album'"
							:model-value="optionFor(albumSortingColumnItems, row.original.album_sorting_col)"
							:items="albumSortingColumnItems"
							label-key="label"
							size="sm"
							default-open
							:search-input="false"
							:ui="{ content: 'min-w-48' }"
							class="min-w-0 flex-1 text-xs"
							@update:model-value="
								(v: SelectOption<App.Enum.ColumnSortingAlbumType | null> | undefined) =>
									saveAlbumSortingCol(row.original.id, v?.value ?? null)
							"
							@update:open="(o: boolean) => !o && closeEditSorting()"
						>
							<template #default="{ modelValue }">{{ selectedLabel(modelValue) }}</template>
							<template #item-label="{ item }">{{ $t(item.label) }}</template>
						</USelectMenu>
						<span
							v-else
							class="min-w-0 flex-1 cursor-pointer truncate rounded-md border border-accented px-2 py-1 text-start text-xs hover:border-primary"
							@click="startEditAlbumSorting(row.original.id)"
							>{{ sortingColumnLabel(albumSortingColumnItems, row.original.album_sorting_col) }}</span
						>
						<UButton
							size="sm"
							variant="ghost"
							color="neutral"
							:icon="row.original.album_sorting_order === 'DESC' ? 'lucide:arrow-down-wide-narrow' : 'lucide:arrow-up-wide-narrow'"
							:disabled="row.original.album_sorting_col === null"
							@click="
								onInlineSortingChange(
									row.original.id,
									'album_sorting_order',
									row.original.album_sorting_order === 'DESC' ? 'ASC' : 'DESC',
								)
							"
						/>
					</div>
				</template>
				<template #created_at-cell="{ row }">
					<UTooltip :text="takenTooltipOf(row.original)">
						<span>{{ formatDate(row.original.created_at) }}</span>
					</UTooltip>
				</template>
				<template #actions-cell="{ row }">
					<UButton size="sm" variant="ghost" color="neutral" icon="lucide:pencil" @click="quickEditAlbum(row.original.id)" />
				</template>
			</UTable>
		</SettingsCard>
	</AdminPage>
</template>

<script setup lang="ts">
import { computed, nextTick, onMounted, ref, useTemplateRef } from "vue";
import { observeWindowOffset, observeWindowRect, windowScroll } from "@tanstack/vue-virtual";
import { breakpointsTailwind, useBreakpoints } from "@vueuse/core";
import { storeToRefs } from "pinia";
import { trans, trans_choice } from "laravel-vue-i18n";
import { useAppToast } from "@/v8/composables/useAppToast";
import LycheeLoadingIcon from "@/v8/components/LycheeLoadingIcon.vue";
import AdminPage from "@/v8/components/settings/structured/AdminPage.vue";
import SettingsCard from "@/v8/components/settings/structured/SettingsCard.vue";
import DeleteDialog from "@/v8/components/forms/gallery-dialogs/DeleteDialog.vue";
import BulkSetOwnerDialog from "@/v8/components/forms/bulk-album-edit/BulkSetOwnerDialog.vue";
import BulkEditFieldsDialog from "@/v8/components/forms/bulk-album-edit/BulkEditFieldsDialog.vue";
import BulkAlbumEditService, { type BulkAlbumResource } from "@/services/bulk-album-edit-service";
import AlbumListV3Service from "@/services/album-list-v3-service";
import AlbumService from "@/services/album-service";
import { useAlbumListStore } from "@/stores/AlbumListState";
import UsersService from "@/services/users-service";
import { licenseOptions, photoSortingColumnsOptions, albumSortingColumnsOptions, type SelectOption } from "@/config/constants";
import { useLycheeStateStore } from "@/stores/LycheeState";
import { takenRangeLabel } from "@/v8/utils/takenRange";
import { optionFor, sortingOrderValueFor, withDefaultOption } from "@/v8/utils/albumSelectOptions";
import type { TableColumn } from "@nuxt/ui";

/** A bulk edit row of this page: the shared row plus the capture range of the v3 fields (FR-103-14). */
type BulkAlbumRow = BulkAlbumResource & { min_taken_at: string | null; max_taken_at: string | null };

// A phone shows the columns that fit; everything else is in the dialog behind the pencil.
const isPhone = useBreakpoints(breakpointsTailwind).smaller("sm");

const toast = useAppToast();
const albumListStore = useAlbumListStore();

const { is_se_enabled, is_se_preview_enabled } = storeToRefs(useLycheeStateStore());

const numUsers = ref(0);
UsersService.count().then((data) => {
	numUsers.value = data.data;
});

// ── State ─────────────────────────────────────────────────────────────────────

const albums = ref<BulkAlbumRow[]>([]);
const loading = ref(false);
const search = ref("");

const selectedIds = ref<string[]>([]);

// -- dialogs --
const isSetOwnerVisible = ref(false);
const isDeleteVisible = ref(false);
const isEditFieldsVisible = ref(false);

// -- inline title edit --
const editingTitleId = ref<string | null>(null);
const editingTitleValue = ref<string>("");
const editingSortingId = ref<string | null>(null);

let searchTimeout: ReturnType<typeof setTimeout> | null = null;

// ── Computed helpers ──────────────────────────────────────────────────────────

/** O(n) depth computation using a stack of ancestor _rgt values. */
const albumDepths = computed<number[]>(() => {
	const depths: number[] = [];
	const stack: number[] = [];
	for (const row of albums.value) {
		while (stack.length > 0 && row._lft > stack[stack.length - 1]) {
			stack.pop();
		}
		depths.push(stack.length);
		stack.push(row._rgt);
	}
	return depths;
});

const isPageAllSelected = computed<boolean>(() => {
	return albums.value.length > 0 && albums.value.every((a) => selectedIds.value.includes(a.id));
});

// `table-fixed` with a set table width takes the column widths from the header row alone, so they
// stay put while virtualized rows come and go. The title has no width and gets what is left.
// Full literal class names: Tailwind's scanner does not evaluate template literals.
function col(id: string, width: string, extra: Partial<TableColumn<BulkAlbumRow>> = {}): TableColumn<BulkAlbumRow> {
	return { id, meta: { class: { th: width, td: "truncate" } }, ...extra } as TableColumn<BulkAlbumRow>;
}

const columns = computed<TableColumn<BulkAlbumRow>[]>(() => {
	const select = col("select", "w-12 ps-4", { meta: { class: { th: "w-12 ps-4", td: "ps-4" } } });
	const title = col("title", "", { header: trans("bulk_album_edit.col_title") });
	const actions = col("actions", "w-12");
	if (isPhone.value) {
		return [select, title, switchCol("is_public"), actions];
	}
	const cols = [
		select,
		title,
		col("owner", "w-24", { accessorKey: "owner_name", header: trans("bulk_album_edit.col_owner") } as Partial<TableColumn<BulkAlbumRow>>),
		col("license", "w-36", {
			header: trans("bulk_album_edit.col_license"),
			cell: ({ row }) => licenseLabel(row.original.license),
		}),
		...["is_nsfw", "is_public", "is_link_required", "grants_download", "grants_full_photo_access"].map(switchCol),
	];
	if (is_se_enabled.value || is_se_preview_enabled.value) {
		cols.push(switchCol("grants_upload"));
	}
	cols.push(
		col("photo_sorting", "w-36", { header: trans("bulk_album_edit.col_photo_sorting") }),
		col("album_sorting", "w-36", { header: trans("bulk_album_edit.col_album_sorting") }),
		col("created_at", "w-26", { header: trans("bulk_album_edit.col_created_at") }),
		actions,
	);
	return cols;
});

/** The short code of a CC license, the full names do not fit the column. */
function licenseLabel(license: string | null): string {
	return license?.startsWith("CC") === true ? license : sortingColumnLabel(licenseOptions, license);
}

function switchCol(id: string): TableColumn<BulkAlbumRow> {
	return { id, meta: { class: { th: "w-18 px-0 text-center", td: "text-center" } } };
}

// The rows are virtualized against the page. Nuxt UI only knows elements as scroll container, so the
// functions TanStack Virtual has for the window are handed through.
const table = useTemplateRef<{ $el: HTMLElement }>("table");
const tableTop = ref(0);
const virtualize = computed(() => ({
	estimateSize: 45,
	overscan: 15,
	scrollMargin: tableTop.value,
	getScrollElement: () => window as unknown as Element,
	observeElementRect: observeWindowRect as never,
	observeElementOffset: observeWindowOffset as never,
	scrollToFn: windowScroll as never,
}));
function measureTable(): void {
	tableTop.value = (table.value?.$el.getBoundingClientRect().top ?? 0) + window.scrollY;
}

// Feature 105 (FR-105-10): a column following the gallery setting is the "Default" entry.
const photoSortingColumnItems = withDefaultOption(photoSortingColumnsOptions);
const albumSortingColumnItems = withDefaultOption(albumSortingColumnsOptions);

function sortingColumnLabel<T>(options: SelectOption<T>[], value: string | null): string {
	const option = optionFor(options, value);
	return option === undefined ? "—" : trans(option.label);
}

function selectedLabel<T>(option: SelectOption<T> | undefined): string {
	// A non-breaking space keeps the trigger at its normal height; anything else empty collapses it.
	return option ? trans(option.label) : "\u00a0";
}

function formatDate(iso: string): string {
	return new Date(iso).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

// Switch column headers: an icon, the column label as tooltip (FR-103-13).
const switchHeaders = [
	{ id: "is_nsfw", icon: "lucide:triangle-alert", label: "bulk_album_edit.col_is_nsfw" },
	{ id: "is_public", icon: "lucide:eye", label: "bulk_album_edit.col_is_public" },
	{ id: "is_link_required", icon: "lucide:link", label: "bulk_album_edit.col_is_link_required" },
	{ id: "grants_download", icon: "lucide:cloud-download", label: "bulk_album_edit.col_grants_download" },
	{ id: "grants_full_photo_access", icon: "lucide:app-window", label: "bulk_album_edit.col_grants_full_photo_access" },
	{ id: "grants_upload", icon: "lucide:upload", label: "bulk_album_edit.col_grants_upload" },
];

// Capture range on the creation date, "No data" without capture date (FR-103-15).
function takenTooltipOf(album: BulkAlbumRow): string {
	const range = takenRangeLabel(album.min_taken_at, album.max_taken_at, formatDate);
	return range === null ? trans("bulk_album_edit.taken_none") : trans("bulk_album_edit.taken_range", { range });
}

// ── Data Loading (single unpaginated fetch, client-side search, rendering left
// to the table's own virtualization) ─────────────────────────────────────────
// `fullAlbums` holds the complete curated set once fetched; `albums.value` for a
// given search is always a *filter* over it (never a clone), so the existing
// inline-edit handlers below, which mutate a displayed row in place,
// automatically keep `fullAlbums` in sync without any extra bookkeeping.

const fullAlbums = ref<BulkAlbumRow[] | undefined>(undefined);

function adaptBulkEditRow(
	data: App.Http.Resources.V3.AlbumListResource,
	bulk: App.Http.Resources.V3.AlbumListBulkEditFieldsResource,
	i: number,
): BulkAlbumRow {
	return {
		id: data.ids[i],
		title: data.titles[i],
		owner_id: bulk.owner_ids[i],
		owner_name: bulk.owner_names[i],
		description: bulk.descriptions[i],
		copyright: bulk.copyrights[i],
		license: bulk.licenses[i],
		photo_layout: bulk.photo_layouts[i],
		photo_sorting_col: bulk.photo_sorting_cols[i],
		photo_sorting_order: bulk.photo_sorting_orders[i],
		album_sorting_col: bulk.album_sorting_cols[i],
		album_sorting_order: bulk.album_sorting_orders[i],
		album_thumb_aspect_ratio: bulk.album_thumb_aspect_ratios[i],
		album_timeline: bulk.album_timelines[i],
		photo_timeline: bulk.photo_timelines[i],
		is_nsfw: bulk.is_nsfws[i],
		_lft: data._lft[i],
		_rgt: data._rgt[i],
		is_public: bulk.is_publics[i],
		is_link_required: bulk.is_link_requireds[i],
		grants_full_photo_access: bulk.grants_full_photo_accesses[i],
		grants_download: bulk.grants_downloads[i],
		grants_upload: bulk.grants_uploads[i],
		created_at: bulk.created_ats[i],
		min_taken_at: bulk.min_taken_ats[i],
		max_taken_at: bulk.max_taken_ats[i],
	};
}

function ensureFullAlbumsLoaded(): Promise<BulkAlbumRow[]> {
	if (fullAlbums.value !== undefined) {
		return Promise.resolve(fullAlbums.value);
	}
	return AlbumListV3Service.getAlbums({ for_bulk_edit: true }).then((response) => {
		const data = response.data;
		const bulk = data.bulk_edit as App.Http.Resources.V3.AlbumListBulkEditFieldsResource;
		const rows = data.ids.map((_, i) => adaptBulkEditRow(data, bulk, i));
		fullAlbums.value = rows;
		return rows;
	});
}

function filterFullAlbums(rows: BulkAlbumRow[]): BulkAlbumRow[] {
	const term = search.value.trim().toLowerCase();
	if (term === "") {
		return rows;
	}
	return rows.filter((a) => a.title.toLowerCase().includes(term));
}

function load(): void {
	loading.value = true;
	ensureFullAlbumsLoaded()
		.then((rows) => {
			albums.value = filterFullAlbums(rows);
		})
		.catch(() => {
			toast.add({ severity: "error", summary: trans("toasts.error"), detail: trans("bulk_album_edit.error_load"), life: 3000 });
		})
		.finally(() => {
			loading.value = false;
			nextTick(measureTable);
		});
}

function onSearchInput(): void {
	if (searchTimeout !== null) {
		clearTimeout(searchTimeout);
	}
	searchTimeout = setTimeout(() => {
		selectedIds.value = [];
		albums.value = [];
		load();
	}, 350);
}

// ── Selection ─────────────────────────────────────────────────────────────────

function toggleRow(id: string): void {
	if (selectedIds.value.includes(id)) {
		selectedIds.value = selectedIds.value.filter((i) => i !== id);
	} else {
		selectedIds.value = [...selectedIds.value, id];
	}
}

function toggleSelectPage(selectAll: boolean): void {
	if (selectAll) {
		const newIds = new Set(selectedIds.value);
		albums.value.forEach((a) => newIds.add(a.id));
		selectedIds.value = Array.from(newIds);
	} else {
		const pageIds = new Set(albums.value.map((a) => a.id));
		selectedIds.value = selectedIds.value.filter((id) => !pageIds.has(id));
	}
}

function selectAllMatching(): void {
	ensureFullAlbumsLoaded().then((rows) => {
		const newIds = new Set(selectedIds.value);
		filterFullAlbums(rows).forEach((a) => newIds.add(a.id));
		selectedIds.value = Array.from(newIds);
	});
}

// ── Inline title editing ─────────────────────────────────────────────────────

function startEditTitle(album: BulkAlbumRow): void {
	editingTitleId.value = album.id;
	editingTitleValue.value = album.title;
}

function saveTitle(album: BulkAlbumRow): void {
	if (editingTitleId.value !== album.id) {
		return;
	}
	const newTitle = editingTitleValue.value.trim();
	editingTitleId.value = null;
	if (newTitle === album.title || newTitle === "") {
		return;
	}
	const originalTitle = album.title;
	album.title = newTitle;
	AlbumService.rename(album.id, newTitle)
		.then(() => albumListStore.invalidate())
		.catch(() => {
			album.title = originalTitle;
			toast.add({ severity: "error", summary: trans("toasts.error"), detail: trans("bulk_album_edit.error_patch"), life: 3000 });
		});
}

function cancelEditTitle(): void {
	editingTitleId.value = null;
}

// ── Sorting editing ────────────────────────────────────────────────────────────
// USelectMenu has no imperative `.show()` equivalent to PrimeVue's Select; the
// dropdown simply opens on click like a normal select once rendered in edit mode.

function startEditPhotoSorting(albumId: string): void {
	editingSortingId.value = albumId + "_photo";
}

function startEditAlbumSorting(albumId: string): void {
	editingSortingId.value = albumId + "_album";
}

function closeEditSorting(): void {
	editingSortingId.value = null;
}

function savePhotoSortingCol(albumId: string, val: string | null): void {
	onInlineSortingColumnChange(albumId, "photo_sorting_col", "photo_sorting_order", val);
	editingSortingId.value = null;
}

function saveAlbumSortingCol(albumId: string, val: string | null): void {
	onInlineSortingColumnChange(albumId, "album_sorting_col", "album_sorting_order", val);
	editingSortingId.value = null;
}

// ── Quick edit ────────────────────────────────────────────────────────────────

function quickEditAlbum(id: string): void {
	selectedIds.value = [id];
	isEditFieldsVisible.value = true;
}

// ── Inline editing ────────────────────────────────────────────────────────────

function onInlineToggle(
	albumId: string,
	field: "is_public" | "is_nsfw" | "is_link_required" | "grants_full_photo_access" | "grants_download" | "grants_upload",
	value: boolean,
): void {
	const album = albums.value.find((a) => a.id === albumId);
	if (album === undefined) {
		return;
	}
	const originalValue = album[field];
	album[field] = value;
	BulkAlbumEditService.patchAlbums({ album_ids: [albumId], [field]: value }).catch(() => {
		album[field] = originalValue;
		toast.add({ severity: "error", summary: trans("toasts.error"), detail: trans("bulk_album_edit.error_patch"), life: 3000 });
	});
}

function onInlineSortingChange(
	albumId: string,
	field: "photo_sorting_col" | "photo_sorting_order" | "album_sorting_col" | "album_sorting_order",
	value: string | null,
): void {
	const album = albums.value.find((a) => a.id === albumId);
	if (album === undefined) {
		return;
	}
	const originalValue = album[field];
	album[field] = value;
	BulkAlbumEditService.patchAlbums({ album_ids: [albumId], [field]: value }).catch(() => {
		album[field] = originalValue;
		toast.add({ severity: "error", summary: trans("toasts.error"), detail: trans("bulk_album_edit.error_patch"), life: 3000 });
	});
}

// A column is always stored with its order (FR-105-10): the album ignores one without the other.
function onInlineSortingColumnChange(
	albumId: string,
	columnField: "photo_sorting_col" | "album_sorting_col",
	orderField: "photo_sorting_order" | "album_sorting_order",
	column: string | null,
): void {
	const album = albums.value.find((a) => a.id === albumId);
	if (album === undefined) {
		return;
	}
	const originalColumn = album[columnField];
	const originalOrder = album[orderField];
	const order = sortingOrderValueFor(column, originalOrder);
	album[columnField] = column;
	album[orderField] = order;
	BulkAlbumEditService.patchAlbums({ album_ids: [albumId], [columnField]: column, [orderField]: order }).catch(() => {
		album[columnField] = originalColumn;
		album[orderField] = originalOrder;
		toast.add({ severity: "error", summary: trans("toasts.error"), detail: trans("bulk_album_edit.error_patch"), life: 3000 });
	});
}

// ── Set Owner ─────────────────────────────────────────────────────────────────

function onTransferred(): void {
	selectedIds.value = [];
	fullAlbums.value = undefined;
	load();
}

// ── Delete ────────────────────────────────────────────────────────────────────

function onDeleted(): void {
	selectedIds.value = [];
	fullAlbums.value = undefined;
	load();
}

// ── Edit Fields ───────────────────────────────────────────────────────────────

function onPatched(): void {
	fullAlbums.value = undefined;
	load();
}

// ── Lifecycle ─────────────────────────────────────────────────────────────────

onMounted(() => {
	load();
});
</script>
