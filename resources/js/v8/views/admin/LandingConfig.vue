<template>
	<LandingLinkFormDialog v-model:open="isLinkFormVisible" :link="editingLink" :next-sort-order="links.length" @saved="loadLinks" />

	<UHeader :toggle="false">
		<template #left>
			<OpenLeftMenu />
		</template>
		{{ $t("landing_config.title") }}
		<template #right><SettingsLookSwitch v-model="look" @edit="router.push({ name: 'settings', params: { tab: 'look' } })" /></template>
	</UHeader>

	<div v-bind="lookAttributes" class="settings-page flex min-h-[calc(100dvh-var(--ui-header-height))] justify-center bg-muted">
		<div class="w-full max-w-[100rem] p-4 pb-10">
			<div v-if="stored === undefined" class="flex justify-center py-12">
				<LycheeLoadingIcon fast class="text-3xl" />
			</div>
			<template v-else>
				<UnsavedBar
					v-if="modified.length > 0"
					class="mb-4"
					:count="modified.length"
					:saving="isSaving"
					@save="save"
					@discard="modified = []"
				/>
				<StructuredSettings
					editor
					:layout="LANDING_EDITOR_LAYOUT"
					:slot-tabs="valueOf('landing_layout') === 'studio' ? [] : LINKS_TAB"
					:configs="landingConfigs"
					:all-configs="configs"
					:modified="modified"
					@filled="update"
					@reset="reset"
				>
					<template #links>
						<SettingsCard icon="lucide:link" :title="$t('landing_config.tab_links')">
							<div class="flex flex-col gap-4 p-5">
								<div v-if="links.length === 0" class="text-center py-12 text-muted">{{ $t("landing_link.no_links") }}</div>

								<div v-else class="flex flex-col gap-2">
									<div
										v-for="(link, index) in links"
										:key="link.id"
										draggable="true"
										class="flex items-center gap-3 border border-default rounded-lg px-3 py-2 bg-elevated cursor-move"
										@dragstart="dragStart(index)"
										@dragover.prevent
										@drop="dropLink(index)"
									>
										<UIcon name="lucide:grip-vertical" class="text-muted shrink-0" />
										<span class="font-medium w-40 truncate">{{ link.label }}</span>
										<span class="text-muted text-xs flex-1 truncate">{{ link.url }}</span>
										<UBadge v-if="link.is_built_in" color="neutral" variant="subtle" size="sm">
											{{ $t("landing_link.badge_built_in") }}
										</UBadge>
										<UBadge color="neutral" size="sm">{{ $t(`landing_link.placement_${link.placement}`) }}</UBadge>
										<USwitch :model-value="link.enabled" @update:model-value="() => toggleLinkEnabled(link)" />
										<UButton icon="lucide:pencil" color="neutral" variant="ghost" size="sm" @click="openEditLink(link)" />
										<UButton
											v-if="!link.is_built_in"
											icon="lucide:trash"
											color="error"
											variant="ghost"
											size="sm"
											@click="deleteLink(link)"
										/>
										<UButton
											v-else
											icon="lucide:lock"
											color="neutral"
											variant="ghost"
											size="sm"
											disabled
											:title="$t('landing_link.built_in_cannot_delete')"
										/>
									</div>
								</div>

								<UButton size="lg" icon="lucide:plus" class="self-end" @click="openCreateLink">{{
									$t("landing_link.create")
								}}</UButton>
							</div>
						</SettingsCard>
					</template>
					<template #featured_content>
						<SettingsCard
							v-if="valueOf('landing_featured_items_mode') === 'manual'"
							icon="lucide:list-plus"
							:title="$t('landing_featured_item.title')"
						>
							<div class="flex flex-col gap-4 p-5">
								<div class="flex gap-2">
									<UInput
										v-model="searchTerm"
										class="flex-1"
										:placeholder="$t('landing_featured_item.search_placeholder')"
										@keyup.enter="runSearch"
									/>
									<UButton size="lg" :loading="isSearching" @click="runSearch">{{ $t("landing_featured_item.add") }}</UButton>
								</div>
								<div v-if="searchResults.length > 0" class="flex flex-col gap-2 max-h-64 overflow-y-auto">
									<div
										v-for="result in searchResults"
										:key="`${result.item_type}-${result.id}`"
										class="flex items-center gap-3 border border-default rounded-lg px-3 py-2"
									>
										<span class="text-xs uppercase text-muted w-14">{{
											$t(`landing_featured_item.type_${result.item_type}`)
										}}</span>
										<span class="flex-1 truncate">{{ result.title }}</span>
										<UButton size="sm" color="primary" variant="soft" @click="addFeaturedItem(result)">
											{{ $t("landing_featured_item.add") }}
										</UButton>
									</div>
								</div>

								<div v-if="featuredItems.length === 0" class="text-center py-8 text-muted">
									{{ $t("landing_featured_item.no_items") }}
								</div>
								<div v-else class="flex flex-col gap-2">
									<div
										v-for="(item, index) in featuredItems"
										:key="item.id"
										draggable="true"
										class="flex items-center gap-3 border border-default rounded-lg px-3 py-2 bg-elevated cursor-move"
										@dragstart="dragStartFeatured(index)"
										@dragover.prevent
										@drop="dropFeatured(index)"
									>
										<UIcon name="lucide:grip-vertical" class="text-muted shrink-0" />
										<span class="text-xs uppercase text-muted w-14">{{
											$t(`landing_featured_item.type_${item.item_type}`)
										}}</span>
										<!-- A photo or album deleted since has no title: its id is all that is left. -->
										<span v-if="item.title !== null" class="flex-1 truncate">{{ item.title }}</span>
										<span v-else class="flex-1 truncate font-mono text-xs text-muted">{{ item.item_id }}</span>
										<USwitch :model-value="item.enabled" @update:model-value="() => toggleFeaturedEnabled(item)" />
										<UButton icon="lucide:trash" color="error" variant="ghost" size="sm" @click="deleteFeatured(item)" />
									</div>
								</div>
							</div>
						</SettingsCard>
					</template>
					<template #aside>
						<div class="flex min-w-0 flex-1 flex-col gap-4 xl:sticky xl:top-16 xl:mt-12">
							<LandingPreview :stored="stored" :value-of="valueOf" :links="links" />
							<UButton
								class="self-center"
								color="neutral"
								variant="outline"
								size="lg"
								icon="lucide:settings"
								:to="{ name: 'settings', params: { tab: 'Mod Welcome' } }"
								>{{ $t("settings_layout.all_landing") }}</UButton
							>
						</div>
					</template>
				</StructuredSettings>
			</template>
		</div>
	</div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { trans } from "laravel-vue-i18n";
