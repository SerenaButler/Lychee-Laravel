<template>
	<div class="flex w-full flex-wrap items-start gap-3 sm:w-auto">
		<UBadge class="mt-1" size="lg" :color="isSet ? 'success' : 'neutral'" variant="soft">
			{{ isSet ? $t("settings.password_field.set") : $t("settings.password_field.not_set") }}
		</UBadge>
		<div class="flex min-w-0 flex-1 flex-col sm:w-60 sm:flex-none gap-2">
			<InputPassword
				:id="props.id"
				:model-value="props.value"
				autocomplete="new-password"
				:has-check="props.value !== ''"
				:placeholder="$t('settings.password_field.placeholder')"
				@update:model-value="(v) => (v ? emits('update', v) : emits('reset'))"
			/>
		</div>
		<UButton v-if="isSet" color="neutral" variant="outline" @click="emits('clear')">{{ $t("settings.password_field.clear") }}</UButton>
	</div>
</template>
<script setup lang="ts">
import { computed } from "vue";
import InputPassword from "@/v8/components/forms/basic/InputPassword.vue";

/** The stored password never reaches the browser: `isStored` tells that there is one, `pending` that `value` is an unsaved change. */
const props = defineProps<{ id: string; value: string; isStored: boolean; pending: boolean }>();
/** Emptying the field drops the change; only "clear" removes the password. */
const emits = defineEmits<{ update: [value: string]; reset: []; clear: [] }>();

const isSet = computed(() => props.isStored && !(props.pending && props.value === ""));
</script>
