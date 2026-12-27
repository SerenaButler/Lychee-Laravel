<template>
	<SettingsCard icon="lucide:stethoscope" :title="$t('diagnostics.self-diagnosis')">
		<p v-if="!errors" class="px-4 py-4 text-muted sm:px-5">{{ $t("diagnostics.loading") }}</p>
		<ul v-else class="divide-y divide-default text-sm" dir="ltr">
			<li v-for="(error, idx) in errors" :key="`error-${idx}`" class="flex items-start gap-3 px-4 py-2.5 sm:gap-4 sm:px-5">
				<span class="w-20 shrink-0">
					<UBadge :color="colorOf(error.type)" :variant="error.type === 'error' ? 'solid' : 'subtle'" class="capitalize">{{
						error.type
					}}</UBadge>
				</span>
				<div class="min-w-0 flex-1 break-words">
					<p class="text-highlighted">{{ error.message }}</p>
					<p v-for="(details, idxx) in error.details" :key="`error-${idx}-${idxx}`" class="text-xs text-muted">{{ details }}</p>
				</div>
			</li>
		</ul>
	</SettingsCard>
</template>
<script setup lang="ts">
import { ref } from "vue";
import SettingsCard from "@/v8/components/settings/structured/SettingsCard.vue";
import DiagnosticsService from "@/services/diagnostics-service";

const errors = ref<App.Http.Resources.Diagnostics.ErrorLine[] | undefined>(undefined);

const emits = defineEmits<{
	loaded: [data: string[]];
}>();

function load() {
	DiagnosticsService.errors().then((response) => {
		errors.value = response.data.errors;
		emits("loaded", toArray(response.data.errors));
	});
}

function colorOf(type: string): "error" | "warning" | "info" | "neutral" {
	return type === "error" || type === "warning" || type === "info" ? type : "neutral";
}

function toArray(data: App.Http.Resources.Diagnostics.ErrorLine[]): string[] {
	const result: string[] = [];

	data.forEach((error) => {
		let prefix = "";
		if (error.type === "error") {
			prefix = "Error:   ";
		} else if (error.type === "warning") {
			prefix = "Warning: ";
		} else if (error.type === "info") {
			prefix = "Info:    ";
		}
		result.push(prefix + error.message);
		error.details.forEach((detail) => {
			result.push("         " + detail);
		});
	});

	return result;
}

load();
</script>
