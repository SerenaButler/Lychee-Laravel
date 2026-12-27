<template>
	<dl class="divide-y divide-default text-sm" dir="ltr">
		<div v-for="(line, i) in lines" :key="i" class="flex flex-col gap-x-6 px-4 py-2 sm:flex-row sm:px-5">
			<dt class="shrink-0 font-medium break-words text-highlighted" :class="{ 'sm:w-80': line.value !== undefined }">{{ line.key }}</dt>
			<dd v-if="line.value !== undefined" class="min-w-0 flex-1 font-mono break-words text-toned">{{ line.value }}</dd>
		</div>
	</dl>
</template>
<script setup lang="ts">
import { computed } from "vue";
import { parseDiagnosticsLine } from "@/v8/utils/diagnosticsLine";

/** The text lines of the diagnostics as name and value. */
const props = defineProps<{ lines: readonly string[] }>();

const lines = computed(() => props.lines.filter((l) => l.trim() !== "").map(parseDiagnosticsLine));
</script>
