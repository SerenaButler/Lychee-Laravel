<template>
	<TagRenameDialog
		v-if="renameTarget !== undefined"
		v-model:visible="isRenameDialogVisible"
		:tag="renameTarget"
		@updated="
			closeRename();
			load();
		"
	/>
	<TagMergeDialog
		v-if="mergeFrom !== undefined && mergeInto !== undefined"
		v-model:visible="isMergeDialogVisible"
		:selected="mergeFrom"
		:into="mergeInto"
		@merged="
			clearSelection();
			load();
		"
	/>
	<TagDeleteDialog
		v-if="selectedTags.length > 0"
		v-model:visible="isDeleteDialogVisible"
		:tags="selectedTags"
		@deleted="
			clearSelection();
			load();
		"
	/>

	<AdminPage :title="$t('tags.title')">
		<div class="max-w-prose text-toned" v-html="$t('tags.description')"></div>
		<div v-if="tags === undefined" class="flex items-center justify-center gap-2 py-12"><LycheeLoadingIcon fast />{{ $t("tags.loading") }}</div>
		<SettingsCard v-else-if="tags.length === 0">
			<p class="px-4 py-12 text-center text-toned">{{ $t("tags.no_tags") }}</p>
		</SettingsCard>
		<SettingsCard v-else>
			<div v-if="canEdit" class="flex flex-wrap justify-end gap-2 border-b border-accented px-4 py-3 sm:px-5">
				<UButton
					size="lg"
					:disabled="!canMerge"
					variant="outline"
					color="neutral"
					icon="lucide:shrink"
					:label="$t('tags.merge')"
					@click="openMerge"
				/>
				<UButton
					size="lg"
					:disabled="!canDelete"
					variant="outline"
					color="error"
					icon="lucide:trash"
					:label="$t('tags.delete')"
					@click="openDelete"
				/>
			</div>
			<!-- Several columns: a tag needs little room, and its numbers stay beside its name. The right and lower edge are cut off. -->
			<ul class="-me-px -mb-px grid sm:grid-cols-2 xl:grid-cols-3">
				<li
					v-for="tag in tags"
					:key="tag.id"
					class="flex min-w-0 cursor-pointer items-center gap-3 border-e border-b border-default px-4 py-2 sm:px-5"
					:class="isSelected(tag.id) ? 'bg-primary/10' : 'hover:bg-primary/5'"
					@click="navigate(tag.id)"
				>
					<UCheckbox
						v-if="canEdit"
						:model-value="isSelected(tag.id)"
						:aria-label="tag.name"
						@click.stop
						@update:model-value="() => toggleSelect(tag.id)"
					/>
					<button type="button" class="min-w-0 flex-1 cursor-pointer truncate text-start font-medium text-highlighted" :title="tag.name">
						{{ tag.name }}
					</button>
					<span v-if="tag.num_photos > 0" class="flex items-center gap-1 text-muted" :title="$t('tags.column_photos')">
						<UIcon name="lucide:image" class="size-4" />{{ tag.num_photos }}
					</span>
					<span v-if="tag.num_albums > 0" class="flex items-center gap-1 text-muted" :title="$t('tags.column_albums')">
						<UIcon name="lucide:folder" class="size-4" />{{ tag.num_albums }}
					</span>
					<UButton
						v-if="canEdit"
						variant="ghost"
						color="neutral"
						size="sm"
						icon="lucide:pencil"
						:aria-label="$t('tags.rename')"
						@click.stop="openRenameFor(tag)"
					/>
				</li>
			</ul>
		</SettingsCard>
	</AdminPage>
</template>

<script setup lang="ts">
import { onMounted } from "vue";
import AdminPage from "@/v8/components/settings/structured/AdminPage.vue";
import SettingsCard from "@/v8/components/settings/structured/SettingsCard.vue";
import LycheeLoadingIcon from "@/v8/components/LycheeLoadingIcon.vue";
import { useTagsRefresher } from "@/composables/tags/tagsRefresher";
import { useTagsActions } from "@/v8/composables/tags/tagsActions";
import TagRenameDialog from "@/v8/components/forms/tags/TagRenameDialog.vue";
import TagMergeDialog from "@/v8/components/forms/tags/TagMergeDialog.vue";
import TagDeleteDialog from "@/v8/components/forms/tags/TagDeleteDialog.vue";
import { onKeyDown } from "@vueuse/core";
import { useRouter } from "vue-router";

const router = useRouter();
const { tags, canEdit, load } = useTagsRefresher();
const {
	selectedTags,
	canMerge,
	canDelete,
	renameTarget,
	mergeFrom,
	mergeInto,
	isRenameDialogVisible,
	isMergeDialogVisible,
	isDeleteDialogVisible,
	isSelected,
	toggleSelect,
	clearSelection,
	openRenameFor,
	closeRename,
	openMerge,
	openDelete,
	navigate,
} = useTagsActions(tags, router);

onMounted(load);

onKeyDown("Escape", clearSelection);
</script>
