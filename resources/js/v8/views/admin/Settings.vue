<template>
	<LoadingProgress :loading="!isReady || configs === undefined" />
	<UHeader :toggle="false">
		<template #left>
			<OpenLeftMenu />
		</template>
		{{ $t("settings.title") }}
		<template #right>
			<USwitch v-model="is_expert_mode" :aria-label="$t('settings.all.expert_settings')" :ui="{ label: 'flex items-center gap-2 text-muted' }">
				<template #label
					><span class="hidden sm:inline">{{ $t("settings.all.expert_settings") }}</span><UIcon name="lucide:graduation-cap" class="size-5"
				/></template>
			</USwitch>
			<UTooltip v-if="tab === 'all' || is_old_style" :text="$t('settings.all.old_setting_style')">
				<UButton
					class="ms-4"
					size="lg"
					icon="lucide:file-pen-line"
					:color="is_old_style ? 'primary' : 'neutral'"
					:variant="is_old_style ? 'solid' : 'outline'"
					:aria-label="$t('settings.all.old_setting_style')"
					:aria-pressed="is_old_style"
					@click="is_old_style = !is_old_style"
				/>
			</UTooltip>
			<SettingsLookSwitch class="ms-4" v-model="look" @edit="open('look')" />
		</template>
	</UHeader>
	<div
		v-bind="lookAttributes"
		class="settings-page pl-[calc(100vw-100%)] flex justify-center bg-muted pb-10 min-h-[calc(100dvh-var(--ui-header-height))]"
	>
		<div class="max-w-[88rem] w-full p-4">
			<UnsavedBar v-if="modified.length > 0" class="mb-4" :count="modified.length" @save="save" @discard="discard" />
			<template v-if="isReady && configs !== undefined">
				<div v-if="tab !== 'all'" class="flex gap-4 flex-wrap lg:flex-nowrap">
					<SettingsNav :current="currentName">
						<a
							v-if="galleryConfigs.length > 0"
							class="mb-2 flex items-center gap-3 rounded-md px-3 py-2 font-semibold hover:bg-elevated cursor-pointer"
							:class="navItemClass('quick-setup')"
							@click="open('quick-setup')"
						>
							<UIcon name="lucide:wand-sparkles" class="size-4.5 shrink-0" :class="{ 'text-primary': tab !== 'quick-setup' }" />
							{{ $t("settings_layout.setup.title") }}
						</a>
						<hr v-if="galleryConfigs.length > 0" class="mb-2 border-default" />
						<a
							class="flex items-center gap-3 rounded-md px-3 py-2 hover:bg-elevated cursor-pointer"
							:class="navItemClass('')"
							@click="router.push({ name: 'settings', params: { tab: '' } })"
						>
							<UIcon :name="DEFAULT_CATEGORY_ICON" class="size-4.5 shrink-0" />
							{{ $t("settings.groups.general") }}
						</a>
						<template v-for="(group, gIdx) in menuGroups" :key="`group-${gIdx}`">
							<button
								v-if="gIdx > 0"
								type="button"
								class="mt-2 flex items-center gap-3 border-t border-default px-3 pt-3 pb-2 font-semibold text-highlighted cursor-pointer"
								:aria-expanded="isGroupOpen(group)"
								@click="openGroups[group.header] = !isGroupOpen(group)"
							>
								<UIcon
									:name="group.header === 'settings.groups.modules' ? 'lucide:puzzle' : 'lucide:users'"
									class="size-4.5 shrink-0 text-primary"
								/>
								<span class="flex-1 text-start">{{ $t(group.header) }}</span>
								<UIcon
									name="lucide:chevron-down"
									class="size-4 text-muted transition-transform"
									:class="{ 'ltr:-rotate-90 rtl:rotate-90': !isGroupOpen(group) }"
								/>
							</button>
							<template v-if="gIdx === 0 || isGroupOpen(group)">
								<a
									v-for="item in group.items"
									:key="item.cat"
									class="flex items-center gap-3 rounded-md py-2 hover:bg-elevated cursor-pointer"
									:class="[navItemClass(item.cat), gIdx === 0 ? 'px-3' : 'ps-10.5 pe-3']"
									@click="router.push({ name: 'settings', params: { tab: item.cat } })"
								>
									<UIcon v-if="gIdx === 0" :name="CATEGORY_ICONS[item.cat] ?? DEFAULT_CATEGORY_ICON" class="size-4.5 shrink-0" />
									{{ item.label }}
								</a>
								<a
									v-if="group.header === ADVANCED_GROUP"
									class="flex items-center gap-3 rounded-md py-2 ps-10.5 pe-3 hover:bg-elevated cursor-pointer"
									:class="navItemClass('look')"
									@click="open('look')"
								>
									{{ $t("settings_layout.looks.editor_title") }}
									<UBadge size="sm" color="neutral" variant="subtle">{{ $t("settings_layout.looks.editor_test") }}</UBadge>
								</a>
							</template>
						</template>
						<hr class="my-2 border-default" />
						<a
							class="flex items-center gap-3 rounded-md px-3 py-2 hover:bg-elevated cursor-pointer"
							:class="navItemClass('CssJs')"
							@click="router.push({ name: 'settings', params: { tab: 'CssJs' } })"
						>
							<UIcon name="lucide:code" class="size-4.5 shrink-0" />
							{{ $t("settings.cssjs.header") }}
						</a>
						<a
							class="flex items-center gap-3 rounded-md px-3 py-2 hover:bg-elevated cursor-pointer"
							@click="router.push({ name: 'settings', params: { tab: 'all' } })"
						>
							<UIcon name="lucide:triangle-alert" class="size-4.5 shrink-0 text-warning-600" />
							{{ $t("settings.tabs.all_settings") }}
						</a>
					</SettingsNav>
					<div class="w-full min-w-0" :class="{ 'max-w-4xl': tab !== 'Gallery' && tab !== 'quick-setup' }">
						<TabFrame
							v-if="tab === 'quick-setup' && galleryConfigs.length > 0"
							active="page"
							:tabs="pageTab('lucide:wand-sparkles', 'settings_layout.setup.title')"
						>
							<QuickSetup
								:configs="galleryConfigs"
								:value-of="valueOf"
								@close="open('Gallery')"
								@apply="
									(changes) => {
										apply(changes);
										open('Gallery');
									}
								"
							/>
						</TabFrame>
						<StructuredSettings
							v-if="tab === ''"
							:layout="GENERAL_LAYOUT"
							:configs="generalConfigs"
							:all-configs="allConfigs"
							:modified="modified"
							@filled="update"
							@reset="reset"
						>
							<template #system><General :configs="configs" :hash="hash" @refresh="load" /></template>
						</StructuredSettings>
						<TabFrame v-if="tab === 'look'" active="page" :tabs="pageTab('lucide:swatch-book', 'settings_layout.looks.editor_title')">
							<SettingsLookEditor v-model:look="look" v-model:colors="lookColors" />
						</TabFrame>
						<TabFrame v-if="tab === 'CssJs'" active="page" :tabs="pageTab('lucide:code', 'settings.cssjs.header')"
							><CssJs :configs="allConfigs" @refresh="load"
						/></TabFrame>
						<template v-for="config in configs" :key="config.cat">
							<StructuredSettings
								v-if="tab === config.cat && !is_old_style"
								:layout="SETTINGS_LAYOUTS[config.cat] ?? plainLayout(config.cat, config.configs)"
								:title="tCatName({ key: config.cat, name: config.name })"
								:configs="config.configs"
								:all-configs="allConfigs"
								:modified="modified"
								:preview="config.cat === 'Gallery'"
								@filled="update"
								@reset="reset"
							>
								<template v-if="descriptionOf(config) !== ''" #intro>
									<div class="flex flex-wrap items-center gap-x-6 gap-y-3">
										<p class="configDescription flex-1 basis-80 text-toned" v-html="descriptionOf(config)" />
										<UButton v-if="config.cat === 'Mod Welcome'" size="lg" icon="lucide:eye" :to="{ name: 'landing-config' }">{{
											$t("settings_layout.live_editor")
										}}</UButton>
									</div>
								</template>
							</StructuredSettings>
							<TabFrame
								v-else-if="tab === config.cat"
								active="page"
								:tabs="[
									{
										id: 'page',
										icon: CATEGORY_ICONS[config.cat] ?? DEFAULT_CATEGORY_ICON,
										label: tCatName({ key: config.cat, name: config.name }),
									},
								]"
							>
								<ConfigGroup
									:configs="config.configs"
									:all-configs="allConfigs"
									:modified="modified"
									@filled="update"
									@reset="reset"
								/>
							</TabFrame>
						</template>
					</div>
				</div>
				<AllSettings v-else :configs="configs" :modified="modified" @filled="update" @reset="reset" />
			</template>
		</div>
	</div>