import { useRouter } from "vue-router";
import OpenLeftMenu from "@/v8/components/headers/OpenLeftMenu.vue";
import LycheeLoadingIcon from "@/v8/components/LycheeLoadingIcon.vue";
import LandingLinkFormDialog from "@/v8/components/forms/landing/LandingLinkFormDialog.vue";
import LandingPreview from "@/v8/components/landing/LandingPreview.vue";
import SettingsLookSwitch from "@/v8/components/settings/SettingsLookSwitch.vue";
import UnsavedBar from "@/v8/components/settings/UnsavedBar.vue";
import SettingsCard from "@/v8/components/settings/structured/SettingsCard.vue";
import StructuredSettings from "@/v8/components/settings/structured/StructuredSettings.vue";
import { usePendingSettings } from "@/v8/composables/settings/usePendingSettings";
import { useSettingsLook } from "@/v8/composables/settings/useSettingsLook";
import { LANDING_EDITOR_LAYOUT } from "@/v8/utils/settingsLayout";
import InitService from "@/services/init-service";
import SettingsService from "@/services/settings-service";
import LandingLinkService from "@/services/landing-link-service";
import LandingFeaturedItemService from "@/services/landing-featured-item-service";
import SearchService from "@/services/search-service";
import { useAppToast } from "@/v8/composables/useAppToast";
import { useConfirmDialog } from "@/v8/composables/useConfirmDialog";
import { useLycheeStateStore } from "@/stores/LycheeState";

