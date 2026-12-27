<template>
	<DialogFrame
		v-model:open="visible"
		icon="lucide:pencil"
		:title="$t('bulk_album_edit.edit_fields_title')"
		:action="$t('bulk_album_edit.apply')"
		:disabled="!hasAnyEnabled"
		@submit="doEditFields"
	>
		<p class="px-1 text-sm text-toned">
			<strong class="text-highlighted">{{
				trans_choice("bulk_album_edit.total_selected", props.albumIds.length, { n: String(props.albumIds.length) })
			}}</strong
			><br />{{ $t("bulk_album_edit.edit_fields_description") }}
		</p>

		<SettingsCard icon="lucide:file-text" :title="$t('bulk_album_edit.section_metadata')">
			<FormRow
				v-for="field in textFields"
				:key="field.key"
				v-model:enabled="editEnabled[field.key]"
				:for="field.key"
				below
				:label="$t('bulk_album_edit.' + field.label)"
			>
				<UInput
					:id="field.key"
					:model-value="editTextValues[field.key] ?? undefined"
					class="w-full"
					@update:model-value="(v: string | undefined) => onTextChange(field.key, v ?? null)"
				/>
				<DescriptionCounter v-if="field.key === 'description'" :value="editTextValues[field.key]" />
			</FormRow>
			<FormRow v-model:enabled="editEnabled.license" for="license" :label="$t('bulk_album_edit.field_license')">
				<USelectMenu
					id="license"
					:model-value="optionFor(licenseOptions, editEnumValues.license)"
					:items="licenseOptions"
					label-key="label"
					class="w-full"
					@update:model-value="(v: SelectOption<string | null> | undefined) => onEnumChange('license', v?.value ?? null)"
				>
					<template #default="{ modelValue }">{{ selectedLabel(modelValue) }}</template>
					<template #item-label="{ item }">{{ $t(item.label) }}</template>
				</USelectMenu>
			</FormRow>
			<template v-if="is_flow_opt_in_strategy">
				<FormRow
					v-for="field in dateFields"
					:key="field.key"
					v-model:enabled="editEnabled[field.key]"
					:for="field.key"
					below
					:label="$t('bulk_album_edit.' + field.label)"
				>
					<div class="flex flex-wrap gap-2">
						<UInput
							:id="field.key"
							:model-value="editDateValues[field.key] ?? ''"
							type="datetime-local"
							step="1"
							class="flex-1"
							@update:model-value="(v) => onDateChange(field.key, v === '' ? null : String(v))"
						/>
						<USelectMenu
							:model-value="optionFor(timeZoneOptions, editDateTzValues[field.key])"
							:items="timeZoneOptions"
							label-key="label"
							class="w-40"
							@update:model-value="(v: SelectOption<string> | undefined) => onDateTzChange(field.key, v?.value ?? null)"
						/>
					</div>
				</FormRow>
			</template>
		</SettingsCard>

		<SettingsCard icon="lucide:eye" :title="$t('bulk_album_edit.section_visibility')">
			<FormRow
				v-for="field in visibleBoolFields"
				:key="field.key"
				v-model:enabled="editEnabled[field.key]"
				:for="field.key"
				inline
				:locked="field.seOnly && !is_se_enabled"
				:label="$t('bulk_album_edit.' + field.label)"
			>
				<USwitch
					:id="field.key"
					:model-value="editBoolValues[field.key]"
					:disabled="field.seOnly && !is_se_enabled"
					:color="field.red ? 'error' : 'primary'"
					:class="{ 'opacity-50': !editEnabled[field.key] }"
					:aria-label="$t('bulk_album_edit.' + field.label)"
					@update:model-value="(v: boolean) => onBoolChange(field.key, v)"
				/>
			</FormRow>
		</SettingsCard>

		<SettingsCard icon="lucide:layout-grid" :title="$t('bulk_album_edit.section_display')">
			<FormRow
				v-for="field in enumFields"
				:key="field.key"
				v-model:enabled="editEnabled[field.key]"
				:for="field.key"
				below
				:label="$t('bulk_album_edit.' + field.label)"
			>
				<RadioChoice
					:model-value="shownChoice(field.key)"
					:options="choicesOf(field)"
					:name="field.key"
					:label="$t('bulk_album_edit.' + field.label)"
					@update:model-value="(v) => onEnumChange(field.key, v || null)"
				/>
			</FormRow>
		</SettingsCard>

		<SettingsCard icon="lucide:arrow-down-up" :title="$t('bulk_album_edit.section_sorting')">
			<template v-for="pair in sortingPairs" :key="pair.col.key">
				<FormRow v-model:enabled="editEnabled[pair.col.key]" :for="pair.col.key" below :label="$t('bulk_album_edit.' + pair.col.label)">
					<RadioChoice
						:model-value="shownChoice(pair.col.key)"
						:options="choicesOf(pair.col)"
						:name="pair.col.key"
						:label="$t('bulk_album_edit.' + pair.col.label)"
						@update:model-value="(v) => onEnumChange(pair.col.key, v || null)"
					/>
				</FormRow>
				<!-- "Default" as column takes its order from the gallery setting too. -->
				<FormRow
					v-if="!isOrderLocked(pair) || editEnumValues[pair.col.key] !== null"
					:enabled="isOrderLocked(pair) || editEnabled[pair.order.key] === true"
					:for="pair.order.key"
					below
					:locked="isOrderLocked(pair)"
					:label="$t('bulk_album_edit.' + pair.order.label)"
					@update:enabled="(v) => (editEnabled[pair.order.key] = v === true)"
				>
					<RadioChoice
						:model-value="isOrderLocked(pair) ? (sentOrder(pair) ?? '') : shownChoice(pair.order.key)"
						:options="choicesOf(pair.order)"
						:name="pair.order.key"
						:label="$t('bulk_album_edit.' + pair.order.label)"
						@update:model-value="(v) => onEnumChange(pair.order.key, v || null)"
					/>
				</FormRow>
			</template>
		</SettingsCard>
	</DialogFrame>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { storeToRefs } from "pinia";
