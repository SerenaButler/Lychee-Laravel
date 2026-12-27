<template>
	<section class="settings-preview rounded-lg border border-default bg-elevated p-3 sm:p-4">
		<!-- The panel is as high as the settings beside it; what it holds stays in sight while scrolling. -->
		<div class="xl:sticky xl:top-[calc(var(--settings-top)+1rem)]">
			<div class="mb-1 flex items-center gap-3">
				<UIcon name="lucide:eye" class="size-5 text-primary" />
				<h2 class="flex-1 font-semibold text-highlighted">{{ $t("landing_config.preview_title") }}</h2>
				<UFieldGroup>
					<UButton
						v-for="[orientation, icon] in ORIENTATIONS"
						:key="orientation"
						:icon="icon"
						size="lg"
						:color="previewOrientation === orientation ? 'primary' : 'neutral'"
						:variant="previewOrientation === orientation ? 'solid' : 'outline'"
						:aria-label="$t(`landing_config.preview_orientation_${orientation}`)"
						:aria-pressed="previewOrientation === orientation"
						@click="previewOrientation = orientation"
					/>
				</UFieldGroup>
			</div>
			<p class="mb-3 text-sm text-muted">{{ $t("landing_config.preview_hint") }}</p>
			<div class="settings-plain mx-auto overflow-hidden rounded-lg border border-default bg-black" :style="frame">
				<div class="origin-top-left" style="transform: scale(0.5); width: 200%; height: 200%">
					<component :is="LAYOUTS[data.layout] ?? LandingClassic" :data="data" :preview-orientation="previewOrientation" />
				</div>
			</div>
			<p v-if="pictureError" class="mt-3 text-sm text-error">{{ $t("landing_config.background_load_error") }}</p>
			<p v-else-if="pictureHint" class="mt-3 text-sm text-muted">{{ pictureHint }}</p>
			<div class="mt-4 flex justify-center"><slot /></div>
		</div>
	</section>
</template>
<script setup lang="ts">
import { computed, ref, watch, type Component } from "vue";
import { useDebounceFn } from "@vueuse/core";
import { trans } from "laravel-vue-i18n";
import ModerationService from "@/services/moderation-service";
import type { LandingPreviewOrientation } from "@/v8/composables/landing/useLandingBackgroundOrientation";
import { landingPreviewData } from "@/v8/utils/landingPreview";
import LandingClassic from "@/v8/views/landing/LandingClassic.vue";
import LandingPortfolio from "@/v8/views/landing/LandingPortfolio.vue";
import LandingMeridian from "@/v8/views/landing/LandingMeridian.vue";
import LandingStudio from "@/v8/views/landing/LandingStudio.vue";

/** The real landing page at half size, fed with the unsaved settings. The slot is for a link below it. */
const props = defineProps<{
	/** What visitors get right now. */
	stored: App.Http.Resources.GalleryConfigs.LandingPageResource;
	valueOf: (key: string) => string | undefined;
	links: App.Http.Resources.Models.LandingLinkResource[];
}>();

const LAYOUTS: Readonly<Record<App.Enum.LandingLayoutType, Component>> = {
	classic: LandingClassic,
	portfolio: LandingPortfolio,
	meridian: LandingMeridian,
	studio: LandingStudio,
};
const ORIENTATIONS: readonly [LandingPreviewOrientation, string][] = [
	["landscape", "lucide:monitor"],
	["portrait", "lucide:smartphone"],
];

const previewOrientation = ref<LandingPreviewOrientation>("landscape");
const frame = computed(() => (previewOrientation.value === "portrait" ? { aspectRatio: "9 / 16", maxWidth: "20rem" } : { aspectRatio: "16 / 10" }));

const source = computed(() => ({
	mode: props.valueOf(`landing_background_${previewOrientation.value}_mode`),
	value: props.valueOf(`landing_background_${previewOrientation.value}`)?.trim() ?? "",
}));

// A photo id has to be looked up first; every other source is known or only picked by the server.
const photoUrls = ref<Record<string, string | null>>({});
const lookUp = useDebounceFn((id: string) => {
	ModerationService.getPhoto(id)
		.then(({ data: { size_variants: sizes } }) => {
			photoUrls.value[id] = sizes.medium?.url ?? sizes.small?.url ?? sizes.thumb2x?.url ?? sizes.thumb?.url ?? sizes.original?.url ?? null;
		})
		.catch(() => {
			photoUrls.value[id] = null;
		});
}, 400);
watch(
	source,
	({ mode, value }) => {
		if (mode === "photo_id" && value !== "" && !(value in photoUrls.value)) {
			lookUp(value);
		}
	},
	{ immediate: true },
);

const pictureError = computed(() => source.value.mode === "photo_id" && photoUrls.value[source.value.value] === null);
const pictureHint = computed(() =>
	["random", "latest_album_cover", "random_from_album"].includes(source.value.mode ?? "")
		? trans(`landing_config.background_mode_hint.${source.value.mode}`)
		: undefined,
);

const data = computed(() => landingPreviewData(props.stored, props.valueOf, photoUrls.value, props.links));
</script>
