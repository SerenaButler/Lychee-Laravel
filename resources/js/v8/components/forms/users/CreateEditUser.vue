<template>
	<DialogFrame
		v-model:open="visible"
		:icon="props.isEdit ? 'lucide:user-pen' : 'lucide:user-plus'"
		:title="props.isEdit ? `${$t('users.line.edit')}: ${props.user?.username ?? ''}` : $t('users.create')"
		:action="props.isEdit ? $t('dialogs.button.save') : $t('users.create_edit.create')"
		:disabled="!username || (!props.isEdit && !password)"
		@submit="props.isEdit ? editUser() : createUser()"
	>
		<SettingsCard icon="lucide:user" :title="$t('users.sections.account')">
			<FormRow for="username" :label="$t('users.username')">
				<UInput id="username" v-model="username" class="w-full" autocomplete="off" :autofocus="true" />
			</FormRow>
			<FormRow for="password" :label="$t('users.password')" :hint="props.isEdit ? $t('users.password_keep') : undefined">
				<div class="flex flex-col gap-2">
					<InputPassword id="password" v-model="password" autocomplete="new-password" :has-check="!!password" />
				</div>
			</FormRow>
		</SettingsCard>

		<SettingsCard icon="lucide:key-round" :title="$t('users.sections.rights')">
			<FormRow for="may_upload" inline :label="$t('users.rights.upload')" :hint="$t('users.create_edit.upload_rights')">
				<USwitch id="may_upload" v-model="may_upload" />
			</FormRow>
			<FormRow for="may_share" inline :label="$t('users.rights.share')" :hint="$t('users.create_edit.share_rights')">
				<USwitch id="may_share" v-model="shareRights" :disabled="may_upload" />
			</FormRow>
			<FormRow for="may_edit" inline :label="$t('users.rights.edit')" :hint="$t('users.create_edit.content_rights')">
				<USwitch id="may_edit" v-model="contentRights" :disabled="may_upload" />
			</FormRow>
			<FormRow for="may_use_mcp" inline :label="$t('users.rights.mcp')" :hint="$t('users.create_edit.mcp_rights')">
				<USwitch id="may_use_mcp" v-model="may_use_mcp" />
			</FormRow>
			<FormRow for="may_edit_own_settings" inline :label="$t('users.rights.profile')" :hint="$t('users.create_edit.edit_rights')">
				<USwitch id="may_edit_own_settings" v-model="may_edit_own_settings" />
			</FormRow>
			<FormRow
				v-if="is_se_enabled || is_se_preview_enabled"
				for="may_administrate"
				inline
				needs-se
				:label="$t('users.line.admin')"
				:hint="$t('users.create_edit.admin_rights')"
			>
				<USwitch id="may_administrate" v-model="may_administrate" color="warning" />
			</FormRow>
		</SettingsCard>

		<SettingsCard icon="lucide:upload" :title="$t('users.sections.uploads')">
			<FormRow
				for="upload_trust_level"
				below
				:label="$t('users.create_edit.upload_trust_level')"
				:hint="$t(`users.create_edit.upload_trust_level_${upload_trust_level}`)"
			>
				<RadioChoice
					v-model="trustLevel"
					:options="trustLevelOptions"
					name="upload_trust_level"
					:label="$t('users.create_edit.upload_trust_level')"
				/>
			</FormRow>
			<template v-if="is_se_enabled || is_se_preview_enabled">
				<FormRow for="has_quota" inline needs-se :label="$t('users.create_edit.quota')">
					<USwitch id="has_quota" v-model="has_quota" />
				</FormRow>
				<FormRow v-if="has_quota" for="quotaKb" :label="$t('users.create_edit.quota_kb')">
					<UInputNumber
						id="quotaKb"
						:model-value="Number(quota_kb)"
						:min="0"
						class="w-full"
						@update:model-value="(v) => typeof v === 'number' && Number.isFinite(v) && (quota_kb = String(v))"
					/>
				</FormRow>
			</template>
			<FormRow
				v-if="canEditServerPath"
				for="serverPath"
				below
				:label="$t('users.create_edit.server_path')"
				:hint="$t('users.create_edit.server_path_hint')"
				:error="serverPathError"
			>
				<UInput id="serverPath" v-model="server_path" class="w-full font-mono" placeholder="/srv/import/username" />
			</FormRow>
		</SettingsCard>

		<SettingsCard v-if="is_se_enabled" icon="lucide:notebook-pen" :title="$t('users.create_edit.note')">
			<UTextarea id="note" v-model="note" class="w-full p-4" :rows="2" autoresize :aria-label="$t('users.create_edit.note')" />
		</SettingsCard>
	</DialogFrame>
