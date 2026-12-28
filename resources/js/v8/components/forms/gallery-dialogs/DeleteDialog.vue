<template>
	<ConfirmFrame
		v-model:open="visible"
		icon="lucide:trash"
		color="error"
		:title="$t('dialogs.button.delete')"
		:action="$t('dialogs.button.delete')"
		:message="confirmation"
		:warning="$t('dialogs.delete_album.warning')"
		:content="contentProps"
		@submit="execute"
	/>
</template>

<script setup lang="ts">
import ConfirmFrame from "@/v8/components/settings/structured/ConfirmFrame.vue";
import { computed } from "vue";
import PhotoService from "@/services/photo-service";
import AlbumService from "@/services/album-service";
import { trans } from "laravel-vue-i18n";
import { sprintf } from "@/utils/sprintf";
import { useAppToast } from "@/v8/composables/useAppToast";
import { useRouter } from "vue-router";
import { usePhotoRoute } from "@/composables/photo/photoRoute";
import { usePhotoStore } from "@/stores/PhotoState";
import { useAlbumListStore } from "@/stores/AlbumListState";

const toast = useAppToast();
const props = defineProps<{
	photo?: App.Http.Resources.Models.PhotoResource;
	photoIds?: string[];
	album?: App.Http.Resources.Models.ThumbAlbumResource;
	albumIds?: string[];
}>();

const router = useRouter();
const { getParentId } = usePhotoRoute(router);
const photoStore = usePhotoStore();
const albumListStore = useAlbumListStore();

const contentProps = {
	tabindex: -1,
	onOpenAutoFocus: (event: Event) => {
		event.preventDefault();
		(event.currentTarget as HTMLElement | null)?.focus();
	},
};

const visible = defineModel<boolean>("open", { default: false });
const emits = defineEmits<{
	deleted: [];
}>();

const confirmation = computed(() => {
	if (photoStore.isLoaded || props.photo || (props.photoIds && props.photoIds?.length > 0)) {
		return deleteConfirmationPhoto();
	}

	return deleteConfirmationAlbum();
});

function deleteConfirmationPhoto() {
	if (photoStore.isLoaded) {
		return sprintf(trans("dialogs.photo_delete.confirm"), photoStore!.photo!.title);
	}
	if (props.photo) {
		return sprintf(trans("dialogs.photo_delete.confirm"), props.photo.title);
	}
	return sprintf(trans("dialogs.photo_delete.confirm_multiple"), props.photoIds?.length);
}

function deleteConfirmationAlbum() {
	if (props.album) {
		return sprintf(trans("dialogs.delete_album.confirmation"), props.album.title);
	}
	return sprintf(trans("dialogs.delete_album.confirmation_multiple"), props.albumIds?.length);
}

function execute() {
	visible.value = false;

	if (photoStore.isLoaded || props.photo || (props.photoIds && props.photoIds?.length > 0)) {
		return executeDeletePhoto();
	}

	return executeDeleteAlbum();
}

function executeDeleteAlbum() {
	let albumDeletedIds = [];
	if (props.album) {
		albumDeletedIds.push(props.album.id);
	} else {
		albumDeletedIds = props.albumIds as string[];
	}

	AlbumService.delete(albumDeletedIds).then(() => {
		if (getParentId() === undefined) {
			AlbumService.clearAlbums();
		} else {
			AlbumService.clearCache(getParentId());
		}
		albumListStore.invalidate();
		emits("deleted");
	});
}

function executeDeletePhoto() {
	let photoDeletedIds = [];
	if (photoStore.isLoaded) {
		photoDeletedIds.push(photoStore!.photo!.id);
	} else if (props.photo) {
		photoDeletedIds.push(props.photo.id);
	} else {
		photoDeletedIds = props.photoIds as string[];
	}
	PhotoService.delete(photoDeletedIds, getParentId() ?? "unsorted").then(() => {
		toast.add({
			severity: "success",
			summary: trans("dialogs.photo_delete.deleted"),
			life: 3000,
		});
		AlbumService.clearCache(getParentId());
		emits("deleted");
	});
}
</script>
