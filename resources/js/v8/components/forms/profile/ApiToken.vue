<template>
	<DialogFrame
		:open="visible === true"
		icon="lucide:key-square"
		color="error"
		:title="label"
		:cancel="$t('dialogs.button.close')"
		:action="!isDisabled && token === undefined ? $t('profile.token.disable') : undefined"
		@update:open="(v) => (visible = v)"
		@submit="disable"
	>
		<SettingsCard icon="lucide:key-round" :title="label">
			<div v-if="token === undefined" class="flex flex-wrap items-center gap-3 px-4 py-4 sm:px-5">
				<span class="flex-1 text-toned">{{ tokenText }}</span>
				<UButton size="lg" color="primary" variant="solid" @click="resetToken">{{
					$t(isDisabled ? "profile.token.create" : "profile.token.reset")
				}}</UButton>
			</div>
			<div v-else class="flex flex-col gap-3 px-4 py-4 sm:px-5">
				<p class="flex items-start gap-2 text-highlighted">
					<UIcon name="lucide:triangle-alert" class="mt-0.5 size-4 shrink-0 text-warning" />{{ $t("profile.token.warning") }}
				</p>
				<div class="flex gap-2">
					<UInput :model-value="token" readonly size="lg" class="flex-1" :ui="{ base: 'font-mono' }" :aria-label="label" />
					<UButton
						size="lg"
						icon="lucide:copy"
						color="neutral"
						variant="outline"
						:aria-label="$t('profile.token.mcp.copy')"
						@click="copy(token)"
					/>
				</div>
			</div>
		</SettingsCard>
		<SettingsCard v-if="mcpUrl !== null" icon="lucide:bot" :title="$t('profile.token.mcp.title')">
			<FormRow for="mcp_url" below :label="$t('profile.token.mcp.url')" :hint="$t('profile.token.mcp.description')">
				<div class="flex gap-2">
					<UInput id="mcp_url" :model-value="mcpUrl" readonly size="lg" class="flex-1" />
					<UButton
						size="lg"
						icon="lucide:copy"
						color="neutral"
						variant="outline"
						:aria-label="$t('profile.token.mcp.copy')"
						@click="copy(mcpUrl)"
					/>
				</div>
			</FormRow>
			<FormRow
				for="mcp_config"
				below
				:label="$t('profile.token.mcp.config')"
				:error="isDisabled && token === undefined ? $t('profile.token.mcp.no_token') : undefined"
			>
				<div class="flex items-start gap-2">
					<UTextarea
						id="mcp_config"
						:model-value="mcpConfig"
						readonly
						autoresize
						:rows="11"
						class="flex-1"
						:ui="{ base: 'resize-none font-mono text-xs/5' }"
					/>
					<UButton
						size="lg"
						icon="lucide:copy"
						color="neutral"
						variant="outline"
						:aria-label="$t('profile.token.mcp.copy')"
						@click="copy(mcpConfig)"
					/>
				</div>
			</FormRow>
		</SettingsCard>
	</DialogFrame>
</template>

<script setup lang="ts">
import DialogFrame from "@/v8/components/settings/structured/DialogFrame.vue";
import FormRow from "@/v8/components/settings/structured/FormRow.vue";
import SettingsCard from "@/v8/components/settings/structured/SettingsCard.vue";
import { computed, ref, watch } from "vue";
import { trans } from "laravel-vue-i18n";
import AuthService from "@/services/auth-service";
import ProfileService from "@/services/profile-service";
import { useAppToast } from "@/v8/composables/useAppToast";
import { mcpClientConfig } from "@/v8/composables/profile/mcpClientConfig";

// The label of the button that opens this, without its ellipsis.
const label = trans("profile.login.api_token").replace(/\s*…$/, "");
const visible = defineModel<boolean>();

const isDisabled = ref(true);
const token = ref<string | undefined>(undefined);
const tokenText = ref("");
// Feature 125 (FR-125-12): null when the MCP server is off or the user may not use it.
const mcpUrl = ref<string | null>(null);
// Carries the freshly created token until the dialog closes, a placeholder otherwise.
const mcpConfig = computed(() => mcpClientConfig(mcpUrl.value ?? "", token.value));
const toast = useAppToast();

function resetToken() {
	ProfileService.resetToken().then((response) => {
		token.value = response.data.token;
		isDisabled.value = false;
	});
}

function copy(text: string) {
	navigator.clipboard
		.writeText(text)
		.then(() => toast.add({ severity: "info", summary: trans("toasts.info"), detail: trans("profile.token.mcp.copied"), life: 3000 }));
}

function disable() {
	ProfileService.unsetToken().then(() => {
		toast.add({
			severity: "success",
			summary: trans("profile.token.disabled"),
			life: 3000,
		});
		visible.value = false;
	});
}

watch(visible, (isOpen) => {
	// However it is closed: the token is not displayed again.
	token.value = undefined;
	if (!isOpen) {
		return;
	}
	AuthService.user().then((response) => {
		tokenText.value = response.data.has_token ? trans("profile.token.unavailable") : trans("profile.token.no_data");
		isDisabled.value = !response.data.has_token;
		mcpUrl.value = response.data.mcp_url;
	});
});
</script>
