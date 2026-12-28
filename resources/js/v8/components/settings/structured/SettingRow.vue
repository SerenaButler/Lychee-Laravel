<template>
	<div
		class="flex items-center gap-x-6 gap-y-2 px-4 py-2.5 min-h-14 sm:px-5"
		:class="[{ 'bg-(--settings-expert)': props.config.is_expert }, props.config.type === '0|1' ? 'flex-nowrap' : 'flex-wrap']"
	>
		<div class="flex flex-1 basis-56 min-w-0 flex-col">
			<span class="flex items-center gap-1.5">
				<span
					v-if="icon"
					class="me-2 flex size-9 shrink-0 items-center justify-center rounded-lg"
					:class="props.value !== '' ? 'bg-primary text-inverted' : 'bg-elevated text-muted'"
				>
					<UIcon :name="icon" class="size-5" />
				</span>
				<label :for="controlId" class="font-medium text-highlighted">{{ label }}</label>
				<SETag v-if="props.config.require_se" />
				<UPopover v-if="details && !isExplained" :content="{ align: 'start' }">
					<UButton icon="lucide:info" color="neutral" variant="ghost" size="xs" :aria-label="$t('settings_layout.more_info')" />
					<template #content>
						<div class="max-w-sm p-4 text-sm">
							<p class="mb-1 font-semibold text-highlighted" v-html="tDoc(props.config)" />
							<p class="text-muted" v-html="details" />
						</div>
					</template>
				</UPopover>
				<ResetField v-if="props.pending" @click="emits('reset')" />
			</span>
			<span v-if="isExplained" class="max-w-prose text-[0.8125rem]/5 text-muted" v-html="details" />
			<span v-if="props.hint" class="max-w-prose text-[0.8125rem]/5 text-muted">{{ props.hint }}</span>
		</div>

		<PictureChoice
			v-if="pictures"
			class="w-full pb-1"
			:model-value="props.value"
			:choices="pictures"
			:name="props.config.key"
			:label="label"
			@update:model-value="(v) => v !== undefined && emits('update', v)"
		/>
		<PasswordInput
			v-else-if="props.config.type === 'password'"
			:id="controlId"
			:value="props.value"
			:is-stored="props.config.is_set"
			:pending="props.pending"
			@update="(v) => emits('update', v)"
			@reset="emits('reset')"
			@clear="emits('clear')"
		/>
		<USwitch
			v-else-if="props.config.type === '0|1'"
			:id="controlId"
			:model-value="props.value === '1'"
			@update:model-value="(v) => emits('update', v ? '1' : '0')"
		/>
		<span v-else-if="props.config.type === 'color'" class="flex items-center gap-2">
			<UButton v-if="props.value !== ''" color="neutral" variant="ghost" size="sm" @click="emits('update', '')">{{
				$t("settings_layout.standard_color")
			}}</UButton>
			<ColorInput
				:id="controlId"
				:label="label"
				:model-value="props.value"
				:fallback="STANDARD_COLORS[props.config.key]"
				@update:model-value="(v) => emits('update', v)"
			/>
		</span>
		<RadioChoice
			v-else-if="options && options.length > 0 && options.length <= MAX_RADIOS"
			class="w-full pb-1"
			:model-value="props.value"
			:options="options"
			:name="props.config.key"
			:label="label"
			@update:model-value="(v) => v !== undefined && emits('update', v)"
		/>
		<USelectMenu
			v-else-if="options"
			:id="controlId"
			:model-value="props.value"
			:items="options"
			value-key="value"
			:search-input="options.length > 10"
			class="w-full sm:w-60"
			@update:model-value="(v: string) => emits('update', v)"
		/>
		<span v-else-if="isPercent" class="flex w-full items-center gap-4 sm:w-80">
			<USlider :model-value="Number(props.value)" :max="100" :aria-label="label" @update:model-value="(v) => emits('update', String(v))" />
			<UInputNumber
				:id="controlId"
				:model-value="Number(props.value)"
				:min="0"
				:max="100"
				class="w-32 shrink-0"
				@update:model-value="(v) => typeof v === 'number' && Number.isFinite(v) && emits('update', String(v))"
			/>
		</span>
		<UInputNumber
			v-else-if="range"
			:id="controlId"
			:model-value="Number(props.value)"
			:min="range.min"
			:max="range.max"
			:format-options="{ useGrouping: false }"
			class="w-full sm:w-60"
			@update:model-value="(v) => typeof v === 'number' && Number.isFinite(v) && emits('update', String(v))"
		/>
		<UTextarea
			v-else-if="props.config.key === 'landing_about_text'"
			:id="controlId"
			:model-value="props.value"
			:rows="5"
			autoresize
			class="w-full"
			@update:model-value="(v) => emits('update', String(v))"
		/>
		<UInput
			v-else
			:id="controlId"
			:model-value="props.value"
			class="w-full"
			:class="props.config.type === 'string' ? 'sm:w-auto sm:basis-64 sm:grow-3' : 'sm:w-60'"
			@update:model-value="(v) => emits('update', String(v))"
		/>
	</div>
