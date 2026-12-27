/**
 * SPDX-License-Identifier: MIT
 * Copyright (c) 2017-2018 Tobias Reich
 * Copyright (c) 2018-2026 LycheeOrg.
 */

import {
	albumSortingColumnsOptions,
	aspectRatioOptions,
	defaultAlbumProtectionOptions,
	licenseOptions,
	overlayOptions,
	paginationUiModeOptions,
	photoLayoutOptions,
	photoSortingColumnsOptions,
	sortingOrdersOptions,
	type SelectOption,
} from "@/config/constants";

type Config = App.Http.Resources.Models.ConfigResource;

/**
 * Where a setting is shown: tabs follow the places of the gallery, sections
 * group what belongs together. Purely presentational: keys and stored values
 * are untouched, and a setting missing here still shows up (see `buildTabs`).
 */
export type SettingsSection = { id: string; icon: string; keys: readonly string[] };
export type SettingsTab = { id: string; icon: string; sections: readonly SettingsSection[] };

export const SETTINGS_LAYOUTS: Readonly<Record<string, readonly SettingsTab[]>> = {
	Gallery: [
		{
			id: "albums",
			icon: "lucide:layout-dashboard",
			sections: [
				{
					id: "album_layout",
					icon: "lucide:layout-grid",
					keys: [
						"album_layout",
						"default_album_thumb_aspect_ratio",
						"album_thumb_min_width",
						"album_thumb_gap",
						"number_albums_per_row_mobile",
					],
				},
				{
					id: "covers",
					icon: "lucide:square-stack",
					keys: [
						"display_thumb_album_overlay",
						"album_subtitle_type",
						"album_decoration",
						"album_decoration_orientation",
						"thumb_min_max_order",
						"date_format_album_thumb",
					],
				},
				{
					id: "order",
					icon: "lucide:arrow-down-up",
					keys: [
						"sorting_albums_col",
						"sorting_albums_order",
						"title_bucket_mode",
						"title_bucket_prefix_length",
						"shared_albums_visibility_default",
					],
				},
				{ id: "loading", icon: "lucide:loader", keys: ["albums_per_page", "albums_pagination_ui_mode", "albums_infinite_scroll_threshold"] },
			],
		},
		{
			id: "album",
			icon: "lucide:folder-open",
			sections: [
				{
					id: "photo_layout",
					icon: "lucide:layout-grid",
					keys: [
						"layout",
						"photo_layout_gap",
						"photo_layout_justified_row_height",
						"photo_layout_square_column_width",
						"photo_layout_masonry_column_width",
						"photo_layout_grid_column_width",
					],
				},
				{
					id: "thumbnails",
					icon: "lucide:images",
					keys: [
						"display_thumb_photo_overlay",
						"rounded_corners_enabled",
						"album_border_enabled",
						"photo_ken_burns_on_hover_enabled",
						"photo_ken_burns_on_hover_scale",
						"photo_ken_burns_on_hover_duration",
						"photo_thumb_info",
						"photo_thumb_tags_enabled",
						"selection_border_enabled",
						"selection_overlay_enabled",
						"date_format_photo_thumb",
					],
				},
				{
					id: "order",
					icon: "lucide:arrow-down-up",
					keys: ["sorting_photos_col", "sorting_photos_order", "photo_title_bucket_mode", "photo_title_bucket_prefix_length"],
				},
				{
					id: "header",
					icon: "lucide:panel-top",
					keys: [
						"use_album_compact_header",
						"header_min_max_order",
						"breadcrumb_enabled",
						"album_date_scrubber_enabled",
						"date_format_hero_min_max",
						"date_format_hero_created_at",
					],
				},
				{ id: "loading", icon: "lucide:loader", keys: ["photos_per_page", "photos_pagination_ui_mode", "photos_infinite_scroll_threshold"] },
			],
		},
		{
			id: "viewer",
			icon: "lucide:eye",
			sections: [
				{
					id: "photo",
					icon: "lucide:image",
					keys: [
						"image_overlay_type",
						"photo_viewer_highest_quality_enabled",
						"photo_share_card_enabled",
						"display_exif_data",
						"enable_photo_details_always_open",
						"date_format_photo_overlay",
						"date_format_sidebar_uploaded",
						"date_format_sidebar_taken_at",
					],
				},
				{
					id: "navigation",
					icon: "lucide:navigation",
					keys: [
						"photos_wraparound",
						"disable_swipe_effect",
						"photo_previous_next_size",
						"desktop_dock_full_transparency_enabled",
						"mobile_dock_full_transparency_enabled",
					],
				},
				{
					id: "playback",
					icon: "lucide:play",
					keys: ["slideshow_enabled", "slideshow_timeout", "autoplay_enabled", "video_loop_enabled"],
				},
			],
		},
		{
			id: "access",
			icon: "lucide:lock",
			sections: [
				{ id: "new_albums", icon: "lucide:folder-plus", keys: ["default_album_protection", "default_license", "expert_album_settings"] },
				{
					id: "locked_albums",
					icon: "lucide:lock-keyhole",
					keys: ["show_cover_of_locked_albums", "show_selected_cover_on_locked_albums"],
				},
				{
					id: "visitors",
					icon: "lucide:users-round",
					keys: ["highlight_visibility", "details_links_enabled", "details_links_public", "insights_public"],
				},
			],
		},
		{
			id: "icons",
			icon: "lucide:tag",
			sections: [
				{
					id: "status_icons",
					icon: "lucide:tag",
					keys: [
						"flags_enabled",
						"photo_flags_enabled",
						"cover_id_flag_enabled",
						"header_id_flag_enabled",
						"highlighted_flag_enabled",
						"validated_flag_enabled",
						"smart_album_flags_enabled",
						"album_flags_enabled",
						"public_hidden_flag_enabled",
						"public_visible_flag_enabled",
						"password_flag_enabled",
						"sensitive_flag_enabled",
					],
				},
				{
					id: "punch_card",
					icon: "lucide:chart-column",
					keys: ["low_number_of_shoots_per_day", "medium_number_of_shoots_per_day", "high_number_of_shoots_per_day"],
				},
			],
		},
	],
};

