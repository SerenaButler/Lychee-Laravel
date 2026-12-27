<template>
	<InviteUser v-model:visible="isInviteUserVisible" />
	<CreateEditUser v-model:visible="isCreateUserVisible" class="mt-10" :user="selectedUser" :is-edit="isEdit" @refresh="load" />
	<UHeader :toggle="false">
		<template #left>
			<OpenLeftMenu />
		</template>
		{{ $t("users.title") }}
		<template #right><SettingsLookSwitch v-model="look" @edit="router.push({ name: 'settings', params: { tab: 'look' } })" /></template>
	</UHeader>

	<div v-bind="lookAttributes" class="settings-page flex min-h-[calc(100dvh-var(--ui-header-height))] justify-center bg-muted">
		<div class="w-full max-w-5xl p-4 pb-10">
			<div class="mb-4 flex flex-wrap items-center justify-between gap-4">
				<p class="min-w-64 flex-1 text-toned">{{ $t("users.description") }}</p>
				<div class="flex flex-wrap gap-2">
					<UButton
						size="lg"
						color="neutral"
						variant="outline"
						icon="lucide:mail-plus"
						:label="$t('users.invite.button')"
						@click="inviteUser"
					/>
					<UButton size="lg" color="primary" variant="solid" icon="lucide:user-plus" :label="$t('users.create')" @click="createUser" />
				</div>
			</div>

			<div v-if="isLoadingUsers && users.length === 0" class="flex justify-center py-12">
				<LycheeLoadingIcon fast class="text-3xl" />
			</div>
			<ul v-else class="flex flex-col gap-4">
				<!-- `content-visibility` leaves out the rendering of users off screen, for installations with very many of them. -->
				<li v-for="user in users" :key="user.id" class="[contain-intrinsic-size:auto_9rem] [content-visibility:auto]">
					<SettingsCard icon="lucide:user" :title="user.username">
						<template #badge>
							<UBadge
								class="shrink-0"
								v-if="user.may_administrate"
								:color="user.is_owner ? 'primary' : 'neutral'"
								:variant="user.is_owner ? 'solid' : 'outline'"
								icon="lucide:crown"
							>
								{{ $t(user.is_owner ? "users.line.owner" : "users.line.admin") }}
							</UBadge>
						</template>
						<template #actions>
							<UButton
								color="neutral"
								variant="outline"
								icon="lucide:user-pen"
								:disabled="user.is_owner"
								:label="$t('users.line.edit')"
								:aria-label="$t('users.line.edit')"
								:ui="{ label: 'max-sm:hidden' }"
								@click="editUser(user.id)"
							/>
							<UButton
								color="error"
								variant="outline"
								icon="lucide:user-minus"
								:disabled="user.is_owner"
								:label="$t('users.line.delete')"
								:aria-label="$t('users.line.delete')"
								:ui="{ label: 'max-sm:hidden' }"
								@click="deleteUser(user)"
							/>
						</template>
						<ul class="grid grid-cols-2 gap-x-4 gap-y-3 px-4 py-4 text-sm sm:grid-cols-3 sm:px-5 lg:grid-cols-5">
							<li
								v-for="right in RIGHTS"
								:key="right.key"
								:title="$t(right.hint)"
								class="flex items-center gap-2"
								:class="user[right.key] ? 'text-highlighted' : 'text-muted'"
							>
								<UIcon
									:name="user[right.key] ? 'lucide:circle-check' : 'lucide:circle-minus'"
									class="size-4.5 shrink-0"
									:class="user[right.key] ? 'text-success' : 'text-dimmed'"
								/>
								<span>{{ $t(right.label) }}</span>
							</li>
						</ul>
						<div class="flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-default px-4 py-3 text-sm sm:px-5">
							<span class="flex items-center gap-2" :title="trustLevelInfo(user.upload_trust_level).text">
								<UIcon name="lucide:shield" class="size-4.5 shrink-0" :class="trustLevelInfo(user.upload_trust_level).class" />
								<span class="text-muted">{{ $t("users.create_edit.upload_trust_level") }}</span>
								<span class="font-medium text-highlighted">{{
									$t(`users.create_edit.trust_level_options.${user.upload_trust_level}`)
								}}</span>
							</span>
							<span v-if="user.space !== null || user.quota_kb !== null" class="flex min-w-60 flex-1 items-center gap-3">
								<UIcon name="lucide:hard-drive" class="size-4.5 shrink-0 text-muted" />
								<UProgress :model-value="spaceRatio(user)" :color="meterColor(user)" class="flex-1" />
								<span dir="ltr" class="whitespace-nowrap text-highlighted">{{ formattedSpace(user) }}</span>
							</span>
						</div>
					</SettingsCard>
				</li>
			</ul>
		</div>
	</div>