</template>
<script setup lang="ts">
import { computed, ref } from "vue";
import SettingsService from "@/services/settings-service";
import ColorInput from "@/v8/components/settings/structured/ColorInput.vue";
import { trans } from "laravel-vue-i18n";
import ResetField from "@/v8/components/forms/settings/ResetField.vue";
import SETag from "@/v8/components/icons/SETag.vue";
import PasswordInput from "@/v8/components/settings/structured/PasswordInput.vue";
import RadioChoice from "@/v8/components/settings/structured/RadioChoice.vue";
import PictureChoice, { type Choice } from "@/v8/components/settings/structured/PictureChoice.vue";
import { storeToRefs } from "pinia";
import { useLycheeStateStore } from "@/stores/LycheeState";
import { useTranslation } from "@/composables/useTranslation";
import { ASPECT_RATIOS } from "@/v8/utils/gallerySizes";
import { ALWAYS_EXPLAINED, SE_CHOICES, SETTING_ICONS, STANDARD_COLORS, numberRange, settingOptions } from "@/v8/utils/settingsLayout";
import {
	BADGE_PICTURES,
	HEADER_PICTURES,
	LANDING_PICTURES,
	LAYOUT_PICTURES,
	LOGIN_PICTURES,
	OVERLAY_PICTURES,
	PAGINATION_PICTURES,
	VIEW_PICTURES,
	coverPicture,
	positionPicture,
	ratioPicture,
	type PictureBox,
} from "@/v8/utils/settingsPictures";

/**
 * One setting: short label, the long text behind the info button. Switches and
 * single fields are on the right, choices always below the label. Controlled: `value` is the pending or stored value, so an unsaved
 * change survives switching tabs.
 */
const props = defineProps<{
	config: App.Http.Resources.Models.ConfigResource;
	value: string;
	hint?: string;
	/** In place of the usual label. */
	label?: string;
	/** `value` is an unsaved change. */
	pending: boolean;
	/** Offer only these choices. */
	only?: readonly string[];
}>();

const emits = defineEmits<{ update: [value: string]; reset: []; clear: [] }>();

const { t, tDoc, tDetails } = useTranslation();

/** Up to this many options are shown as radio buttons, longer lists as a menu. */
const MAX_RADIOS = 6;

const controlId = computed(() => `setting-${props.config.key}`);
const label = computed(() => props.label ?? t(`settings_layout.labels.${props.config.key}`, tDoc(props.config)).replace(/\.$/, ""));
const details = computed(() => tDetails(props.config));
const range = computed(() => numberRange(props.config.type));
const isPercent = computed(() => range.value?.min === 0 && range.value.max === 100);
const icon = computed(() => SETTING_ICONS[props.config.key]);
const isExplained = computed(() => details.value !== "" && ALWAYS_EXPLAINED.includes(props.config.key));

// The languages are the only choice the server lists separately.
const languages = ref<string[]>([]);
if (props.config.key === "lang") {
	SettingsService.getLanguages().then((response) => {
		languages.value = response.data;
	});
}

const { is_se_enabled, is_se_preview_enabled } = storeToRefs(useLycheeStateStore());
const needsSe = (value: string): boolean =>
	!is_se_enabled.value && !is_se_preview_enabled.value && (SE_CHOICES[props.config.key]?.includes(value) ?? false);

const options = computed(() =>
	props.config.key === "lang"
		? languages.value.map((value) => ({ value, label: value, needsSe: false }))
		: settingOptions(props.config)
				?.filter((o) => props.only?.includes(o.value) ?? true)
				.map((o) => ({ value: o.value, label: t(o.label, o.value), needsSe: needsSe(o.value) })),
);

/** The options under their own names, each with its picture. */
const drawn = (picture: (value: string) => readonly PictureBox[] | undefined): Choice[] | undefined =>
	options.value?.map((o) => ({ id: o.value, label: o.label, needsSe: o.needsSe, boxes: picture(o.value) }));

const pictures = computed<Choice[] | undefined>(() => {
	switch (props.config.key) {
		case "layout":
		case "timeline_photos_layout":
		case "search_photos_layout":
			return [
				{ id: "justified", label: trans("settings_layout.pictures.rows"), boxes: LAYOUT_PICTURES.justified },
				{ id: "square", label: trans("settings_layout.pictures.squares"), boxes: LAYOUT_PICTURES.square },
				{ id: "masonry", label: trans("settings_layout.pictures.columns"), boxes: LAYOUT_PICTURES.masonry },
				{ id: "grid", label: trans("settings_layout.pictures.grid"), boxes: LAYOUT_PICTURES.grid },
			];
		case "image_overlay_type":
			return [
				{ id: "desc", label: trans("settings_layout.pictures.description"), boxes: OVERLAY_PICTURES.desc },
				{ id: "exif", label: trans("settings_layout.pictures.camera"), boxes: OVERLAY_PICTURES.exif },
				{ id: "date", label: trans("settings_layout.pictures.date"), boxes: OVERLAY_PICTURES.date },
				{ id: "none", label: trans("settings_layout.pictures.nothing"), boxes: OVERLAY_PICTURES.none },
			];
		case "default_album_thumb_aspect_ratio":
			return ASPECT_RATIOS.map((ratio) => ({ id: ratio, label: ratio, boxes: ratioPicture(ratio, 1.4) }));
		case "mod_frame_clock_position":
		case "mod_frame_info_position":
		case "landing_hero_text_position":
		case "landing_cta_position":
		case "watermark_position":
			return drawn(positionPicture);
		case "display_thumb_album_overlay":
		case "display_thumb_photo_overlay":
			return drawn((v) => coverPicture(24, 52, v as "always" | "hover" | "never"));
		case "albums_pagination_ui_mode":
		case "photos_pagination_ui_mode":
			return drawn((v) => PAGINATION_PICTURES[v as App.Enum.PaginationMode]);
		case "album_layout":
			return drawn((v) => VIEW_PICTURES[v]);
		case "album_decoration_orientation":
			return drawn((v) => BADGE_PICTURES[v]);
		case "album_header_size":
			return drawn((v) => HEADER_PICTURES[v]);
		case "landing_layout":
			return drawn((v) => LANDING_PICTURES[v]);
		case "landing_login_position":
			return drawn((v) => LOGIN_PICTURES[v]);
		default:
			return undefined;
	}
});
</script>
