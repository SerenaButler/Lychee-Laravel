<template>
	<div class="flex flex-wrap gap-4 lg:flex-nowrap">
		<SettingsNav :current="categories[activeIndex]?.name ?? ''">
			<RouterLink
				:to="{ name: 'settings', params: { tab: '' } }"
				class="mb-2 flex items-center gap-3 rounded-md px-3 py-2 font-semibold hover:bg-elevated"
			>
				<UIcon name="lucide:arrow-left" class="size-4.5 shrink-0 text-primary rtl:rotate-180" />{{ $t("settings.all.back_to_settings") }}
			</RouterLink>
			<hr class="mb-2 border-default" />
			<a
				v-for="(category, i) in categories"
				:key="category.config.cat"
				:href="`#${category.id}`"
				class="flex items-center gap-3 rounded-md px-3 py-1.5 hover:bg-elevated"
				:class="{ 'settings-nav-active font-semibold': i === activeIndex }"
				:aria-current="i === activeIndex ? 'location' : undefined"
				@click.prevent="goto(i)"
			>
				<UIcon :name="category.icon" class="size-4.5 shrink-0" />{{ category.name }}
			</a>
		</SettingsNav>
		<div class="flex w-full min-w-0 max-w-4xl flex-col gap-8">
			<section
				v-for="category in categories"
				:id="category.id"
				:key="category.config.cat"
				class="scroll-mt-[calc(var(--settings-top)+4rem)] lg:scroll-mt-(--settings-top)"
			>
				<h2 class="mb-3 flex items-center gap-3 px-1 text-xl font-semibold text-highlighted">
					<UIcon :name="category.icon" class="size-6 shrink-0 text-primary" />{{ category.name }}
				</h2>
				<div v-if="is_old_style" class="rounded-lg border border-accented bg-default p-5">
					<ConfigGroup
						:configs="category.config.configs"
						:all-configs="allConfigs"
						:modified="props.modified"
						@filled="(key, value) => emits('filled', key, value)"
						@reset="(key) => emits('reset', key)"
					/>
				</div>
				<StructuredSettings
					v-else
					flat
					:layout="category.layout"
					:configs="category.config.configs"
					:all-configs="allConfigs"
					:modified="props.modified"
					@filled="(key, value) => emits('filled', key, value)"
					@reset="(key) => emits('reset', key)"
				/>
			</section>
		</div>
	</div>
</template>
<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from "vue";
import { useEventListener } from "@vueuse/core";
import { storeToRefs } from "pinia";
import ConfigGroup from "@/v8/components/settings/ConfigGroup.vue";
import SettingsNav from "@/v8/components/settings/SettingsNav.vue";
import StructuredSettings from "@/v8/components/settings/structured/StructuredSettings.vue";
import { useTranslation } from "@/composables/useTranslation";
import { useLycheeStateStore } from "@/stores/LycheeState";
import { CATEGORY_ICONS, SETTINGS_LAYOUTS, plainLayout } from "@/v8/utils/settingsLayout";

/** Every category on one long page, with a list to jump between them. */
const props = defineProps<{
	configs: App.Http.Resources.Models.ConfigCategoryResource[];
	modified: App.Http.Resources.Editable.EditableConfigResource[];
}>();

const emits = defineEmits<{
	filled: [key: string, value: string];
	reset: [key: string];
}>();

const { tCatName } = useTranslation();
const { is_old_style } = storeToRefs(useLycheeStateStore());

const allConfigs = computed(() => props.configs.flatMap((c) => c.configs));
const categories = computed(() =>
	props.configs.map((config, i) => {
		const layout = SETTINGS_LAYOUTS[config.cat] ?? plainLayout(config.cat, config.configs);
		return {
			config,
			layout,
			id: `settings-category-${i}`,
			icon: CATEGORY_ICONS[config.cat] ?? layout[0].icon,
			name: tCatName({ key: config.cat, name: config.name }),
		};
	}),
);

const activeIndex = ref(0);

function goto(index: number): void {
	document.getElementById(categories.value[index].id)?.scrollIntoView({ behavior: "smooth" });
}

// The list may be longer than the window: keep the current entry in sight, without moving the page.
watch(activeIndex, () =>
	nextTick(() => {
		const nav = document.getElementById("settings-navigation");
		const entry = nav?.querySelector<HTMLElement>("[aria-current]");
		if (nav && entry) {
			nav.scrollTop += entry.getBoundingClientRect().top - nav.getBoundingClientRect().top - nav.clientHeight / 2;
		}
	}),
);

// The current category is the last one that has reached the place a jump scrolls it to.
function findCurrent(): void {
	const index = categories.value.findLastIndex(({ id }) => {
		const section = document.getElementById(id);
		return section !== null && section.getBoundingClientRect().top <= parseFloat(getComputedStyle(section).scrollMarginTop) + 24;
	});
	activeIndex.value = Math.max(index, 0);
}
useEventListener(window, "scroll", findCurrent, { passive: true });
onMounted(findCurrent);
</script>
