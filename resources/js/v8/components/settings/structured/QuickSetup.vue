<template>
	<section class="overflow-hidden rounded-lg border border-primary/40 bg-(--settings-panel)">
		<header class="flex flex-wrap items-center gap-3 settings-banner border-b border-primary/40 px-4 py-3 sm:px-6">
			<UIcon name="lucide:wand-sparkles" class="size-7 text-primary" />
			<h2 class="flex-1 font-semibold sm:text-xl text-highlighted">{{ $t("settings_layout.setup.intro") }}</h2>
			<UButton color="neutral" variant="outline" size="lg" @click="emits('close')">{{ $t("settings_layout.setup.all_settings") }}</UButton>
		</header>

		<nav :aria-label="$t('settings_layout.setup.questions')" class="flex flex-wrap gap-2 border-b border-default bg-elevated px-4 py-3 sm:px-6">
			<UButton
				v-for="(name, i) in stepNames"
				:key="i"
				size="lg"
				class="flex-auto justify-center"
				:color="i <= step ? 'primary' : 'neutral'"
				:variant="i === step ? 'solid' : i < step ? 'subtle' : 'outline'"
				:aria-current="i === step ? 'step' : undefined"
				@click="step = i"
				>{{ name }}</UButton
			>
		</nav>

		<div class="flex flex-col gap-6 p-4 sm:p-6 lg:flex-row lg:items-stretch">
			<div class="flex min-w-0 flex-1 flex-col">
				<template v-if="question">
					<h3 class="text-xl font-semibold text-highlighted">{{ $t(`settings_layout.setup.${question.id}.question`) }}</h3>
					<p class="mt-1 mb-5 max-w-prose text-muted">{{ $t(`settings_layout.setup.${question.id}.hint`) }}</p>
					<PictureChoice
						:key="question.id"
						large
						:name="`setup-${question.id}`"
						:label="$t(`settings_layout.setup.${question.id}.question`)"
						:choices="choices"
						:model-value="selected"
						@update:model-value="(v) => v !== undefined && (answers[question!.id] = v)"
					/>
				</template>
				<template v-else>
					<h3 class="text-xl font-semibold text-highlighted">
						{{
							changes.length > 0
								? $t("settings_layout.setup.changes", { count: String(changes.length) })
								: $t("settings_layout.setup.no_changes")
						}}
					</h3>
					<p class="mt-1 mb-5 max-w-prose text-muted">
						{{ changes.length > 0 ? $t("settings_layout.setup.changes_text") : $t("settings_layout.setup.no_changes_text") }}
					</p>
					<ul v-if="changes.length > 0" class="divide-y divide-default rounded-lg border border-accented bg-default">
						<li v-for="change in changes" :key="change.key" class="px-4 py-3">
							<span class="block font-medium text-highlighted" v-html="docOf(change.key)" />
							<span class="flex flex-wrap items-center gap-2 text-sm">
								<span class="text-muted">{{ labelOf(change.key, props.valueOf(change.key)) }}</span>
								<UIcon name="lucide:arrow-right" class="size-4 text-muted rtl:rotate-180" />
								<span class="font-semibold text-highlighted">{{ labelOf(change.key, change.value) }}</span>
							</span>
						</li>
					</ul>
				</template>

				<div class="mt-auto flex flex-wrap items-center gap-3 pt-6">
					<UButton v-if="step > 0" color="neutral" variant="outline" size="lg" @click="step--">{{
						$t("settings_layout.setup.back")
					}}</UButton>
					<span class="flex-1" />
					<template v-if="question">
						<UButton color="neutral" variant="outline" size="lg" @click="skip">{{ $t("settings_layout.setup.skip") }}</UButton>
						<UButton color="primary" size="lg" class="min-w-28 justify-center" @click="step++">{{
							$t("settings_layout.setup.next")
						}}</UButton>
					</template>
					<UButton
						v-else-if="changes.length > 0"
						color="primary"
						size="lg"
						class="min-w-28 justify-center"
						@click="emits('apply', changes)"
						>{{ $t("settings_layout.setup.save") }}</UButton
					>
					<UButton v-else color="primary" size="lg" class="min-w-28 justify-center" @click="emits('close')">{{
						$t("settings_layout.setup.done")
					}}</UButton>
				</div>
			</div>
			<SettingsPreview
				:configs="props.configs"
				:value-of="previewValueOf"
				:active="question?.area"
				class="settings-preview w-full shrink-0 rounded-lg border border-default bg-elevated p-4 lg:w-80"
			/>
		</div>
	</section>
</template>
<script setup lang="ts">
import { computed, ref } from "vue";
import { trans } from "laravel-vue-i18n";
import PictureChoice, { type Choice } from "@/v8/components/settings/structured/PictureChoice.vue";
import SettingsPreview from "@/v8/components/settings/structured/SettingsPreview.vue";
import { useTranslation } from "@/composables/useTranslation";
import { settingOptions } from "@/v8/utils/settingsLayout";
import { SETUP_QUESTIONS, matchingOption, setupChanges } from "@/v8/utils/settingsQuickSetup";

type Change = App.Http.Resources.Editable.EditableConfigResource;

/** Seven questions that set the most visible gallery settings; nothing is saved before the summary is confirmed. */
const props = defineProps<{
	configs: App.Http.Resources.Models.ConfigResource[];
	valueOf: (key: string) => string | undefined;
}>();

const emits = defineEmits<{ close: []; apply: [changes: Change[]] }>();

const { t, tDoc } = useTranslation();

const step = ref(0);
const answers = ref<Record<string, string>>({});

const question = computed(() => SETUP_QUESTIONS[step.value]);
const stepNames = computed(() => [
	...SETUP_QUESTIONS.map((q) => trans(`settings_layout.setup.${q.id}.step`)),
	trans("settings_layout.setup.summary"),
]);
const selected = computed(() =>
	question.value ? (answers.value[question.value.id] ?? matchingOption(question.value, props.valueOf)?.id) : undefined,
);
const choices = computed<Choice[]>(() =>
	(question.value?.options ?? []).map((o) => ({
		id: o.id,
		label: trans(o.label),
		note: trans(o.note),
		boxes: o.boxes,
		captions: o.captions?.(),
		icon: o.icon,
	})),
);

const changes = computed(() => setupChanges(answers.value, props.valueOf));

function previewValueOf(key: string): string | undefined {
	return changes.value.find((c) => c.key === key)?.value ?? props.valueOf(key);
}

function skip(): void {
	if (question.value) {
		delete answers.value[question.value.id];
	}
	step.value++;
}

function docOf(key: string): string {
	const config = props.configs.find((c) => c.key === key);
	return config ? tDoc(config) : key;
}

function labelOf(key: string, value: string | null | undefined): string {
	const config = props.configs.find((c) => c.key === key);
	const option = config ? settingOptions(config)?.find((o) => o.value === value) : undefined;
	return option ? t(option.label, option.value) : (value ?? "");
}
</script>
