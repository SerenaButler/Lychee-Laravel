<template>
	<aside class="flex flex-col gap-3" :aria-label="$t('settings_layout.setup.preview')">
		<h2 class="flex items-center gap-2 font-semibold text-highlighted">
			<UIcon name="lucide:eye" class="size-5 text-primary" />{{ $t("settings_layout.setup.preview") }}
		</h2>

		<section :class="frameClass('albums')">
			<h3 class="mb-2 text-sm text-muted">{{ $t("settings_layout.tabs.albums") }}</h3>
			<div ref="paneRef" class="relative overflow-hidden" :style="{ height: `${albumsHeight * scale}px` }" aria-hidden="true">
				<div class="absolute top-0 ltr:left-0 rtl:right-0 ltr:origin-top-left rtl:origin-top-right" :style="canvasStyle">
					<div v-for="(b, i) in geometry.albums.boxes" :key="i" class="absolute" :class="tileClass(i)" :style="boxStyle(b)">
						<span
							v-if="showsTitle(albumTitles, i)"
							class="absolute inset-x-0 bottom-0 truncate bg-black/50 px-2 py-1 text-xl font-semibold text-white"
							>{{ names[i] ?? "" }}</span
						>
					</div>
				</div>
			</div>
		</section>

		<section :class="frameClass('album')">
			<h3 class="mb-2 text-sm text-muted">{{ $t("settings_layout.tabs.album") }}</h3>
			<div class="relative overflow-hidden" :style="{ height: `${PHOTOS_HEIGHT * scale}px` }" aria-hidden="true">
				<div class="absolute top-0 ltr:left-0 rtl:right-0 ltr:origin-top-left rtl:origin-top-right" :style="canvasStyle">
					<div v-for="(b, i) in geometry.photos.boxes" :key="i" class="absolute" :class="tileClass(i)" :style="boxStyle(b)">
						<span v-if="showsTitle(photoTitles, i)" class="absolute inset-x-0 bottom-0 bg-black/50 p-3"
							><span class="block h-3 w-2/3 rounded-sm bg-white"
						/></span>
					</div>
				</div>
			</div>
			<p class="mt-2 text-center text-sm">
				<span v-if="pagination === 'load_more_button'" class="inline-block rounded-md bg-primary px-3 py-0.5 text-inverted">{{
					$t("gallery.pagination.load_more")
				}}</span>
				<span v-else-if="pagination === 'page_navigation'" class="tracking-[0.75em] text-highlighted">1234</span>
				<span v-else class="text-muted">{{ $t("gallery.pagination.loading") }}</span>
			</p>
		</section>

		<section :class="frameClass('viewer')">
			<h3 class="mb-2 text-sm text-muted">{{ $t("settings_layout.setup.opened_photo") }}</h3>
			<PictureBoxes :boxes="overlay" class="h-28" />
		</section>

		<p :class="frameClass('access')" class="text-sm">{{ $t("settings_layout.setup.new_albums", { value: access }) }}</p>
	</aside>
</template>
<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { useElementSize } from "@vueuse/core";
import { trans } from "laravel-vue-i18n";
import PictureBoxes, { TONES } from "@/v8/components/settings/structured/PictureBoxes.vue";
import { initLayouts } from "@/v8/layouts/wasmLayouts";
import { computePreviewGeometry, previewScale } from "@/v8/utils/galleryPreviewGeometry";
import { generatePlaceholders } from "@/v8/utils/galleryPreviewPlaceholders";
import { DEFAULT_GALLERY_SIZES, parseGallerySizes } from "@/v8/utils/gallerySizes";
import { OVERLAY_PICTURES, PHOTO_TONES } from "@/v8/utils/settingsPictures";

/**
 * The gallery as the given values would show it, at tablet width. Tile sizes
 * come from the gallery's own functions, as on the gallery sizes page
 * (Feature 110); the photos are drawn.
 */
