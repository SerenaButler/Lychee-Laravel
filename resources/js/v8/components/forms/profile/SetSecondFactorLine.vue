<template>
	<div class="flex flex-wrap items-center gap-2 border-t border-default px-4 py-3 sm:px-5">
		<div class="min-w-48 flex-1">
			<UInput v-model="alias" class="w-full" :aria-label="$t('profile.u2f.alias')" :color="isInvalid ? 'error' : undefined" />
			<p class="mt-1 text-[0.8125rem]/5" :class="isInvalid ? 'text-error' : 'text-muted'">
				{{ isInvalid ? $t("profile.u2f.5_chars") : formattedCreatedAt }}
			</p>
		</div>
		<UButton v-if="isModified" color="primary" variant="solid" icon="lucide:save" class="self-start" :disabled="isInvalid" @click="saveU2F">
			{{ $t("dialogs.button.save") }}
		</UButton>
		<UButton v-else color="error" variant="outline" icon="lucide:trash" class="self-start" @click="deleteU2F">{{
			$t("dialogs.button.delete")
		}}</UButton>
	</div>
</template>

<script setup lang="ts">
import WebAuthnService from "@/services/webauthn-service";
import { useAppToast } from "@/v8/composables/useAppToast";
import { watch } from "vue";
import { computed, ref } from "vue";
import { trans } from "laravel-vue-i18n";

const props = defineProps<{
	u2f: App.Http.Resources.Models.WebAuthnResource;
}>();

const toast = useAppToast();

const u2f = ref(props.u2f);
const id = ref(props.u2f.id);
const alias = ref(props.u2f.alias ?? "");
const created_at = ref(props.u2f.created_at);
const isModified = computed(() => alias.value !== (u2f.value.alias ?? ""));
const isInvalid = computed(() => isModified.value && alias.value.length < 5);

const formattedCreatedAt = computed(() => {
	const date = created_at.value.slice(0, 10).split("-");
	const time = created_at.value.slice(11, 16).split(":");
	return `${date[2]}/${date[1]}/${date[0]} ${time[0]}h${time[1]}`;
});

const emits = defineEmits<{
	delete: [id: string];
}>();

function saveU2F() {
	WebAuthnService.edit(id.value, alias.value).then(() => {
		u2f.value.alias = alias.value;
		toast.add({ severity: "success", summary: trans("toasts.success"), detail: trans("profile.u2f.credential_updated"), life: 3000 });
	});
}

function deleteU2F() {
	emits("delete", id.value);
}

watch(
	() => props.u2f,
	(newU2f: App.Http.Resources.Models.WebAuthnResource, _oldU2F) => {
		id.value = newU2f.id;
		alias.value = newU2f.alias ?? "";
	},
);
</script>
