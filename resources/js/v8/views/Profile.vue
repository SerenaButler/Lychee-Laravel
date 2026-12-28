<template>
	<AdminPage :title="$t('profile.title')">
		<div class="grid items-start gap-4 xl:grid-cols-2">
			<SetLogin />
			<div class="flex flex-col gap-4">
				<SetSharedAlbumsVisibility />
				<SetSecondFactor v-if="is_webauthn_enabled" />
				<SetOauth />
				<ClaimBySelfie />
			</div>
		</div>
	</AdminPage>
</template>
<script setup lang="ts">
import SetLogin from "@/v8/components/forms/profile/SetLogin.vue";
import SetSecondFactor from "@/v8/components/forms/profile/SetSecondFactor.vue";
import SetOauth from "@/v8/components/forms/profile/SetOauth.vue";
import SetSharedAlbumsVisibility from "@/v8/components/forms/profile/SetSharedAlbumsVisibility.vue";
import ClaimBySelfie from "@/v8/components/forms/profile/ClaimBySelfie.vue";
import AdminPage from "@/v8/components/settings/structured/AdminPage.vue";
import { useLycheeStateStore } from "@/stores/LycheeState";
import { storeToRefs } from "pinia";

const lycheeStore = useLycheeStateStore();
const { is_webauthn_enabled } = storeToRefs(lycheeStore);
</script>
