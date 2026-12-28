<template>
	<SettingsCard v-if="oauths !== undefined" icon="lucide:link" :title="title">
		<p v-if="oauths.length === 0" class="px-4 py-4 text-toned sm:px-5">{{ $t("profile.oauth.setup_env") }}</p>
		<div
			v-for="oauth in oauths"
			:key="oauth.providerType"
			class="flex min-h-14 flex-wrap items-center gap-3 border-default px-4 py-2.5 not-last:border-b sm:px-5"
		>
			<UIcon :name="oauth.icon" class="size-5 shrink-0" :class="{ 'text-success': oauth.isEnabled }" />
			<span class="flex-1 font-medium text-highlighted">{{
				oauth.isEnabled ? sprintf($t("profile.oauth.token_registered"), capitalize(oauth.providerType)) : capitalize(oauth.providerType)
			}}</span>
			<UButton v-if="oauth.isEnabled" color="error" variant="outline" class="capitalize" @click="clear(oauth.providerType)">{{
				$t("profile.oauth.reset")
			}}</UButton>
			<UButton v-else :to="oauth.registrationRoute" external color="neutral" variant="outline">{{
				sprintf($t("profile.oauth.setup"), capitalize(oauth.providerType))
			}}</UButton>
		</div>
	</SettingsCard>
</template>

<script setup lang="ts">
import OauthService from "@/services/oauth-service";
import { trans } from "laravel-vue-i18n";
import { sprintf } from "@/utils/sprintf";
import { computed, ref } from "vue";
import SettingsCard from "@/v8/components/settings/structured/SettingsCard.vue";

type OauthData = {
	providerType: string;
	isEnabled: boolean;
	registrationRoute: string;
	icon: string;
};

const oauths = ref<OauthData[] | undefined>(undefined);
const title = computed(() => {
	if (oauths.value?.length === 0) {
		return trans("profile.oauth.header_not_available");
	}

	return trans("profile.oauth.header");
});

function refresh() {
	OauthService.list().then((response) => {
		oauths.value = (response.data as App.Http.Resources.Oauth.OauthRegistrationData[]).map(mapToOauthData);
	});
}

function mapToOauthData(data: App.Http.Resources.Oauth.OauthRegistrationData): OauthData {
	return {
		providerType: data.provider_type,
		isEnabled: data.is_enabled,
		registrationRoute: data.registration_route,
		icon: OauthService.providerIcon(data.provider_type),
	};
}

function capitalize(s: string): string {
	return s.charAt(0).toUpperCase() + s.slice(1);
}

function clear(providerType: string) {
	OauthService.clear(providerType).then(() => {
		refresh();
	});
}

refresh();
</script>
