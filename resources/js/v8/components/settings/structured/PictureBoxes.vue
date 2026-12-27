<template>
	<div class="relative overflow-hidden" aria-hidden="true">
		<div
			v-for="(b, i) in props.boxes"
			:key="i"
			class="absolute rounded-xs"
			:class="TONES[b.tone]"
			:style="{ insetInlineStart: `${b.left}%`, top: `${b.top}%`, width: `${b.width}%`, height: `${b.height}%` }"
		/>
	</div>
</template>
<script lang="ts">
import type { PictureTone } from "@/v8/utils/settingsPictures";

export const TONES: Readonly<Record<PictureTone, string>> = {
	meadow: "bg-linear-to-b from-[#8ec9ee] from-58% to-[#3f7f63] to-58%",
	sunset: "bg-linear-to-b from-[#f7c989] from-55% to-[#9a5b3f] to-55%",
	sea: "bg-linear-to-b from-[#b9d3ea] from-48% to-[#2f6690] to-48%",
	text: "bg-white",
	accent: "bg-primary",
	frame: "bg-accented",
};
</script>
<script setup lang="ts">
import type { PictureBox } from "@/v8/utils/settingsPictures";

const props = defineProps<{ boxes: readonly PictureBox[] }>();
</script>
