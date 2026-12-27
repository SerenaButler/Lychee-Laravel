<template>
	<SettingsCard icon="lucide:sliders-horizontal" :title="$t('diagnostics.configuration')">
		<DiagnosticsList v-if="configs" :lines="configs" />
		<p v-else class="px-4 py-4 text-muted sm:px-5">{{ $t("diagnostics.loading") }}</p>
	</SettingsCard>
</template>
<script setup lang="ts">
import { ref } from "vue";
import DiagnosticsList from "@/v8/components/diagnostics/DiagnosticsList.vue";
import SettingsCard from "@/v8/components/settings/structured/SettingsCard.vue";
import DiagnosticsService from "@/services/diagnostics-service";

const configs = ref<string[] | undefined>(undefined);

const emits = defineEmits<{
	loaded: [data: string[]];
}>();

function load() {
	DiagnosticsService.config().then((response) => {
		configs.value = response.data;
		emits("loaded", response.data);
	});
}

load();
</script>
