<template>
	<UHeader :toggle="false">
		<template #left>
			<OpenLeftMenu />
		</template>
		{{ props.title }}
		<template #right>
			<slot name="header" />
			<!-- "Custom" opens the settings page, so the choice is for those who may see that page. -->
			<SettingsLookSwitch v-if="rights?.settings.can_edit" v-model="look" @edit="router.push({ name: 'settings', params: { tab: 'look' } })" />
		</template>
	</UHeader>
	<div
		v-bind="lookAttributes"
		class="settings-page flex min-h-[calc(100dvh-var(--ui-header-height))] justify-center bg-muted ps-[calc(100vw-100%)]"
	>
		<div class="flex w-full min-w-0 max-w-[88rem] flex-col gap-4 p-4 pb-10">
			<p v-if="props.description" class="max-w-prose text-toned">{{ props.description }}</p>
			<slot />
		</div>
	</div>
</template>
<script setup lang="ts">
import { useRouter } from "vue-router";
import OpenLeftMenu from "@/v8/components/headers/OpenLeftMenu.vue";
import SettingsLookSwitch from "@/v8/components/settings/SettingsLookSwitch.vue";
import { useGlobalRights } from "@/composables/useGlobalRights";
import { useSettingsLook } from "@/v8/composables/settings/useSettingsLook";

/** Admin page in the style of the settings page: header with the colour look, content as wide as the settings page. */
const props = defineProps<{ title: string; description?: string }>();

const router = useRouter();
const { rights } = useGlobalRights();
const { look, lookAttributes } = useSettingsLook();
</script>