import DescriptionCounter from "@/v8/components/forms/basic/DescriptionCounter.vue";
import DialogFrame from "@/v8/components/settings/structured/DialogFrame.vue";
import FormRow from "@/v8/components/settings/structured/FormRow.vue";
import RadioChoice from "@/v8/components/settings/structured/RadioChoice.vue";
import SettingsCard from "@/v8/components/settings/structured/SettingsCard.vue";
import { useAppToast } from "@/v8/composables/useAppToast";
import BulkAlbumEditService from "@/services/bulk-album-edit-service";
import {
	licenseOptions,
	photoLayoutOptions,
	photoSortingColumnsOptions,
	albumSortingColumnsOptions,
	sortingOrdersOptions,
	aspectRatioOptions,
	timelinePhotoGranularityOptions,
	timelineAlbumGranularityOptions,
	timeZoneOptions,
	type SelectOption,
} from "@/config/constants";
import { useLycheeStateStore } from "@/stores/LycheeState";
import { trans, trans_choice } from "laravel-vue-i18n";
import { optionFor, sortingOrderValueFor, timelineSelectOptions, withDefaultOption } from "@/v8/utils/albumSelectOptions";

type EnumField = { key: string; label: string; options: SelectOption<string | null>[] };
type SortingPair = { col: EnumField; order: EnumField };

const props = defineProps<{
	albumIds: string[];
}>();

const emits = defineEmits<{
	patched: [];
}>();

const visible = defineModel<boolean>("visible", { default: false });

const toast = useAppToast();

const { is_se_enabled, is_se_preview_enabled, is_flow_opt_in_strategy } = storeToRefs(useLycheeStateStore());

const editEnabled = ref<Record<string, boolean>>({});
const editTextValues = ref<Record<string, string | null>>({});
const editEnumValues = ref<Record<string, string | null>>({});
const editBoolValues = ref<Record<string, boolean>>({});
// Feature 068 (FR-068-17): this dialog's first date-typed field - the
// datetime-local string and its timezone offset are tracked separately,
// combined into one ISO string only at submit time (onDateChange/doEditFields).
const editDateValues = ref<Record<string, string | null>>({});
const editDateTzValues = ref<Record<string, string | null>>({});

const textFields = [
	{ key: "description", label: "field_description" },
	{ key: "copyright", label: "field_copyright" },
];