</template>
<script setup lang="ts">
import { computed, Ref, ref, watch } from "vue";
import { useAppToast } from "@/v8/composables/useAppToast";
import InputPassword from "@/v8/components/forms/basic/InputPassword.vue";
import UserManagementService from "@/services/user-management-service";
import { useLycheeStateStore } from "@/stores/LycheeState";
import { storeToRefs } from "pinia";
import DialogFrame from "@/v8/components/settings/structured/DialogFrame.vue";
import FormRow from "@/v8/components/settings/structured/FormRow.vue";
import RadioChoice from "@/v8/components/settings/structured/RadioChoice.vue";
import SettingsCard from "@/v8/components/settings/structured/SettingsCard.vue";
import UsersService from "@/services/users-service";
import { useGlobalRights } from "@/composables/useGlobalRights";
import { trans } from "laravel-vue-i18n";

const lycheeStore = useLycheeStateStore();
const { is_se_preview_enabled, is_se_enabled } = storeToRefs(lycheeStore);

type TrustLevelOption = { value: App.Enum.UserUploadTrustLevel; label: string };

const trustLevelOptions = computed<TrustLevelOption[]>(() => {
	if (is_se_enabled.value || is_se_preview_enabled.value) {
		return [
			{ value: "trusted", label: trans("users.create_edit.trust_level_options.trusted") },
			{ value: "trust_but_verify", label: trans("users.create_edit.trust_level_options.trust_but_verify") },
			{ value: "monitor", label: trans("users.create_edit.trust_level_options.monitor") },
			{ value: "check", label: trans("users.create_edit.trust_level_options.check") },
		];
	} else {
		return [
			{ value: "trusted", label: trans("users.create_edit.trust_level_options.trusted") },
			{ value: "check", label: trans("users.create_edit.trust_level_options.check") },
		];
	}
});

const visible = defineModel("visible") as Ref<boolean>;
const props = defineProps<{
	user: App.Http.Resources.Models.UserManagementResource | undefined;
	isEdit: boolean;
}>();

const id = ref<number | undefined>(props.user?.id);
const username = ref<string | undefined>(props.user?.username);
const note = ref<string | undefined>(props.user?.note ?? undefined);
const password = ref<string | undefined>(undefined);
const may_edit_own_settings = ref(props.user?.may_edit_own_settings ?? false);
const may_administrate = ref(props.user?.may_administrate ?? false);
const may_upload = ref(props.user?.may_upload ?? false);
const may_share = ref(props.user?.may_share ?? false);
const may_edit = ref(props.user?.may_edit ?? false);
const may_use_mcp = ref(props.user?.may_use_mcp ?? false);

// Upload implies share and edit (Feature 118, FR-118-22): while upload is ticked both
// show ticked and locked; unticking upload shows their own values again.
const shareRights = computed<boolean>({
	get: () => may_upload.value || may_share.value,
	set: (v) => {
		may_share.value = v;
	},
});
const contentRights = computed<boolean>({
	get: () => may_upload.value || may_edit.value,
	set: (v) => {
		may_edit.value = v;
	},
});
const has_quota = ref(props.user?.quota_kb !== undefined && props.user?.quota_kb !== null);
const quota_kb = ref(props.user?.quota_kb?.toString() ?? "0");
const upload_trust_level = ref<App.Enum.UserUploadTrustLevel>(props.user?.upload_trust_level ?? "trusted");
const { rights } = useGlobalRights();
const server_path = ref<string>(props.user?.server_path ?? "");
const serverPathError = ref<string | undefined>(undefined);