</template>
<script setup lang="ts">
import { ref } from "vue";
import { useRouter } from "vue-router";
import CreateEditUser from "@/v8/components/forms/users/CreateEditUser.vue";
import OpenLeftMenu from "@/v8/components/headers/OpenLeftMenu.vue";
import UserManagementService from "@/services/user-management-service";
import UsersService from "@/services/users-service";
import { useLycheeStateStore } from "@/stores/LycheeState";
import { trans } from "laravel-vue-i18n";
import LycheeLoadingIcon from "@/v8/components/LycheeLoadingIcon.vue";
import SettingsLookSwitch from "@/v8/components/settings/SettingsLookSwitch.vue";
import SettingsCard from "@/v8/components/settings/structured/SettingsCard.vue";
import InviteUser from "@/v8/components/modals/InviteUser.vue";
import { useAppToast } from "@/v8/composables/useAppToast";
import { useConfirmDialog } from "@/v8/composables/useConfirmDialog";
import { useSettingsLook } from "@/v8/composables/settings/useSettingsLook";
import { useSizeVariantStats } from "@/v8/composables/useSizeVariantStats";

type User = App.Http.Resources.Models.UserManagementResource;

/** What a user may do, with the full explanation as tooltip. */
const RIGHTS = [
	{ key: "may_upload", label: "users.rights.upload", hint: "users.upload_rights" },
	{ key: "may_share", label: "users.rights.share", hint: "users.share_rights" },
	{ key: "may_edit", label: "users.rights.edit", hint: "users.content_rights" },
	{ key: "may_use_mcp", label: "users.rights.mcp", hint: "users.mcp_rights" },
	{ key: "may_edit_own_settings", label: "users.rights.profile", hint: "users.edit_rights" },
] as const;

const router = useRouter();
const { look, lookAttributes } = useSettingsLook();
const { sizeToUnit } = useSizeVariantStats();

const lycheeStore = useLycheeStateStore();
lycheeStore.load();

const users = ref<User[]>([]);
const isLoadingUsers = ref(true);
const isCreateUserVisible = ref(false);
const isInviteUserVisible = ref(false);
const totalUsedSpace = ref(0);

const toast = useAppToast();
const { confirm } = useConfirmDialog();

const selectedUser = ref<User | undefined>(undefined);
const isEdit = ref(false);

function spaceRatio(user: User): number {
	if (user.quota_kb !== null) {
		return ((user.space ?? 0) * 100) / (user.quota_kb * 1024);
	}
	return ((user.space ?? 0) * 100) / (totalUsedSpace.value || 1);
}

function formattedSpace(user: User): string {
	if (user.quota_kb !== null) {
		return `${sizeToUnit(user.space ?? 0)} / ${sizeToUnit(user.quota_kb * 1024)}`;
	}
	return user.space !== null ? sizeToUnit(user.space) : "";
}

function meterColor(user: User): "error" | "warning" | "success" | "primary" {
	const ratio = spaceRatio(user);
	if (user.quota_kb !== null) {
		if (ratio > 90) {
			return "error";
		}
		return ratio > 80 ? "warning" : "success";
	}
	return ratio > 90 ? "error" : "primary";
}

function trustLevelInfo(level: string): { text: string; class: string } {
	const map: Record<string, { text: string; class: string }> = {
		trusted: { text: trans("users.create_edit.upload_trust_level_trusted"), class: "text-success" },
		trust_but_verify: { text: trans("users.create_edit.upload_trust_level_trust_but_verify"), class: "text-blue-500" },
		monitor: { text: trans("users.create_edit.upload_trust_level_monitor"), class: "text-yellow-500" },
	};
	return map[level] ?? { text: trans("users.create_edit.upload_trust_level_check"), class: "text-error" };
}

function load() {
	isLoadingUsers.value = true;
	UserManagementService.get()
		.then((response) => {
			users.value = response.data;
			totalUsedSpace.value = response.data.reduce((acc, user) => acc + (user.space ?? 0), 0);
		})
		.catch((e) => {
			toast.add({ severity: "error", summary: trans("toasts.error"), detail: e.response?.data?.message, life: 3000 });
		})
		.finally(() => {
			isLoadingUsers.value = false;
		});
}

function inviteUser() {
	isInviteUserVisible.value = true;
}

/** Deleting a user cannot be undone, and their albums and photos move to the admin deleting them. */
function deleteUser(user: User) {
	confirm({
		title: trans("users.confirm_delete.header"),
		message: trans("users.confirm_delete.message", { username: user.username }),
		acceptLabel: trans("dialogs.button.delete"),
		rejectLabel: trans("dialogs.button.cancel"),
		severity: "danger",
	}).then((confirmed) => {
		if (!confirmed) {
			return;
		}
		UserManagementService.delete({ id: user.id }).then(() => {
			toast.add({ severity: "success", summary: trans("toasts.success"), detail: trans("users.user_deleted") });

			// Clear user count as it is cachable.
			UsersService.clearCount();

			load();
		});
	});
}

function editUser(id: number) {
	selectedUser.value = users.value.find((user) => user.id === id);
	isEdit.value = true;
	isCreateUserVisible.value = true;
}

function createUser() {
	selectedUser.value = undefined;
	isEdit.value = false;
	isCreateUserVisible.value = true;
}

load();
</script>