const props = defineProps<{
	configs: App.Http.Resources.Models.ConfigResource[];
	valueOf: (key: string) => string | undefined;
	/** Tab the user is working on; its part of the preview gets a coloured frame. */
	active?: string;
}>();

const VIEWPORT = 820;
const PHOTOS_HEIGHT = 560;
const ALBUM_ROWS = 2;
const PLACEHOLDERS = generatePlaceholders(7, 12, 16);

const paneRef = ref<HTMLElement>();
const { width: paneWidth } = useElementSize(paneRef);
const scale = computed(() => previewScale(contentWidth.value, paneWidth.value));

// The layout primitives are WASM and have to be loaded first; photos wait for them.
const layoutsReady = ref(false);
onMounted(() => {
	initLayouts().then(() => {
		layoutsReady.value = true;
	});
});

const sizes = computed(() => {
	const configs = props.configs.map((c) => ({ ...c, value: props.valueOf(c.key) ?? c.value }));
	return parseGallerySizes([{ cat: "", name: "", description: "", configs, priority: 0 }], DEFAULT_GALLERY_SIZES).values;
});

const geometry = computed(() =>
	computePreviewGeometry({
		viewportWidth: VIEWPORT,
		scrollbarWidth: 0,
		sizes: sizes.value,
		layout: (props.valueOf("layout") ?? "justified") as App.Enum.PhotoLayoutType,
		albumCount: PLACEHOLDERS.albums.length,
		photoRatios: layoutsReady.value ? PLACEHOLDERS.photos.map((p) => p.ratio) : [],
	}),
);

/** Both grids at tablet width, without the padding around them. */
const contentWidth = computed(() => VIEWPORT - 2 * geometry.value.offsets.albums);

const albumsHeight = computed(() => {
	const { tileHeight, gap, height } = geometry.value.albums;
	return Math.min(height, ALBUM_ROWS * tileHeight + (ALBUM_ROWS - 1) * gap);
});
const canvasStyle = computed(() => ({ width: `${contentWidth.value}px`, transform: `scale(${scale.value})` }));

const albumTitles = computed(() => props.valueOf("display_thumb_album_overlay"));
const photoTitles = computed(() => props.valueOf("display_thumb_photo_overlay"));
const pagination = computed(() => props.valueOf("photos_pagination_ui_mode"));
const overlay = computed(() => OVERLAY_PICTURES[(props.valueOf("image_overlay_type") ?? "none") as App.Enum.ImageOverlayType] ?? []);
const access = computed(() => trans(`settings_layout.setup.access.${props.valueOf("default_album_protection") ?? "private"}`));

/** Album names in the order the sorting gives: years for dates, letters for titles. */
const names = computed(() => {
	const count = PLACEHOLDERS.albums.length;
	const list =
		props.valueOf("sorting_albums_col") === "title"
			? Array.from({ length: count }, (_, i) => String.fromCharCode(65 + i))
			: Array.from({ length: count }, (_, i) => String(new Date().getFullYear() - count + 1 + i));
	return props.valueOf("sorting_albums_order") === "DESC" ? list.reverse() : list;
});

function showsTitle(mode: string | undefined, index: number): boolean {
	return mode === "always" || (mode === "hover" && index === 1);
}

function tileClass(index: number): string[] {
	return [
		TONES[PHOTO_TONES[index % PHOTO_TONES.length]],
		props.valueOf("rounded_corners_enabled") === "1" ? "rounded-xl overflow-hidden" : "",
		props.valueOf("album_border_enabled") === "1" ? "border-4 border-accented" : "",
	];
}

function boxStyle(box: { top: number; left: number; width: number; height: number } | undefined) {
	return box === undefined
		? { display: "none" }
		: { top: `${box.top}px`, insetInlineStart: `${box.left}px`, width: `${box.width}px`, height: `${box.height}px` };
}

function frameClass(part: string): string {
	return "rounded-lg border-2 p-3 bg-default " + (props.active === part ? "border-primary" : "border-default");
}
</script>