</template>
<script setup lang="ts">
import OpenLeftMenu from "@/v8/components/headers/OpenLeftMenu.vue";
import LoadingProgress from "@/v8/components/loading/LoadingProgress.vue";
import { useAppToast } from "@/v8/composables/useAppToast";
import { ref } from "vue";
import { computed } from "vue";
import SettingsService from "@/services/settings-service";
import { loadLanguageAsync, trans } from "laravel-vue-i18n";
import { onMounted, onUnmounted } from "vue";
import { useDarkMode } from "@/v8/composables/useDarkMode";
import { useSplitter } from "@/composables/album/splitter";
import ConfigGroup from "@/v8/components/settings/ConfigGroup.vue";
import UnsavedBar from "@/v8/components/settings/UnsavedBar.vue";
import SettingsNav from "@/v8/components/settings/SettingsNav.vue";
import General from "@/v8/components/settings/General.vue";
import AllSettings from "@/v8/components/settings/AllSettings.vue";
import CssJs from "@/v8/components/settings/CssJs.vue";
import { useRoute, useRouter } from "vue-router";
import { watch } from "vue";
import SettingsLookSwitch from "@/v8/components/settings/SettingsLookSwitch.vue";
import SettingsLookEditor from "@/v8/components/settings/SettingsLookEditor.vue";
import QuickSetup from "@/v8/components/settings/structured/QuickSetup.vue";
import { usePendingSettings } from "@/v8/composables/settings/usePendingSettings";
import { useSettingsLook } from "@/v8/composables/settings/useSettingsLook";
import TabFrame from "@/v8/components/settings/structured/TabFrame.vue";
import StructuredSettings from "@/v8/components/settings/structured/StructuredSettings.vue";
import { CATEGORY_ICONS, DEFAULT_CATEGORY_ICON, GENERAL_LAYOUT, SETTINGS_LAYOUTS, plainLayout } from "@/v8/utils/settingsLayout";
import { useLycheeStateStore } from "@/stores/LycheeState";
import { storeToRefs } from "pinia";
import { useTranslation } from "@/composables/useTranslation";

