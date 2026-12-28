<template>
	<SettingsCard v-if="u2f" icon="lucide:fingerprint" :title="$t('profile.u2f.header')">
		<p class="max-w-prose px-4 py-4 text-toned sm:px-5">{{ $t("profile.u2f.info") }}</p>
		<SetSecondFactorLine v-for="credential in u2f" :key="credential.id" :u2f="credential" @delete="deleteU2F" />
		<div class="flex flex-wrap items-center gap-3 border-t border-default px-4 py-3 sm:px-5">
			<p v-if="isWebAuthnUnavailable" class="flex items-center gap-2 font-medium text-highlighted">
				<UIcon name="lucide:triangle-alert" class="size-4 shrink-0 text-warning" />{{ $t("profile.u2f.not_secure") }}
			</p>
			<template v-else>
				<span v-if="u2f.length === 0" class="text-muted">{{ $t("profile.u2f.empty") }}</span>
				<UButton size="lg" color="neutral" variant="outline" icon="lucide:plus" class="ms-auto" @click="register">{{
					$t("profile.u2f.new")
				}}</UButton>
			</template>
		</div>
	</SettingsCard>
</template>

<script setup lang="ts">
import WebAuthnService from "@/services/webauthn-service";
import { computed, ref } from "vue";
import SetSecondFactorLine from "@/v8/components/forms/profile/SetSecondFactorLine.vue";
import { useAppToast } from "@/v8/composables/useAppToast";
import { trans } from "laravel-vue-i18n";
import SettingsCard from "@/v8/components/settings/structured/SettingsCard.vue";

const u2f = ref<App.Http.Resources.Models.WebAuthnResource[] | undefined>(undefined);
const toast = useAppToast();

const isWebAuthnUnavailable = computed(() => WebAuthnService.isWebAuthnUnavailable());

function refresh() {
	WebAuthnService.get().then((response) => {
		u2f.value = response.data;
	});
}

function deleteU2F(id: string) {
	WebAuthnService.delete(id).then(() => {
		toast.add({ severity: "success", summary: trans("toasts.success"), detail: trans("profile.u2f.credential_deleted"), life: 3000 });
		refresh();
	});
}

function register() {
	WebAuthnService.register()
		.then(() => {
			toast.add({ severity: "success", summary: trans("toasts.success"), detail: trans("profile.u2f.credential_registred"), life: 3000 });
			refresh();
		})
		.catch((e) => {
			toast.add({ severity: "error", summary: trans("toasts.error"), detail: e.message, life: 3000 });
		});
}

refresh();
</script>