/** The landing page settings with a live preview, plus its links and featured content. */
const toast = useAppToast();
const router = useRouter();
const { confirm } = useConfirmDialog();
useLycheeStateStore().load();
const { look, lookAttributes } = useSettingsLook();

const LINKS_TAB = [{ id: "links", icon: "lucide:link" }];
const EDITOR_KEYS = LANDING_EDITOR_LAYOUT.flatMap((tab) => tab.sections.flatMap((s) => s.keys));

const configs = ref<App.Http.Resources.Models.ConfigResource[]>([]);
const landingConfigs = computed(() => configs.value.filter((c) => EDITOR_KEYS.includes(c.key)));
const stored = ref<App.Http.Resources.GalleryConfigs.LandingPageResource | undefined>(undefined);
const isSaving = ref(false);
const { modified, valueOf, update, reset } = usePendingSettings(configs);

function loadSettings(): Promise<void> {
	return Promise.all([SettingsService.getAll(), InitService.fetchLandingData()]).then(([settings, landing]) => {
		configs.value = settings.data.flatMap((c) => c.configs);
		stored.value = landing.data;
	});
}

function save(): void {
	isSaving.value = true;
	SettingsService.setConfigs({ configs: modified.value })
		.then(() => {
			toast.add({ severity: "success", summary: trans("toasts.success"), detail: trans("landing_config.saved"), life: 3000 });
			return loadSettings().then(() => {
				modified.value = [];
			});
		})
		.catch(() => {
			toast.add({ severity: "error", summary: trans("toasts.error"), detail: trans("landing_config.save_error"), life: 5000 });
		})
		.finally(() => {
			isSaving.value = false;
		});
}

// Links tab
const links = ref<App.Http.Resources.Models.LandingLinkResource[]>([]);
const isLinkFormVisible = ref(false);
const editingLink = ref<App.Http.Resources.Models.LandingLinkResource | undefined>(undefined);
let dragLinkIndex = -1;

function loadLinks(): Promise<void> {
	return LandingLinkService.list().then((response) => {
		links.value = response.data.landing_links;
	});
}

function openCreateLink(): void {
	editingLink.value = undefined;
	isLinkFormVisible.value = true;
}

function openEditLink(link: App.Http.Resources.Models.LandingLinkResource): void {
	editingLink.value = link;
	isLinkFormVisible.value = true;
}

function toggleLinkEnabled(link: App.Http.Resources.Models.LandingLinkResource): void {
	LandingLinkService.patch(link.id, { landing_link_id: link.id, enabled: !link.enabled })
		.then((response) => {
			link.enabled = response.data.enabled;
		})
		.catch(() => {
			toast.add({ severity: "error", summary: trans("toasts.error"), detail: trans("landing_link.error_save"), life: 3000 });
		});
}

function deleteLink(link: App.Http.Resources.Models.LandingLinkResource): void {
	confirm({
		title: trans("landing_link.confirm_delete_header"),
		message: trans("landing_link.confirm_delete_message", { label: link.label }),
		severity: "danger",
	}).then((accepted) => {
		if (!accepted) {
			return;
		}
		LandingLinkService.delete(link.id)
			.then(() => {
				toast.add({ severity: "success", summary: trans("toasts.success"), detail: trans("landing_link.deleted"), life: 3000 });
				loadLinks();
			})
			.catch(() => {
				toast.add({ severity: "error", summary: trans("toasts.error"), detail: trans("landing_link.error_delete"), life: 3000 });
			});
	});
}

function dragStart(index: number): void {
	dragLinkIndex = index;
}

function dropLink(targetIndex: number): void {
	if (dragLinkIndex === -1 || dragLinkIndex === targetIndex) {
		return;
	}
	const reordered = [...links.value];
	const [moved] = reordered.splice(dragLinkIndex, 1);
	reordered.splice(targetIndex, 0, moved);
	links.value = reordered;
	dragLinkIndex = -1;

	LandingLinkService.reorder(reordered.map((l) => l.id))
		.then((response) => {
			links.value = response.data.landing_links;
		})
		.catch(() => {
			toast.add({ severity: "error", summary: trans("toasts.error"), detail: trans("landing_link.error_reorder"), life: 3000 });
			loadLinks();
		});
}

