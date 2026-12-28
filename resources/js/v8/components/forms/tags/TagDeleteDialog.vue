<template>
	<ConfirmFrame
		v-model:open="visible"
		icon="lucide:trash"
		color="error"
		:title="$t('tags.delete')"
		:action="$t('tags.delete')"
		:message="confirmMessage"
		:warning="$t('tags.delete_warning')"
		@submit="execute"
	/>
</template>

<script setup lang="ts">
import ConfirmFrame from "@/v8/components/settings/structured/ConfirmFrame.vue";
import { sprintf } from "@/utils/sprintf";
import { trans } from "laravel-vue-i18n";
import { useAppToast } from "@/v8/composables/useAppToast";
import TagsService from "@/services/tags-service";
import AlbumService from "@/services/album-service";
import { computed, ref, watch } from "vue";

const toast = useAppToast();
const props = defineProps<{
	tags: App.Http.Resources.Tags.TagResource[];
}>();

const visible = defineModel<boolean>("visible", { default: false });
const emits = defineEmits<{
	deleted: [];
}>();

const tags = ref<App.Http.Resources.Tags.TagResource[]>(props.tags);

const confirmMessage = computed(() =>
	tags.value.length === 1
		? sprintf(trans("tags.delete_confirm"), tags.value[0].name)
		: sprintf(trans("tags.delete_confirm_multiple"), tags.value.length),
);

function execute() {
	visible.value = false;
	TagsService.delete(tags.value.map((tag) => tag.id))
		.then(() => {
			toast.add({ severity: "success", summary: trans("toasts.success"), detail: trans("tags.deleted"), life: 3000 });
			AlbumService.clearCache();
			emits("deleted");
		})
		.catch((err) => {
			console.error("Error deleting tags:", err);
			toast.add({
				severity: "error",
				summary: trans("toasts.error"),
				detail: trans("tags.delete_error", { error: (err as Error).message || trans("tags.unknown_error") }),
				life: 3000,
			});
		});
}

watch(
	() => props.tags,
	(newTags) => {
		tags.value = newTags;
	},
);
</script>