// Only the server owner may change the path (FR-115-19): the field is hidden for anyone else.
const canEditServerPath = computed(() => rights.value?.user_management.can_edit_server_path ?? false);

// Always sent. Empty field = import from server disabled.
// Other admins send `null`, ignored by the server: a stale stored path cannot fail their save.
function serverPathPayload(): string | null {
	const value = server_path.value.trim();
	return !canEditServerPath.value || value === "" ? null : value;
}

function onSaveError(e: { response: { status: number; data: { message: string; errors?: Record<string, string[]> } } }) {
	serverPathError.value = e.response.status === 422 ? e.response.data.errors?.server_path?.[0] : undefined;
	toast.add({ severity: "error", summary: trans("toasts.error"), detail: e.response.data.message, life: 3000 });
}

const trustLevel = computed<string | undefined>({
	get: () => upload_trust_level.value,
	set: (v) => {
		upload_trust_level.value = v as App.Enum.UserUploadTrustLevel;
	},
});

const toast = useAppToast();
const emits = defineEmits<{
	refresh: [];
}>();

function createUser() {
	if (username.value === undefined || password.value === undefined) {
		return;
	}

	UserManagementService.create({
		username: username.value,
		password: password.value,
		may_edit_own_settings: may_edit_own_settings.value,
		may_administrate: may_administrate.value,
		may_upload: may_upload.value,
		may_share: may_share.value,
		may_edit: may_edit.value,
		may_use_mcp: may_use_mcp.value,
		upload_trust_level: upload_trust_level.value,
		has_quota: is_se_enabled ? has_quota.value : undefined,
		quota_kb: is_se_enabled ? parseInt(quota_kb.value) : undefined,
		note: is_se_enabled ? note.value : undefined,
		server_path: serverPathPayload(),
	})
		.then(() => {
			visible.value = false;
			toast.add({ severity: "success", summary: trans("toasts.success"), detail: trans("users.user_created"), life: 3000 });
			emits("refresh");

			// Clear user count as it is cachable.
			UsersService.clearCount();
		})
		.catch(onSaveError);
}

function editUser() {
	if (username.value === undefined || id.value === undefined) {
		return;
	}

	UserManagementService.edit({
		id: id.value,
		username: username.value,
		password: password.value,
		may_edit_own_settings: may_edit_own_settings.value,
		may_administrate: may_administrate.value,
		may_upload: may_upload.value,
		may_share: may_share.value,
		may_edit: may_edit.value,
		may_use_mcp: may_use_mcp.value,
		upload_trust_level: upload_trust_level.value,
		has_quota: is_se_enabled ? has_quota.value : undefined,
		quota_kb: is_se_enabled ? parseInt(quota_kb.value) : undefined,
		note: is_se_enabled ? note.value : undefined,
		server_path: serverPathPayload(),
	})
		.then(() => {
			visible.value = false;
			toast.add({ severity: "success", summary: trans("users.change_saved"), detail: trans("users.user_updated"), life: 3000 });
			emits("refresh");
		})
		.catch(onSaveError);
}

// Every opening starts from the stored values, whatever was typed before without saving.
watch([visible, () => props.user], ([isOpen, user]) => {
	if (!isOpen) {
		return;
	}
	id.value = user?.id;
	username.value = user?.username;
	password.value = undefined;
	note.value = user?.note ?? undefined;
	may_edit_own_settings.value = user?.may_edit_own_settings ?? false;
	may_administrate.value = user?.may_administrate ?? false;
	may_upload.value = user?.may_upload ?? false;
	may_share.value = user?.may_share ?? false;
	may_edit.value = user?.may_edit ?? false;
	may_use_mcp.value = user?.may_use_mcp ?? false;
	has_quota.value = user?.quota_kb !== undefined && user?.quota_kb !== null;
	quota_kb.value = user?.quota_kb?.toString() ?? "0";
	upload_trust_level.value = user?.upload_trust_level ?? "trusted";
	server_path.value = user?.server_path ?? "";
	serverPathError.value = undefined;
});
</script>
