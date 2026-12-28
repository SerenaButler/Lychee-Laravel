<template>
	<SettingsCard v-if="user && user.id !== null" icon="lucide:user" :title="$t('profile.login.header')">
		<p v-if="user.is_ldap" class="flex items-start gap-2 px-4 py-4 text-toned sm:px-5">
			<UIcon name="lucide:info" class="mt-0.5 size-4 shrink-0 text-primary" />{{ $t("profile.login.ldap_managed") }}
		</p>
		<form v-else @submit.prevent>
			<FormRow v-if="is_basic_auth_enabled" for="username" :label="$t('profile.login.username')">
				<InputText id="username" v-model="username" />
			</FormRow>
			<FormRow for="display_name" :label="$t('profile.login.display_name')" :hint="$t('profile.login.display_name_instruction')">
				<InputText id="display_name" v-model="display_name" />
			</FormRow>
			<FormRow for="email" :label="$t('profile.login.email')" :hint="$t('profile.login.email_instruction')">
				<InputText id="email" v-model="email" />
			</FormRow>
			<template v-if="is_basic_auth_enabled">
				<div class="border-b border-default px-4 py-3 sm:px-5">
					<UButton color="neutral" variant="outline" icon="lucide:key-round" @click="togglePasswordChange">
						{{ $t(isChangePasswordOpen ? "profile.login.cancel_password_change" : "profile.login.change_password") }}
					</UButton>
				</div>
				<template v-if="isChangePasswordOpen">
					<FormRow for="password" :label="$t('profile.login.new_password')">
						<div class="flex flex-col"><InputPassword id="password" v-model="password" has-check /></div>
						<p class="mt-2 text-[0.8125rem]/5 text-muted" v-html="$t('profile.login.password_strength_info')" />
					</FormRow>
					<FormRow for="password_confirmation" :label="$t('profile.login.confirm_new_password')">
						<div class="flex flex-col">
							<InputPassword id="password_confirmation" v-model="password_confirmation" :invalid="password !== password_confirmation" />
						</div>
					</FormRow>
				</template>
				<!-- Last, as it confirms all of the above. -->
				<FormRow for="oldPassword" :label="$t('profile.login.current_password')">
					<div class="flex flex-col"><InputPassword id="oldPassword" v-model="oldPassword" :invalid="!oldPassword && hasChanged" /></div>
				</FormRow>
			</template>
		</form>
		<div class="flex flex-wrap justify-end gap-2 border-t border-default px-4 py-3 sm:px-5">
			<UButton size="lg" color="neutral" variant="outline" icon="lucide:key-square" @click="isApiTokenOpen = !isApiTokenOpen">
				{{ $t("profile.login.api_token") }}
			</UButton>
			<UButton v-if="!user.is_ldap" size="lg" color="primary" variant="solid" @click="save">
				{{ $t("profile.login.change") }}
			</UButton>
		</div>
	</SettingsCard>
	<ApiToken v-model="isApiTokenOpen" />
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { useAppToast } from "@/v8/composables/useAppToast";
import InputPassword from "@/v8/components/forms/basic/InputPassword.vue";
import InputText from "@/v8/components/forms/basic/InputText.vue";
import ApiToken from "@/v8/components/forms/profile/ApiToken.vue";
import ProfileService from "@/services/profile-service";
import AuthService from "@/services/auth-service";
import { trans } from "laravel-vue-i18n";
import FormRow from "@/v8/components/settings/structured/FormRow.vue";
import SettingsCard from "@/v8/components/settings/structured/SettingsCard.vue";
import { useLycheeStateStore } from "@/stores/LycheeState";
import { storeToRefs } from "pinia";

const isApiTokenOpen = ref(false);
const isChangePasswordOpen = ref(false);

const lycheeStore = useLycheeStateStore();
const { is_basic_auth_enabled } = storeToRefs(lycheeStore);

const user = ref<App.Http.Resources.Models.UserResource | undefined>(undefined);
const oldPassword = ref<string | undefined>(undefined);
const username = ref<string | undefined>(undefined);
const password = ref<string | undefined>(undefined);
const password_confirmation = ref<string | undefined>(undefined);
const email = ref<string | undefined>(undefined);
const display_name = ref<string | undefined>(undefined);

const toast = useAppToast();

const hasChanged = computed(() => {
	return (
		username.value !== user.value?.username ||
		(password.value ?? "") !== "" ||
		(password_confirmation.value ?? "") !== "" ||
		(email.value ?? "") !== (user.value?.email ?? "") ||
		(display_name.value ?? "") !== (user.value?.display_name ?? "")
	);
});

function togglePasswordChange() {
	isChangePasswordOpen.value = !isChangePasswordOpen.value;
	if (!isChangePasswordOpen.value) {
		password.value = undefined;
		password_confirmation.value = undefined;
	}
}

function load() {
	AuthService.user().then((data) => {
		user.value = data.data;
		username.value = data.data.username as string;
		email.value = data.data.email ?? undefined;
		display_name.value = data.data.display_name ?? undefined;
	});
}

function save() {
	if (hasChanged.value === true && !oldPassword.value && is_basic_auth_enabled.value) {
		toast.add({
			severity: "error",
			summary: trans("profile.login.missing_fields"),
			life: 3000,
		});
		return;
	}

	ProfileService.update({
		old_password: oldPassword.value as string,
		username: username.value as string,
		password: password.value ?? null,
		password_confirmation: password_confirmation.value ?? null,
		email: email.value ?? null,
		display_name: display_name.value ?? null,
	})
		.then((data) => {
			// The saved values are the new reference: nothing is left unsaved.
			user.value = data.data;
			oldPassword.value = undefined;
			username.value = data.data.username as string;
			password.value = undefined;
			password_confirmation.value = undefined;
			isChangePasswordOpen.value = false;
			email.value = data.data.email ?? undefined;
			display_name.value = data.data.display_name ?? undefined;
			toast.add({
				severity: "success",
				summary: trans("toasts.success"),
				life: 3000,
			});
		})
		.catch((e) => {
			toast.add({
				severity: "error",
				summary: trans("toasts.error"),
				detail: e.response.data.message,
				life: 3000,
			});
		});
}

load();
</script>