const props = defineProps<{
	tab: string | undefined;
}>();

const toast = useAppToast();
const tab = ref(props.tab ?? ""); // Default to empty string if props.tab is undefined
const router = useRouter();
const route = useRoute();
const isReady = ref(false);
const configs = ref<App.Http.Resources.Models.ConfigCategoryResource[] | undefined>(undefined);
const hash = ref("");

const { look, lookColors, lookAttributes } = useSettingsLook();

const { spliter } = useSplitter();
const { tCatName, tCatDesc } = useTranslation();

const { is_old_style, is_expert_mode } = storeToRefs(useLycheeStateStore());

const allConfigs = computed(() => configs.value?.flatMap((c) => c.configs) ?? []);
const { modified, valueOf, update, reset } = usePendingSettings(allConfigs);

/** The one tab of a page that is not a settings category. */
function pageTab(icon: string, label: string): { id: string; icon: string; label: string }[] {
	return [{ id: "page", icon, label: trans(label) }];
}

function descriptionOf(config: App.Http.Resources.Models.ConfigCategoryResource): string {
	return tCatDesc({ key: config.cat, description: config.description });
}

const galleryConfigs = computed(() => configs.value?.find((c) => c.cat === "Gallery")?.configs ?? []);

const GENERAL_KEYS = GENERAL_LAYOUT.flatMap((t) => t.sections.flatMap((s) => s.keys));
const generalConfigs = computed(() => allConfigs.value.filter((c) => GENERAL_KEYS.includes(c.key)));

const ADVANCED_GROUP = "settings.groups.advanced";

function open(target: string): void {
	router.push({ name: "settings", params: { tab: target } });
}

function navItemClass(cat: string): string {
	return tab.value === cat ? "settings-nav-active font-semibold" : "";
}

/** Groups below the first start folded, except the one holding the current category. */
const openGroups = ref<Record<string, boolean>>({});
function isGroupOpen(group: { header: string; items: { cat: string }[] }): boolean {
	return (
		openGroups.value[group.header] ??
		(group.items.some((item) => item.cat === tab.value) || (tab.value === "look" && group.header === ADVANCED_GROUP))
	);
}

const currentName = computed(() => {
	const names: Record<string, string> = {
		"": trans("settings.groups.general"),
		"quick-setup": trans("settings_layout.setup.title"),
		look: trans("settings_layout.looks.editor_title"),
		CssJs: trans("settings.cssjs.header"),
	};
	return names[tab.value] ?? menuGroups.value.flatMap((g) => g.items).find((item) => item.cat === tab.value)?.label ?? tab.value;
});