// Featured tab
const featuredItems = ref<App.Http.Resources.Models.LandingFeaturedItemResource[]>([]);
const searchTerm = ref("");
const isSearching = ref(false);
type SearchResult = { item_type: App.Enum.LandingFeaturedItemType; id: string; title: string };
const searchResults = ref<SearchResult[]>([]);
let dragFeaturedIndex = -1;

function loadFeaturedItems(): Promise<void> {
	return LandingFeaturedItemService.list().then((response) => {
		featuredItems.value = response.data.landing_featured_items;
	});
}

function runSearch(): void {
	if (searchTerm.value.trim() === "") {
		return;
	}
	isSearching.value = true;
	SearchService.search(undefined, searchTerm.value)
		.then((response) => {
			const albums: SearchResult[] = response.data.albums.map((a) => ({ item_type: "album", id: a.id, title: a.title }));
			const photos: SearchResult[] = response.data.photos.map((p) => ({ item_type: "photo", id: p.id, title: p.title }));
			searchResults.value = [...albums, ...photos];
		})
		.catch(() => {
			toast.add({ severity: "error", summary: trans("toasts.error"), detail: trans("landing_featured_item.error_search"), life: 3000 });
		})
		.finally(() => {
			isSearching.value = false;
		});
}

function addFeaturedItem(result: SearchResult): void {
	LandingFeaturedItemService.create({ item_type: result.item_type, item_id: result.id, sort_order: featuredItems.value.length })
		.then(() => {
			toast.add({ severity: "success", summary: trans("toasts.success"), detail: trans("landing_featured_item.added"), life: 3000 });
			loadFeaturedItems();
		})
		.catch(() => {
			toast.add({ severity: "error", summary: trans("toasts.error"), detail: trans("landing_featured_item.error_add"), life: 3000 });
		});
}

function toggleFeaturedEnabled(item: App.Http.Resources.Models.LandingFeaturedItemResource): void {
	LandingFeaturedItemService.patch(item.id, { landing_featured_item_id: item.id, enabled: !item.enabled })
		.then((response) => {
			item.enabled = response.data.enabled;
		})
		.catch(() => {
			toast.add({ severity: "error", summary: trans("toasts.error"), detail: trans("landing_featured_item.error_add"), life: 3000 });
		});
}

function deleteFeatured(item: App.Http.Resources.Models.LandingFeaturedItemResource): void {
	confirm({
		title: trans("landing_featured_item.confirm_delete_header"),
		message: trans("landing_featured_item.confirm_delete_message", { title: item.title ?? item.item_id }),
		severity: "danger",
	}).then((accepted) => {
		if (!accepted) {
			return;
		}
		LandingFeaturedItemService.delete(item.id)
			.then(() => {
				toast.add({ severity: "success", summary: trans("toasts.success"), detail: trans("landing_featured_item.deleted"), life: 3000 });
				loadFeaturedItems();
			})
			.catch(() => {
				toast.add({ severity: "error", summary: trans("toasts.error"), detail: trans("landing_featured_item.error_delete"), life: 3000 });
			});
	});
}

function dragStartFeatured(index: number): void {
	dragFeaturedIndex = index;
}

function dropFeatured(targetIndex: number): void {
	if (dragFeaturedIndex === -1 || dragFeaturedIndex === targetIndex) {
		return;
	}
	const reordered = [...featuredItems.value];
	const [moved] = reordered.splice(dragFeaturedIndex, 1);
	reordered.splice(targetIndex, 0, moved);
	featuredItems.value = reordered;
	dragFeaturedIndex = -1;

	LandingFeaturedItemService.reorder(reordered.map((i) => i.id))
		.then((response) => {
			featuredItems.value = response.data.landing_featured_items;
		})
		.catch(() => {
			toast.add({ severity: "error", summary: trans("toasts.error"), detail: trans("landing_featured_item.error_reorder"), life: 3000 });
			loadFeaturedItems();
		});
}

onMounted(() => {
	Promise.all([loadLinks(), loadFeaturedItems()]).finally(loadSettings);
});
</script>
