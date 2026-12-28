<template>
	<SettingsCard v-if="user && user.id !== null" icon="lucide:sliders-horizontal" :title="$t('profile.preferences.header')">
		<FormRow
			for="shared_albums"
			below
			:label="$t('profile.shared_albums.instruction')"
			:hint="visibilityOptions.find((o) => o.value === selectedMode)?.description"
		>
			<RadioChoice
				:model-value="selectedMode"
				:options="visibilityOptions"
				name="shared_albums"
				:label="$t('profile.shared_albums.instruction')"
				@update:model-value="choose"
			/>
		</FormRow>
		<div class="flex flex-wrap justify-end gap-2 border-t border-default px-4 py-3 sm:px-5">
			<UButton size="lg" color="neutral" variant="outline" :disabled="!hasChanged" @click="reset">{{
				$t("profile.preferences.reset")
			}}</UButton>
			<UButton size="lg" color="primary" variant="solid" :disabled="!hasChanged" @click="save">{{ $t("profile.preferences.save") }}</UButton>
		</div>
	</SettingsCard>
</template>

<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useAppToast } from "@/v8/composables/useAppToast";
import ProfileService from "@/services/profile-service";
import { trans } from "laravel-vue-i18n";
import FormRow from "@/v8/components/settings/structured/FormRow.vue";
import RadioChoice from "@/v8/components/settings/structured/RadioChoice.vue";
import SettingsCard from "@/v8/components/settings/structured/SettingsCard.vue";
import { useUserStore } from "@/stores/UserState";
import { storeToRefs } from "pinia";

const userStore = useUserStore();
const { user } = storeToRefs(userStore);

const selectedMode = ref<string>("default");

const visibilityOptions = computed(() => [
	{
		value: "default",
		label: trans("profile.shared_albums.mode_default"),
		description: trans("profile.shared_albums.mode_default_desc"),
	},
	{
		value: "show",
		label: trans("profile.shared_albums.mode_show"),
		description: trans("profile.shared_albums.mode_show_desc"),
	},
	{
		value: "separate",
		label: trans("profile.shared_albums.mode_separate"),
		description: trans("profile.shared_albums.mode_separate_desc"),
	},
	{
		value: "separate_shared_only",
		label: trans("profile.shared_albums.mode_separate_shared_only"),
		description: trans("profile.shared_albums.mode_separate_shared_only_desc"),
	},
	{
		value: "hide",
		label: trans("profile.shared_albums.mode_hide"),
		description: trans("profile.shared_albums.mode_hide_desc"),
	},
]);
const hasChanged = ref(false);
const toast = useAppToast();

function choose(mode: string | undefined): void {
	selectedMode.value = mode ?? "default";
	hasChanged.value = true;
}

function reset(): void {
	selectedMode.value = user.value?.shared_albums_visibility ?? "default";
	hasChanged.value = false;
}

function save(): void {
	if (!user.value) {
		return;
	}

	ProfileService.updateSharedAlbumsVisibility(selectedMode.value as App.Enum.UserSharedAlbumsVisibility)
		.then(() => {
			toast.add({
				severity: "success",
				summary: trans("toasts.success"),
				detail: trans("profile.preferences.change_saved"),
				life: 3000,
			});
			hasChanged.value = false;
			userStore.refresh();
		})
		.catch((error) => {
			toast.add({
				severity: "error",
				summary: trans("toasts.error"),
				detail: error.response?.data?.message || trans("toasts.error"),
				life: 3000,
			});
		});
}

// On a direct visit the user arrives after the form: show the stored choice then too, unless one was made already.
watch(
	user,
	() => {
		if (!hasChanged.value) {
			reset();
		}
	},
	{ immediate: true },
);
</script>
