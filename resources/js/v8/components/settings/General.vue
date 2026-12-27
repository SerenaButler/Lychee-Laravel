<template>
	<SettingsCard v-if="!is_se_enabled && (!is_se_info_hidden || is_se_expired)" icon="lucide:badge-check" title="Lychee SE">
		<div class="p-5">
			<p v-if="is_se_expired" class="inline-block mb-8 text-error" v-html="$t('dialogs.register.expired_license')" />
			<p class="mb-2" v-html="$t('settings.lychee_se.call4action')" />
			<div v-if="!is_se_enabled" class="mb-8 flex items-start gap-4">
				<UFormField class="w-3/4" :label="$t('dialogs.register.license_key')">
					<UInput id="licenseKey" v-model="licenseKey" class="w-full" @update:model-value="licenseKeyIsInvValid = false" />
					<template #hint>
						<span v-if="licenseKey && licenseKeyIsInvValid" class="inline-block mt-4 font-bold text-error">{{
							$t("dialogs.register.invalid_license")
						}}</span>
					</template>
				</UFormField>
				<UButton
					v-if="!is_se_enabled"
					class="w-1/4 justify-center font-bold"
					color="primary"
					variant="soft"
					:disabled="!isValidRegistrationForm"
					@click="register"
					>{{ $t("dialogs.register.register") }}
				</UButton>
			</div>
			<p class="flex flex-wrap justify-between my-6">
				<label for="enable_se_preview">{{ $t("settings.lychee_se.preview") }}</label>
				<USwitch id="enable_se_preview" v-model="enable_se_preview" class="text-sm" @update:model-value="savePreview" />
			</p>
			<p class="flex flex-wrap justify-between">
				<label for="disable_se_call_for_actions">{{ $t("settings.lychee_se.hide_call4action") }}</label>
				<USwitch id="disable_se_call_for_actions" v-model="disable_se_call_for_actions" class="text-sm" @update:model-value="saveHideC4A" />
				<span class="mt-1 w-full text-muted flex items-center gap-2"
					><UIcon name="lucide:triangle-alert" class="text-orange-500" />{{ $t("settings.lychee_se.hide_warning") }}</span
				>
			</p>
		</div>
	</SettingsCard>
	<SettingsCard icon="lucide:cloud" :title="$t('settings.dropbox.header')">
		<div class="p-5">
			<p class="mb-4 text-muted">
				{{ $t("settings.dropbox.instruction") }}
				<a href="https://www.dropbox.com/developers/saver" class="pl-2 border-b border-dashed border-b-primary-500 text-primary-500">
					<UIcon name="lucide:link" />
				</a>
			</p>
			<div class="flex gap-4">
				<UFormField class="w-full grow" :label="$t('settings.dropbox.api_key')">
					<InputPassword id="api_key" v-model="dropbox_key" />
				</UFormField>
				<UButton
					variant="solid"
					color="neutral"
					class="w-full justify-center bg-primary-500/20 hover:bg-primary-500"
					@click="saveDropboxKey"
					>{{ $t("settings.dropbox.set_key") }}</UButton
				>
			</div>
		</div>
	</SettingsCard>
</template>
<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { storeToRefs } from "pinia";
import { trans } from "laravel-vue-i18n";
import InputPassword from "@/v8/components/forms/basic/InputPassword.vue";
import SettingsCard from "@/v8/components/settings/structured/SettingsCard.vue";
import { useAppToast } from "@/v8/composables/useAppToast";
import MaintenanceService from "@/services/maintenance-service";
import SettingsService from "@/services/settings-service";
import { useLycheeStateStore } from "@/stores/LycheeState";

/** The two forms of the "General" page that are more than a list of settings; both save at once. */
const toast = useAppToast();

const props = defineProps<{
	hash: string;
	configs: App.Http.Resources.Models.ConfigCategoryResource[];
}>();
const emits = defineEmits<{ refresh: [] }>();

const dropbox_key = ref<string | undefined>(undefined);
const disable_se_call_for_actions = ref<boolean | undefined>(undefined);
const enable_se_preview = ref<boolean | undefined>(undefined);
const licenseKey = ref<string | undefined>(undefined);
const licenseKeyIsInvValid = ref(false);
const isValidRegistrationForm = computed(() => {
	return licenseKey.value !== undefined && licenseKey.value !== "";
});

const { is_se_preview_enabled, is_se_enabled, is_se_info_hidden, is_se_expired } = storeToRefs(useLycheeStateStore());

function save(configKey: string, value: string) {
	SettingsService.setConfigs({
		configs: [
			{
				key: configKey,
				value: value,
			},
		],
	}).then(() => {
		toast.add({ severity: "success", summary: trans("settings.toasts.change_saved"), detail: trans("settings.toasts.details"), life: 3000 });
		emits("refresh");
	});
}

function load() {
	const valueOf = (key: string) => props.configs.flatMap((category) => category.configs).find((config) => config.key === key)?.value;

	dropbox_key.value = valueOf("dropbox_key") ?? "";
	disable_se_call_for_actions.value = valueOf("disable_se_call_for_actions") === "1";
	enable_se_preview.value = valueOf("enable_se_preview") === "1";
	licenseKey.value = valueOf("license_key") ?? "";
}

function savePreview() {
	save("enable_se_preview", enable_se_preview.value ? "1" : "0");
}

function saveHideC4A() {
	save("disable_se_call_for_actions", disable_se_call_for_actions.value ? "1" : "0");
}

function register() {
	if (licenseKey.value === undefined || licenseKey.value === "") {
		return;
	}

	MaintenanceService.register(licenseKey.value)
		.then((response) => {
			if (response.data.success) {
				is_se_enabled.value = true;
				is_se_expired.value = false;
				is_se_preview_enabled.value = false;
				is_se_info_hidden.value = false;
				toast.add({
					severity: "success",
					summary: trans("settings.toasts.thank_you"),
					detail: trans("settings.toasts.reload"),
					life: 5000,
				});
			} else {
				licenseKeyIsInvValid.value = true;
			}
		})
		.catch(() => {
			licenseKeyIsInvValid.value = true;
		});
}

function saveDropboxKey() {
	save("dropbox_key", dropbox_key.value ?? "");
}

watch(() => props.hash, load, { immediate: true });
</script>
