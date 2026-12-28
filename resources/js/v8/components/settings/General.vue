<template>
	<SettingsCard v-if="!is_se_enabled && (!is_se_info_hidden || is_se_expired)" icon="lucide:badge-check" title="Lychee SE">
		<div class="border-b border-default px-4 py-4 sm:px-5">
			<p v-if="is_se_expired" class="mb-2 max-w-prose text-error" v-html="$t('dialogs.register.expired_license')" />
			<p class="max-w-prose text-toned" v-html="$t('settings.lychee_se.call4action')" />
		</div>
		<FormRow
			for="licenseKey"
			below
			:label="$t('dialogs.register.license_key')"
			:error="licenseKey && licenseKeyIsInvValid ? $t('dialogs.register.invalid_license') : undefined"
		>
			<div class="flex flex-wrap gap-2">
				<UInput id="licenseKey" v-model="licenseKey" size="lg" class="min-w-60 flex-1" @update:model-value="editLicenseKey" />
				<UButton size="lg" color="primary" variant="solid" :disabled="!isValidRegistrationForm" @click="register">{{
					$t("dialogs.register.register")
				}}</UButton>
			</div>
		</FormRow>
		<FormRow for="enable_se_preview" inline :label="$t('settings.lychee_se.preview')">
			<USwitch id="enable_se_preview" v-model="enable_se_preview" @update:model-value="savePreview" />
		</FormRow>
		<FormRow
			for="disable_se_call_for_actions"
			inline
			:label="$t('settings.lychee_se.hide_call4action')"
			:hint="$t('settings.lychee_se.hide_warning')"
		>
			<USwitch id="disable_se_call_for_actions" v-model="disable_se_call_for_actions" @update:model-value="saveHideC4A" />
		</FormRow>
	</SettingsCard>
	<SettingsCard icon="lucide:cloud" :title="$t('settings.dropbox.header')">
		<div class="border-b border-default px-4 py-4 sm:px-5">
			<p class="max-w-prose text-toned">
				{{ $t("settings.dropbox.instruction") }}
				<a
					href="https://www.dropbox.com/developers/saver"
					class="inline-flex align-middle text-primary"
					aria-label="dropbox.com/developers/saver"
				>
					<UIcon name="lucide:external-link" class="size-4" />
				</a>
			</p>
		</div>
		<FormRow for="api_key" below :label="$t('settings.dropbox.api_key')">
			<div class="flex flex-wrap items-start gap-2">
				<div class="flex min-w-60 flex-1 flex-col">
					<InputPassword id="api_key" v-model="dropbox_key" size="lg" @update:model-value="(value) => edit('dropbox_key', value ?? '')" />
				</div>
				<UButton size="lg" variant="solid" color="primary" @click="saveDropboxKey">{{ $t("settings.dropbox.set_key") }}</UButton>
			</div>
		</FormRow>
	</SettingsCard>
</template>
<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { storeToRefs } from "pinia";
import { trans } from "laravel-vue-i18n";
import InputPassword from "@/v8/components/forms/basic/InputPassword.vue";
import FormRow from "@/v8/components/settings/structured/FormRow.vue";
import SettingsCard from "@/v8/components/settings/structured/SettingsCard.vue";
import { useAppToast } from "@/v8/composables/useAppToast";
import MaintenanceService from "@/services/maintenance-service";
import SettingsService from "@/services/settings-service";
import { useLycheeStateStore } from "@/stores/LycheeState";
import { useSettingsStore } from "@/stores/SettingsState";

/** The two forms of the "General" page that are more than a list of settings; both save at once. */
const toast = useAppToast();

const props = defineProps<{
	hash: string;
	configs: App.Http.Resources.Models.ConfigCategoryResource[];
}>();
const emits = defineEmits<{
	filled: [key: string, value: string];
	reset: [key: string];
}>();

// A typed key is a pending edit of the page, and every write goes through the settings store (FR-139-14).
const settingsStore = useSettingsStore();

const dropbox_key = ref<string | undefined>(undefined);
const disable_se_call_for_actions = ref<boolean | undefined>(undefined);
const enable_se_preview = ref<boolean | undefined>(undefined);
const licenseKey = ref<string | undefined>(undefined);
const licenseKeyIsInvValid = ref(false);
const isValidRegistrationForm = computed(() => {
	return licenseKey.value !== undefined && licenseKey.value !== "";
});

const { is_se_preview_enabled, is_se_enabled, is_se_info_hidden, is_se_expired } = storeToRefs(useLycheeStateStore());

// Resolves true once the store has written and reloaded; false when it kept the value pending or the write failed
// (the error overlay reports a failure the server answered).
function save(configKey: string, value: string): Promise<boolean> {
	const configs = [{ key: configKey, value: value }];
	return settingsStore
		.write(configs, () => SettingsService.setConfigs({ configs }).then((response) => response.data))
		.then((done) => {
			if (done) {
				toast.add({
					severity: "success",
					summary: trans("settings.toasts.change_saved"),
					detail: trans("settings.toasts.details"),
					life: 3000,
				});
			}
			return done;
		})
		.catch(() => false);
}

// The Dropbox key and licence key inputs keep no draft of their own: their text is a pending edit of the page.
function edit(configKey: string, value: string) {
	if (value === (savedValues.get(configKey) ?? "")) {
		emits("reset", configKey);
	} else {
		emits("filled", configKey, value);
	}
}

function editLicenseKey(value: string | number) {
	licenseKeyIsInvValid.value = false;
	edit("license_key", String(value));
}

let savedValues = new Map<string, string>();

function load() {
	savedValues = new Map(props.configs.flatMap((category) => category.configs).map((config) => [config.key, config.value]));
	const value = (key: string) => settingsStore.pendingValue(key) ?? savedValues.get(key);

	dropbox_key.value = value("dropbox_key") ?? "";
	disable_se_call_for_actions.value = value("disable_se_call_for_actions") === "1";
	enable_se_preview.value = value("enable_se_preview") === "1";
	licenseKey.value = value("license_key") ?? "";
}

function savePreview() {
	save("enable_se_preview", enable_se_preview.value ? "1" : "0");
}

function saveHideC4A() {
	save("disable_se_call_for_actions", disable_se_call_for_actions.value ? "1" : "0");
}

function register() {
	const key = licenseKey.value;
	if (key === undefined || key === "") {
		return;
	}

	// Pending first: the server stores the key before checking it and clears it when it is refused (FR-139-14).
	emits("filled", "license_key", key);
	settingsStore
		.write([{ key: "license_key", value: key }], () =>
			MaintenanceService.register(key).then((response) => {
				if (!response.data.success) {
					throw new Error("invalid license key");
				}
			}),
		)
		.then((done) => {
			if (!done) {
				return;
			}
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