// Feature 105 (FR-105-10): "Default" (`null`) sets a field back to the gallery setting.
const enumFields: EnumField[] = [
	{ key: "photo_layout", label: "field_photo_layout", options: withDefaultOption(photoLayoutOptions) },
	{ key: "album_thumb_aspect_ratio", label: "field_album_thumb_aspect_ratio", options: withDefaultOption(aspectRatioOptions) },
	{ key: "album_timeline", label: "field_album_timeline", options: timelineSelectOptions(timelineAlbumGranularityOptions) },
	{ key: "photo_timeline", label: "field_photo_timeline", options: timelineSelectOptions(timelinePhotoGranularityOptions) },
];

const sortingPairs: SortingPair[] = [
	{
		col: { key: "photo_sorting_col", label: "field_photo_sorting_col", options: withDefaultOption(photoSortingColumnsOptions) },
		order: { key: "photo_sorting_order", label: "field_photo_sorting_order", options: sortingOrdersOptions },
	},
	{
		col: { key: "album_sorting_col", label: "field_album_sorting_col", options: withDefaultOption(albumSortingColumnsOptions) },
		order: { key: "album_sorting_order", label: "field_album_sorting_order", options: sortingOrdersOptions },
	},
];

const dateFields = [{ key: "published_at", label: "field_published_at" }];

const boolFields = [
	{ key: "is_nsfw", label: "field_is_nsfw", red: true, seOnly: false },
	{ key: "is_public", label: "field_is_public", red: false, seOnly: false },
	{ key: "is_link_required", label: "field_is_link_required", red: false, seOnly: false },
	{ key: "grants_full_photo_access", label: "field_grants_full_photo_access", red: false, seOnly: false },
	{ key: "grants_download", label: "field_grants_download", red: false, seOnly: false },
	{ key: "grants_upload", label: "field_grants_upload", red: true, seOnly: true },
];

const visibleBoolFields = computed(() => boolFields.filter((f) => !f.seOnly || is_se_enabled.value || is_se_preview_enabled.value));

const hasAnyEnabled = computed(() => Object.values(editEnabled.value).some((v) => v === true));

// A ticked column is always sent with its order (FR-105-10): the album ignores one without the other.
function isOrderLocked(pair: SortingPair): boolean {
	return editEnabled.value[pair.col.key] === true;
}

function sentOrder(pair: SortingPair): string | null {
	if (!isOrderLocked(pair)) {
		return editEnumValues.value[pair.order.key];
	}
	return sortingOrderValueFor(editEnumValues.value[pair.col.key], editEnumValues.value[pair.order.key]);
}

// Radio buttons need a string, so "Default" (`null`) is the empty one.
function choicesOf(field: EnumField): { value: string; label: string }[] {
	return field.options.map((o) => ({ value: o.value ?? "", label: trans(o.label) }));
}

/** Nothing is chosen as long as the field is not applied. */
function shownChoice(key: string): string | undefined {
	return editEnabled.value[key] === true ? (editEnumValues.value[key] ?? "") : undefined;
}

function selectedLabel(option: SelectOption<string | null> | undefined): string {
	// A non-breaking space keeps the trigger at its normal height; anything else empty collapses it.
	return option ? trans(option.label) : "\u00a0";
}

function onTextChange(key: string, val: string | null): void {
	editTextValues.value[key] = val;
	editEnabled.value[key] = true;
}

function onEnumChange(key: string, val: string | null): void {
	editEnumValues.value[key] = val;
	editEnabled.value[key] = true;
}

function onBoolChange(key: string, val: boolean): void {
	editBoolValues.value[key] = val;
	editEnabled.value[key] = true;
}

// Mirrors AlbumProperties.vue's own `browserUtcOffset()` - a bare
// datetime-local value has no timezone of its own, so one must be picked
// before it can be sent; defaulting to the browser's own offset here keeps
// `doEditFields()` from ever appending an empty (offset-less) suffix.
function browserUtcOffset(): string {
	const minutes = -new Date().getTimezoneOffset();
	const sign = minutes >= 0 ? "+" : "-";
	const abs = Math.abs(minutes);
	const pad = (n: number) => n.toString().padStart(2, "0");
	return `${sign}${pad(Math.floor(abs / 60))}:${pad(abs % 60)}`;
}