const menuGroups = computed(() => {
	if (configs.value === undefined) {
		return [];
	}

	const categories = spliter(
		configs.value,
		(c) => {
			if (c.priority < 10) {
				return "system";
			}
			if (c.priority < 100) {
				return "modules";
			}
			return "advanced";
		},
		(c) => {
			if (c.priority < 10) {
				return "settings.groups.system";
			}
			if (c.priority < 100) {
				return "settings.groups.modules";
			}
			return "settings.groups.advanced";
		},
	);

	return categories.map((c) => ({
		header: c.header,
		items: c.data.map((item) => ({
			cat: item.cat,
			label: tCatName({ key: item.cat, name: item.name }),
		})),
	}));
});

/** The admin's defaults for expert mode and the old style. */
function loadDefaults() {
	SettingsService.init()
		.then((response) => {
			is_old_style.value = response.data.default_old_settings;
			is_expert_mode.value = response.data.default_expert_settings;
		})
		.catch((e) => {
			toast.add({ severity: "error", summary: trans("toasts.error"), detail: e.response?.data?.message, life: 3000 });
		})
		.finally(() => {
			isReady.value = true;
		});
}

function load() {
	SettingsService.getAll()
		.then((response) => {
			configs.value = response.data as App.Http.Resources.Models.ConfigCategoryResource[];
			hash.value = Math.random().toString(16).substring(2, 12);
		})
		.catch((e) => {
			toast.add({ severity: "error", summary: trans("settings.toasts.error"), detail: e.response?.data?.message, life: 3000 });
			configs.value = [];
		});
}

function save() {
	SettingsService.setConfigs({ configs: modified.value })
		.then(() => {
			setDarkMode();
			setLanguage();
			modified.value = [];
			toast.add({ severity: "success", summary: trans("settings.toasts.change_saved"), detail: trans("settings.toasts.details"), life: 3000 });
			load();
		})
		.catch((e) => {
			toast.add({ severity: "error", summary: trans("settings.toasts.error"), detail: e.response.data.message, life: 3000 });
		});
}

/** Drops every unsaved edit; the reload makes the fields show the stored values again. */
function discard() {
	modified.value = [];
	load();
}

/** Saves the changes confirmed in the quick setup, leaving other unsaved edits pending. */
function apply(changes: App.Http.Resources.Editable.EditableConfigResource[]) {
	SettingsService.setConfigs({ configs: changes })
		.then(() => {
			modified.value = modified.value.filter((m) => !changes.some((c) => c.key === m.key));
			toast.add({ severity: "success", summary: trans("settings.toasts.change_saved"), detail: trans("settings.toasts.details"), life: 3000 });
			load();
		})
		.catch((e) => {
			toast.add({ severity: "error", summary: trans("settings.toasts.error"), detail: e.response?.data?.message, life: 3000 });
		});
}

/** Applies a saved language at once, including the writing direction. */
function setLanguage() {
	const lang = modified.value.find((c) => c.key === "lang")?.value;
	if (!lang) {
		return;
	}
	loadLanguageAsync(lang)
		.then(() => {
			document.documentElement.lang = lang;
			document.documentElement.dir = ["ar", "fa"].includes(lang) ? "rtl" : "ltr";
		})
		.catch((err) => {
			console.log(`Could not load language file for ${lang}`, err);
		});
}

/** The dark mode switch shows its effect at once; unless saved, the page goes back to how it was. */
const { isDark, show: showDark, clearOverride } = useDarkMode();
let darkBefore: boolean | undefined;
function restoreDark() {
	if (darkBefore !== undefined) {
		showDark(darkBefore);
		darkBefore = undefined;
	}
}
watch(
	() => modified.value.find((c) => c.key === "dark_mode_enabled")?.value,
	(value) => {
		if (value === undefined) {
			restoreDark();
			return;
		}
		darkBefore ??= isDark.value;
		showDark(value === "1");
	},
);
onUnmounted(restoreDark);

/** Keeps the saved mode, also against an older choice made for this browser only. */
function setDarkMode() {
	if (darkBefore !== undefined) {
		darkBefore = undefined;
		clearOverride();
	}
}

onMounted(() => {
	loadDefaults();
	load();
});

watch(
	() => route.params.tab,
	(newTab, _oldTab) => {
		tab.value = (newTab as string | undefined) ?? "";
		// Switching category swaps the whole panel below the sidebar without a real page
		// navigation, so the browser has no reason to reset scroll on its own - without this the
		// new category opens wherever the previous one had been scrolled to.
		window.scrollTo({ top: 0, behavior: "smooth" });
	},
);
</script>
