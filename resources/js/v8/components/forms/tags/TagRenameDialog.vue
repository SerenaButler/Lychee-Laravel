<template>
	<DialogFrame
		v-model:open="visible"
		narrow
		icon="lucide:pencil"
		:title="$t('tags.rename_tag')"
		:action="$t('tags.rename')"
		:disabled="!name"
		@submit="execute"
	>
		<SettingsCard>
			<FormRow for="title" below :label="$t('tags.column_name')">
				<UInput id="title" v-model="name" size="lg" class="w-full" @keydown.enter="execute" />
			</FormRow>
		</SettingsCard>
	</DialogFrame>
</template>

<script setup lang="ts">
import DialogFrame from "@/v8/components/settings/structured/DialogFrame.vue";
import FormRow from "@/v8/components/settings/structured/FormRow.vue";
import SettingsCard from "@/v8/components/settings/structured/SettingsCard.vue";
import { ref, watch } from "vue";
import AlbumService from "@/services/album-service";
import { useAppToast } from "@/v8/composables/useAppToast";
import { trans } from "laravel-vue-i18n";
import TagsService from "@/services/tags-service";

const props = defineProps<{
	tag: App.Http.Resources.Tags.TagResource;
}>();

const toast = useAppToast();
const visible = defineModel<boolean>("visible", { default: false });
const emits = defineEmits<{
	updated: [];
}>();

const tag = ref<App.Http.Resources.Tags.TagResource>(props.tag);
const name = ref<string | undefined>(props.tag.name);

function execute() {
	if (!name.value) {
		return;
	}

	TagsService.rename(tag.value.id, name.value).then(() => {
		visible.value = false;
		toast.add({ severity: "success", summary: trans("toasts.success"), detail: trans("tags.renamed"), life: 3000 });
		AlbumService.clearCache();
		emits("updated");
	});
}

watch(
	() => props.tag,
	(newTag) => {
		tag.value = newTag;
		name.value = newTag.name;
	},
);
</script>
