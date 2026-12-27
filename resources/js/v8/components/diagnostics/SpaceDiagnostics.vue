<template>
	<SettingsCard icon="lucide:hard-drive" :title="$t('diagnostics.space')">
		<DiagnosticsList v-if="space" :lines="space" />
		<div v-else class="px-4 py-4 text-muted sm:px-5">
			<UButton v-if="!requested" variant="outline" color="neutral" size="lg" icon="lucide:refresh-cw" @click="load">{{
				$t("diagnostics.load_space")
			}}</UButton>
			<template v-else>{{ $t("diagnostics.loading") }}</template>
		</div>
	</SettingsCard>
</template>
<script setup lang="ts">
import { ref } from "vue";
import DiagnosticsList from "@/v8/components/diagnostics/DiagnosticsList.vue";
import SettingsCard from "@/v8/components/settings/structured/SettingsCard.vue";
import DiagnosticsService from "@/services/diagnostics-service";

const requested = ref(false);
const space = ref<string[] | undefined>(undefined);

function load() {
	requested.value = true;
	DiagnosticsService.space().then((response) => {
		space.value = response.data;
	});
}
</script>