function onDateChange(key: string, val: string | null): void {
	editDateValues.value[key] = val;
	editEnabled.value[key] = true;
	if (val !== null && (editDateTzValues.value[key] === null || editDateTzValues.value[key] === undefined)) {
		editDateTzValues.value[key] = browserUtcOffset();
	}
}

function onDateTzChange(key: string, val: string | null): void {
	editDateTzValues.value[key] = val;
	editEnabled.value[key] = true;
}

watch(visible, (val) => {
	if (val) {
		const enabled: Record<string, boolean> = {};
		const textVals: Record<string, string | null> = {};
		const enumVals: Record<string, string | null> = {};
		const boolVals: Record<string, boolean> = {};
		const dateVals: Record<string, string | null> = {};
		const dateTzVals: Record<string, string | null> = {};
		textFields.forEach((f) => {
			enabled[f.key] = false;
			textVals[f.key] = null;
		});
		[{ key: "license" }, ...enumFields].forEach((f) => {
			enabled[f.key] = false;
			enumVals[f.key] = null;
		});
		sortingPairs.forEach((pair) => {
			[pair.col, pair.order].forEach((f) => {
				enabled[f.key] = false;
				enumVals[f.key] = null;
			});
			enumVals[pair.order.key] = "ASC";
		});
		boolFields.forEach((f) => {
			enabled[f.key] = false;
			boolVals[f.key] = false;
		});
		dateFields.forEach((f) => {
			enabled[f.key] = false;
			dateVals[f.key] = null;
			dateTzVals[f.key] = null;
		});
		editEnabled.value = enabled;
		editTextValues.value = textVals;
		editEnumValues.value = enumVals;
		editBoolValues.value = boolVals;
		editDateValues.value = dateVals;
		editDateTzValues.value = dateTzVals;
	}
});

function doEditFields(): void {
	const payload: Record<string, unknown> = { album_ids: props.albumIds };
	textFields.forEach((f) => {
		if (editEnabled.value[f.key] === true) {
			payload[f.key] = editTextValues.value[f.key];
		}
	});
	[{ key: "license" }, ...enumFields].forEach((f) => {
		if (editEnabled.value[f.key] === true) {
			payload[f.key] = editEnumValues.value[f.key];
		}
	});
	sortingPairs.forEach((pair) => {
		[pair.col, pair.order].forEach((f) => {
			if (editEnabled.value[f.key] === true) {
				payload[f.key] = editEnumValues.value[f.key];
			}
		});
		if (isOrderLocked(pair)) {
			payload[pair.order.key] = sentOrder(pair);
		}
	});
	boolFields.forEach((f) => {
		if (editEnabled.value[f.key] === true) {
			payload[f.key] = editBoolValues.value[f.key];
		}
	});
	for (const f of dateFields) {
		if (editEnabled.value[f.key] !== true) {
			continue;
		}
		const date = editDateValues.value[f.key];
		if (date === null || date === "") {
			payload[f.key] = null;
			continue;
		}
		const tz = editDateTzValues.value[f.key];
		if (tz === null || tz === undefined) {
			// Block submission rather than silently sending an offset-less
			// value the backend would otherwise interpret in its own
			// default timezone.
			toast.add({ severity: "error", summary: trans("toasts.error"), detail: trans("bulk_album_edit.error_missing_timezone"), life: 3000 });
			return;
		}
		// A `datetime-local` input value omits seconds when they are zero
		// (`YYYY-MM-DDTHH:mm`), but the backend requires `Y-m-d\TH:i:sP`.
		payload[f.key] = `${date.length === 16 ? `${date}:00` : date}${tz}`;
	}

	BulkAlbumEditService.patchAlbums(payload as Parameters<typeof BulkAlbumEditService.patchAlbums>[0])
		.then(() => {
			toast.add({ severity: "success", summary: trans("toasts.success"), detail: trans("bulk_album_edit.success_patch"), life: 3000 });
			visible.value = false;
			emits("patched");
		})
		.catch(() => {
			toast.add({ severity: "error", summary: trans("toasts.error"), detail: trans("bulk_album_edit.error_patch"), life: 3000 });
		});
}
</script>
