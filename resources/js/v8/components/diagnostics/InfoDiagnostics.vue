<template>
	<SettingsCard icon="lucide:info" :title="$t('diagnostics.info')">
		<DiagnosticsList v-if="infos" :lines="infos" />
		<p v-else class="px-4 py-4 text-muted sm:px-5">{{ $t("diagnostics.loading") }}</p>
	</SettingsCard>
</template>
<script setup lang="ts">
import { ref } from "vue";
import DiagnosticsList from "@/v8/components/diagnostics/DiagnosticsList.vue";
import SettingsCard from "@/v8/components/settings/structured/SettingsCard.vue";
import DiagnosticsService from "@/services/diagnostics-service";

const infos = ref<string[] | undefined>(undefined);
const emits = defineEmits<{
	loaded: [data: string[]];
}>();

function load() {
	DiagnosticsService.info().then((response) => {
		infos.value = response.data;
		emits("loaded", response.data);
	});
}

load();
</script>