/** Sidebar icon per settings category; unknown categories get `DEFAULT_CATEGORY_ICON`. */
export const DEFAULT_CATEGORY_ICON = "lucide:sliders-horizontal";
export const CATEGORY_ICONS: Readonly<Record<string, string>> = {
	config: "lucide:settings",
	"lychee SE": "lucide:badge-check",
	Gallery: "lucide:images",
	"Mod Welcome": "lucide:rocket",
	Footer: "lucide:panel-bottom",
	"Smart Albums": "lucide:sparkles",
	"Image Processing": "lucide:image",
	"Theme Colors": "lucide:palette",
	access_permissions: "lucide:shield-check",
	import: "lucide:import",
};

export type BuiltSection = { id: string; icon: string; configs: Config[] };
export type BuiltTab = { id: string; icon: string; sections: BuiltSection[] };

/**
 * Fills a layout with the settings the server returned. Settings it does not
 * know land in an extra "other" section of the last tab, so a new setting is
 * never hidden; sections and tabs left without a setting are dropped.
 */
export function buildTabs(layout: readonly SettingsTab[], configs: Config[]): BuiltTab[] {
	const by_key = new Map(configs.map((c) => [c.key, c]));
	const placed = new Set(layout.flatMap((t) => t.sections.flatMap((s) => s.keys)));

	const tabs = layout.map((tab) => ({
		id: tab.id,
		icon: tab.icon,
		sections: tab.sections.map((s) => ({
			id: s.id,
			icon: s.icon,
			configs: s.keys.map((k) => by_key.get(k)).filter((c): c is Config => c !== undefined),
		})),
	}));
	tabs[tabs.length - 1]?.sections.push({ id: "other", icon: "lucide:ellipsis", configs: configs.filter((c) => !placed.has(c.key)) });

	return tabs.map((t) => ({ ...t, sections: t.sections.filter((s) => s.configs.length > 0) })).filter((t) => t.sections.length > 0);
}

const NAMED_OPTIONS: Readonly<Record<string, readonly SelectOption<string>[]>> = {
	default_license: licenseOptions,
	sorting_photos_col: photoSortingColumnsOptions,
	sorting_photos_order: sortingOrdersOptions,
	sorting_albums_col: albumSortingColumnsOptions,
	sorting_albums_order: sortingOrdersOptions,
	default_album_thumb_aspect_ratio: aspectRatioOptions,
	layout: photoLayoutOptions,
	default_album_protection: defaultAlbumProtectionOptions,
	image_overlay_type: overlayOptions,
	photos_pagination_ui_mode: paginationUiModeOptions,
	albums_pagination_ui_mode: paginationUiModeOptions,
};

/** Choices of a setting with their translation key, `null` when it is not a choice. */
export function settingOptions(config: Pick<Config, "key" | "type">): readonly SelectOption<string>[] | null {
	const named = NAMED_OPTIONS[config.key];
	if (named !== undefined) {
		return named;
	}
	if (config.type === "0|1" || !config.type.includes("|")) {
		return null;
	}
	return config.type.split("|").map((value) => ({ value, label: `settings_layout.values.${value}` }));
}

/** Bounds of a number setting, `null` when it is not a number. */
export function numberRange(type: string): { min: number; max?: number } | null {
	if (type === "int") {
		return { min: 0 };
	}
	if (type === "positive") {
		return { min: 1 };
	}
	const match = /^int:(\d+):(\d+)$/.exec(type);
	return match === null ? null : { min: Number(match[1]), max: Number(match[2]) };
}
