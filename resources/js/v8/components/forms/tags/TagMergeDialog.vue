<template>
	<ConfirmFrame
		v-model:open="visible"
		icon="lucide:shrink"
		color="error"
		:title="$t('tags.merge')"
		:action="$t('tags.merge')"
		:message="sprintf($t('tags.merge_confirm'), selected.name, into.name)"
		:warning="$t('tags.merge_warning')"
		@submit="execute"
	/>
</template>

<script setup lang="ts">
import ConfirmFrame from "@/v8/components/settings/structured/ConfirmFrame.vue";
import { sprintf } from "@/utils/sprintf";
import AlbumService from "@/services/album-service";
import { useAppToast } from "@/v8/composables/useAppToast";
import { trans } from "laravel-vue-i18n";
import TagsService from "@/services/tags-service";
import { ref, watch } from "vue";

const props = defineProps<{
	selected: App.Http.Resources.Tags.TagResource;
	into: App.Http.Resources.Tags.TagResource;
}>();

const visible = defineModel<boolean>("visible", { default: false });

const emits = defineEmits<{
	merged: [];
}>();

const toast = useAppToast();
const selected = ref<App.Http.Resources.Tags.TagResource>(props.selected);
const into = ref<App.Http.Resources.Tags.TagResource>(props.into);

function execute() {
	TagsService.merge(selected.value.id, into.value.id).then(() => {
		visible.value = false;
		toast.add({ severity: "success", summary: trans("toasts.success"), detail: trans("tags.merged"), life: 3000 });
		AlbumService.clearCache();
		emits("merged");
	});
}

watch(
	() => [props.selected, props.into],
	([newSelected, newInto]) => {
		selected.value = newSelected;
		into.value = newInto;
	},
);
</script>
