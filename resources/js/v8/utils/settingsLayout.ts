/**
 * SPDX-License-Identifier: MIT
 * Copyright (c) 2017-2018 Tobias Reich
 * Copyright (c) 2018-2026 LycheeOrg.
 */

import {
	albumSortingColumnsOptions,
	aspectRatioOptions,
	colorSchemeOptions,
	mapProvidersOptions,
	toolsOptions,
	currencyOptions,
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
/** Id of a tab that carries the name of its category. */
export const CATEGORY_TAB = "category";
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

	Footer: [
		{
			id: "footer",
			icon: "lucide:panel-bottom",
			sections: [
				{
					id: "copyright",
					icon: "lucide:copyright",
					keys: ["footer_show_copyright", "site_copyright_begin", "site_copyright_end", "copyright_text"],
				},
				{ id: "footer_text", icon: "lucide:type", keys: ["footer_additional_text"] },
				{
					id: "social",
					icon: "lucide:share-2",
					keys: [
						"footer_show_social_media",
						"sm_facebook_url",
						"sm_instagram_url",
						"sm_youtube_url",
						"sm_flickr_url",
						"sm_twitter_url",
						"sm_pinterest_url",
						"sm_500px_url",
						"sm_deviantart_url",
						"sm_tumblr_url",
						"sm_pixelfeed_url",
						"sm_discord_url",
						"sm_reddit_url",
					],
				},
			],
		},
	],
	"Smart Albums": [
		{
			id: "smart",
			icon: "lucide:sparkles",
			sections: [
				{
					id: "smart_albums",
					icon: "lucide:sparkles",
					keys: ["enable_unsorted", "enable_highlighted", "enable_recent", "recent_age", "enable_on_this_day", "enable_untagged"],
				},
				{
					id: "smart_display",
					icon: "lucide:eye",
					keys: ["photos_pagination_limit", "enable_smart_album_per_owner", "SA_override_visibility", "SA_random_thumbs"],
				},
			],
		},
		{
			id: "ratings",
			icon: "lucide:star",
			sections: [
				{
					id: "by_stars",
					icon: "lucide:star",
					keys: ["enable_unrated", "enable_1_star", "enable_2_stars", "enable_3_stars", "enable_4_stars", "enable_5_stars"],
				},
				{
					id: "best",
					icon: "lucide:trophy",
					keys: [
						"enable_best_pictures",
						"best_pictures_count",
						"enable_my_rated_pictures",
						"enable_my_best_pictures",
						"my_best_pictures_count",
					],
				},
			],
		},
		{
			id: "tags",
			icon: "lucide:tags",
			sections: [
				{ id: "tag_albums", icon: "lucide:tags", keys: ["TA_albums_listing_enabled", "TA_separate_category", "TA_override_visibility"] },
				{
					id: "person_albums",
					icon: "lucide:users-round",
					keys: ["PA_albums_listing_enabled", "PA_separate_category", "PA_override_visibility", "PA_override_searchability"],
				},
			],
		},
		{
			id: "featured",
			icon: "lucide:pin",
			sections: [
				{
					id: "featured_albums",
					icon: "lucide:pin",
					keys: ["sorting_pinned_albums_col", "sorting_pinned_albums_order", "deduplicate_pinned_albums"],
				},
			],
		},
	],
	"Image Processing": [
		{
			id: "sizes",
			icon: "lucide:scaling",
			sections: [
				{ id: "sizes_small", icon: "lucide:layout-grid", keys: ["small_max_height", "small_max_width", "small_2x", "thumb_2x"] },
				{ id: "sizes_medium", icon: "lucide:image", keys: ["medium_max_height", "medium_max_width", "medium_2x"] },
				{
					id: "quality",
					icon: "lucide:gauge",
					keys: ["compression_quality", "low_quality_image_placeholder", "size_variant_format", "lossless_optimization"],
				},
			],
		},
		{
			id: "originals",
			icon: "lucide:file-image",
			sections: [
				{
					id: "original_files",
					icon: "lucide:file-image",
					keys: ["auto_fix_orientation", "keep_original_untouched", "editor_enabled", "photo_versioning_enabled"],
				},
				{
					id: "resize",
					icon: "lucide:shrink",
					keys: [
						"auto_resize_original_enabled",
						"auto_resize_original_max_long_edge",
						"auto_resize_original_max_short_edge",
						"auto_resize_original_update_checksum",
						"auto_resize_original_existing_enabled",
					],
				},
				{ id: "embed", icon: "lucide:file-pen", keys: ["embed_metadata_in_files_enabled", "embed_metadata_update_checksum_enabled"] },
			],
		},
		{
			id: "upload",
			icon: "lucide:upload",
			sections: [
				{
					id: "uploading",
					icon: "lucide:upload",
					keys: [
						"folder_upload_enabled",
						"folder_upload_max_depth",
						"close_upload_on_success",
						"upload_chunk_size",
						"upload_processing_limit",
					],
				},
				{ id: "duplicates", icon: "lucide:copy", keys: ["skip_duplicates", "skip_duplicates_not_owned"] },
				{
					id: "zip",
					icon: "lucide:file-archive",
					keys: [
						"extract_zip_on_upload",
						"zip_bomb_max_total_size",
						"zip_bomb_max_file_size",
						"zip_bomb_max_entries",
						"zip_bomb_max_ratio",
						"zip_bomb_delete_rejected_file",
					],
				},
			],
		},
		{
			id: "metadata",
			icon: "lucide:file-text",
			sections: [
				{
					id: "xmp",
					icon: "lucide:file-text",
					keys: [
						"xmp_import_rating",
						"xmp_import_colour_label",
						"xmp_backfill_rating",
						"prefer_available_xmp_metadata",
						"use_last_modified_date_when_no_exif_date",
						"local_takestamp_video_formats",
					],
				},
				{ id: "c2pa", icon: "lucide:badge-check", keys: ["c2pa_enabled", "c2pa_visibility", "c2pa_trust_refresh_enabled"] },
				{
					id: "lightroom",
					icon: "lucide:sliders-horizontal",
					keys: ["lightroom_enabled", "lightroom_visibility", "lightroom_preset_export"],
				},
				{ id: "colours", icon: "lucide:palette", keys: ["enable_colour_extractions", "colour_extraction_driver"] },
			],
		},
		{
			id: "download",
			icon: "lucide:download",
			sections: [
				{
					id: "downloads",
					icon: "lucide:download",
					keys: [
						"raw_download_enabled",
						"download_archive_chunked",
						"download_archive_chunk_size",
						"download_archive_drop_extension_enabled",
					],
				},
			],
		},
		{
			id: "tools",
			icon: "lucide:wrench",
			sections: [
				{
					id: "formats",
					icon: "lucide:film",
					keys: [
						"raw_formats",
						"video_thumbnail_frame_mode",
						"video_thumbnail_frame_seconds",
						"pdf_mediabox_max_matches",
						"gd_max_megapixels",
					],
				},
				{
					id: "programs",
					icon: "lucide:terminal",
					keys: ["imagick", "has_exiftool", "exiftool_path", "has_ffmpeg", "ffmpeg_path", "ffprobe_path", "has_c2patool", "c2patool_path"],
				},
			],
		},
	],
	"Mod Frame": [
		{
			id: "frame",
			icon: "lucide:frame",
			sections: [
				{
					id: "frame_general",
					icon: "lucide:frame",
					keys: ["mod_frame_enabled", "random_album_id", "mod_frame_refresh", "mod_frame_include_subalbums"],
				},
			],
		},
		{
			id: "clock",
			icon: "lucide:clock",
			sections: [
				{
					id: "clock_content",
					icon: "lucide:clock",
					keys: ["mod_frame_clock_time_enabled", "mod_frame_clock_time_format", "mod_frame_clock_date_enabled"],
				},
				{
					id: "clock_look",
					icon: "lucide:move",
					keys: [
						"mod_frame_clock_position",
						"mod_frame_clock_background_color",
						"mod_frame_clock_background_opacity",
						"mod_frame_clock_opacity",
					],
				},
			],
		},
		{
			id: "frame_info",
			icon: "lucide:info",
			sections: [
				{
					id: "info_content",
					icon: "lucide:info",
					keys: [
						"mod_frame_info_title_enabled",
						"mod_frame_info_albums_enabled",
						"mod_frame_info_exif_enabled",
						"mod_frame_info_exif_exposure_enabled",
						"mod_frame_info_exif_camera_enabled",
						"mod_frame_info_exif_taken_at_enabled",
					],
				},
				{
					id: "info_look",
					icon: "lucide:move",
					keys: [
						"mod_frame_info_position",
						"mod_frame_info_background_color",
						"mod_frame_info_background_opacity",
						"mod_frame_info_opacity",
					],
				},
			],
		},
	],

	config: [
		{
			id: "website",
			icon: "lucide:globe",
			sections: [
				{ id: "site", icon: "lucide:globe", keys: ["site_title", "site_owner", "home_page_default"] },
				{ id: "appearance", icon: "lucide:palette", keys: ["color_scheme", "primary_color", "lang", "use_admin_dashboard"] },
				{ id: "notifications", icon: "lucide:bell", keys: ["new_photos_notification"] },
			],
		},
		{
			id: "sharing",
			icon: "lucide:share-2",
			sections: [
				{ id: "social_cards", icon: "lucide:share-2", keys: ["sm_card_album_source", "sm_card_image_url"] },
				{ id: "sitemap", icon: "lucide:list-tree", keys: ["sitemap_enable", "sitemap_root_only", "sitemap_photos", "sitemap_images"] },
				{ id: "embedding", icon: "lucide:code-xml", keys: ["is_embed_enabled"] },
			],
		},
	],
	"Mod Welcome": [
		{
			id: "landing",
			icon: "lucide:rocket",
			sections: [
				{
					id: "landing_general",
					icon: "lucide:rocket",
					keys: ["landing_page_enable", "landing_layout", "landing_intro_screen_enabled", "landing_animation_preset"],
				},
				{ id: "landing_texts", icon: "lucide:type", keys: ["landing_title", "landing_subtitle", "landing_logo", "landing_header_logo"] },
			],
		},
		{
			id: "landing_background",
			icon: "lucide:image",
			sections: [
				{ id: "landing_wide", icon: "lucide:monitor", keys: ["landing_background_landscape_mode", "landing_background_landscape"] },
				{ id: "landing_phone", icon: "lucide:smartphone", keys: ["landing_background_portrait_mode", "landing_background_portrait"] },
				{ id: "landing_dim", icon: "lucide:sun-dim", keys: ["landing_backdrop_opacity"] },
			],
		},
		{
			id: "landing_button",
			icon: "lucide:mouse-pointer-click",
			sections: [
				{
					id: "landing_cta",
					icon: "lucide:mouse-pointer-click",
					keys: [
						"landing_cta_text",
						"landing_cta_position",
						"landing_cta_shift_type",
						"landing_cta_shift_x",
						"landing_cta_shift_x_direction",
						"landing_cta_shift_y",
						"landing_cta_shift_y_direction",
					],
				},
			],
		},
		{
			id: "landing_details",
			icon: "lucide:sliders-horizontal",
			sections: [
				{
					id: "landing_hero",
					icon: "lucide:type",
					keys: ["landing_hero_text_position", "landing_hero_text_color", "landing_hero_text_opacity"],
				},
				{ id: "landing_about", icon: "lucide:info", keys: ["landing_about_enabled", "landing_about_text"] },
				{
					id: "landing_featured",
					icon: "lucide:star",
					keys: ["landing_featured_items_enabled", "landing_featured_items_mode", "landing_featured_items_count"],
				},
				{
					id: "landing_meridian",
					icon: "lucide:move-vertical",
					keys: [
						"landing_meridian_explore_offset",
						"landing_meridian_explore_line_position",
						"landing_meridian_contact_offset",
						"landing_meridian_contact_line_position",
					],
				},
				{ id: "landing_login", icon: "lucide:log-in", keys: ["landing_login_position"] },
			],
		},
		{
			id: "gallery_header",
			icon: "lucide:panel-top",
			sections: [
				{
					id: "header_image",
					icon: "lucide:panel-top",
					keys: [
						"gallery_header_enabled",
						"gallery_header_logged_in_enabled",
						"gallery_header",
						"gallery_header_bar_transparent",
						"gallery_header_bar_gradient",
						"site_logo",
					],
				},
			],
		},
	],
	"Mod Timeline": [
		{
			id: "timeline_page",
			icon: "lucide:calendar-days",
			sections: [
				{
					id: "timeline_general",
					icon: "lucide:calendar-days",
					keys: [
						"timeline_page_enabled",
						"timeline_photos_layout",
						"timeline_photos_order",
						"timeline_photos_pagination_limit",
						"timeline_left_border_enabled",
					],
				},
			],
		},
		{
			id: "timeline_albums",
			icon: "lucide:folder-open",
			sections: [
				{
					id: "timeline_photos",
					icon: "lucide:image",
					keys: ["timeline_photos_enabled", "timeline_photos_public", "timeline_photos_granularity"],
				},
				{
					id: "timeline_subalbums",
					icon: "lucide:square-stack",
					keys: ["timeline_albums_enabled", "timeline_albums_root_enabled", "timeline_albums_public", "timeline_albums_granularity"],
				},
			],
		},
		{
			id: "timeline_dates",
			icon: "lucide:calendar-cog",
			sections: [
				{
					id: "dates_photos",
					icon: "lucide:image",
					keys: [
						"timeline_photo_date_format_year",
						"timeline_photo_date_format_month",
						"timeline_photo_date_format_day",
						"timeline_photo_date_format_hour",
						"timeline_photo_date_format_hour_multi_day",
					],
				},
				{
					id: "dates_albums",
					icon: "lucide:square-stack",
					keys: ["timeline_album_date_format_year", "timeline_album_date_format_month", "timeline_album_date_format_day"],
				},
				{
					id: "dates_quick",
					icon: "lucide:zap",
					keys: [
						"timeline_quick_access_date_format_year",
						"timeline_quick_access_date_format_month",
						"timeline_quick_access_date_format_day",
						"timeline_quick_access_date_format_hour",
					],
				},
				{
					id: "dates_rail",
					icon: "lucide:ruler",
					keys: ["date_scrubber_format_year", "date_scrubber_format_month", "date_scrubber_format_day", "date_scrubber_format_hour"],
				},
				{ id: "lens", icon: "lucide:zoom-in", keys: ["timeline_lens_height", "timeline_lens_falloff", "timeline_lens_magnification"] },
			],
		},
	],

	access_permissions: [
		{
			id: "category",
			icon: "lucide:shield-check",
			sections: [
				{
					id: "perm_access",
					icon: "lucide:lock-keyhole",
					keys: [
						"login_required",
						"login_required_root_only",
						"gallery_password",
						"gallery_password_cookie_lifetime",
						"unlock_password_photos_with_url_param",
					],
				},
				{
					id: "perm_sharing",
					icon: "lucide:download",
					keys: ["grants_full_photo_access", "grants_download", "download_follows_full_photo_access", "share_button_visible"],
				},
				{
					id: "perm_sizes",
					icon: "lucide:ban",
					keys: [
						"disable_thumb_download",
						"disable_thumb2x_download",
						"disable_small_download",
						"disable_small2x_download",
						"disable_medium_download",
						"disable_medium2x_download",
					],
				},
			],
		},
	],
	import: [
		{
			id: "category",
			icon: "lucide:import",
			sections: [
				{
					id: "import_server",
					icon: "lucide:folder-input",
					keys: ["import_root_folder_as_album", "delete_imported", "import_via_symlink", "skip_duplicates_early", "import_scope_to_owner"],
				},
				{
					id: "import_url",
					icon: "lucide:link",
					keys: [
						"import_via_url_require_https",
						"import_via_url_forbidden_localhost",
						"import_via_url_forbidden_local_ip",
						"import_via_url_forbidden_ports",
						"import_via_url_block_redirect",
						"import_via_url_max_size",
					],
				},
				{
					id: "import_sync",
					icon: "lucide:refresh-cw",
					keys: ["sync_users_server_paths", "sync_dry_run", "sync_delete_missing_photos", "sync_delete_missing_albums"],
				},
			],
		},
	],
	"Mod Map": [
		{
			id: "category",
			icon: "lucide:map",
			sections: [
				{
					id: "map",
					icon: "lucide:map",
					keys: ["map_display", "map_display_public", "map_provider", "map_display_direction", "map_include_subalbums"],
				},
				{
					id: "places",
					icon: "lucide:map-pin",
					keys: ["location_decoding", "location_decoding_timeout", "location_show", "location_show_public"],
				},
				{ id: "coordinates", icon: "lucide:crosshair", keys: ["gps_coordinate_display", "gps_coordinate_display_public"] },
			],
		},
	],
	"Mod Cache": [
		{
			id: "category",
			icon: "lucide:database-zap",
			sections: [
				{ id: "cache_responses", icon: "lucide:zap", keys: ["cache_enabled", "cache_ttl", "cache_event_logging"] },
				{ id: "cache_lists", icon: "lucide:list", keys: ["managed_cache_enabled", "managed_cache_ttl", "managed_cache_albums_enabled"] },
			],
		},
	],
	"Mod Rating": [
		{
			id: "category",
			icon: "lucide:star",
			sections: [
				{ id: "rating_general", icon: "lucide:star", keys: ["rating_enabled", "rating_public", "rating_show_only_when_user_rated"] },
				{
					id: "rating_photo",
					icon: "lucide:image",
					keys: ["rating_photo_view_mode", "rating_show_avg_in_photo_view", "rating_show_avg_in_details"],
				},
				{ id: "rating_album", icon: "lucide:layout-grid", keys: ["rating_album_view_mode", "rating_show_avg_in_album_view"] },
			],
		},
	],
	"Mod NSFW": [
		{
			id: "category",
			icon: "lucide:eye-off",
			sections: [
				{ id: "nsfw_albums", icon: "lucide:eye-off", keys: ["nsfw_visible", "nsfw_blur", "flow_blur_nsfw_enabled"] },
				{
					id: "nsfw_warnings",
					icon: "lucide:triangle-alert",
					keys: ["nsfw_warning", "nsfw_warning_admin", "nsfw_banner_blur_backdrop", "nsfw_banner_override"],
				},
				{
					id: "nsfw_hidden",
					icon: "lucide:filter-x",
					keys: [
						"hide_nsfw_in_smart_albums",
						"hide_nsfw_in_tag_albums",
						"hide_nsfw_in_tag_listing",
						"hide_nsfw_in_person_albums",
						"hide_nsfw_in_search",
						"hide_nsfw_in_map",
						"hide_nsfw_in_timeline",
						"hide_nsfw_in_flow",
						"hide_nsfw_in_frame",
						"hide_nsfw_in_rss",
						"hide_nsfw_in_landing_page",
						"hide_nsfw_in_sitemap",
					],
				},
			],
		},
	],
	"Mod Pro": [
		{
			id: "pro_albums",
			icon: "lucide:images",
			sections: [
				{
					id: "album_header",
					icon: "lucide:panel-top",
					keys: ["album_enhanced_display_enabled", "album_header_size", "album_header_landing_title_enabled"],
				},
				{ id: "favourites", icon: "lucide:heart", keys: ["client_side_favourite_enabled"] },
				{ id: "culling", icon: "lucide:flag", keys: ["culling_enabled", "culling_visibility", "rejected_photos_visibility"] },
				{
					id: "comments",
					icon: "lucide:message-square",
					keys: ["comments_enabled", "comments_default", "comments_guest_enabled", "comments_guest_default"],
				},
			],
		},
		{
			id: "pro_statistics",
			icon: "lucide:chart-column",
			sections: [
				{ id: "stats_general", icon: "lucide:chart-column", keys: ["metrics_enabled", "metrics_logged_in_users_enabed", "metrics_access"] },
				{
					id: "stats_live",
					icon: "lucide:activity",
					keys: [
						"live_metrics_enabled",
						"live_metrics_access",
						"live_metrics_max_time",
						"live_metrics_result_limit",
						"live_metrics_cleanup",
					],
				},
			],
		},
	],
	"Mod Privacy": [
		{
			id: "category",
			icon: "lucide:shield",
			sections: [
				{
					id: "privacy_links",
					icon: "lucide:link",
					keys: [
						"temporary_image_link_enabled",
						"temporary_image_link_when_logged_in",
						"temporary_image_link_when_admin",
						"temporary_image_link_life_in_seconds",
						"secure_image_link_enabled",
					],
				},
				{ id: "privacy_details", icon: "lucide:info", keys: ["exif_disabled_for_all", "file_name_hidden"] },
			],
		},
	],
	"Mod Flow": [
		{
			id: "flow_page",
			icon: "lucide:newspaper",
			sections: [
				{ id: "flow_general", icon: "lucide:newspaper", keys: ["flow_enabled", "flow_public"] },
				{
					id: "flow_content",
					icon: "lucide:folder-open",
					keys: ["flow_strategy", "flow_base", "flow_include_sub_albums", "flow_include_photos_from_children", "flow_max_items"],
				},
			],
		},
		{
			id: "flow_posts",
			icon: "lucide:eye",
			sections: [
				{
					id: "flow_look",
					icon: "lucide:layout-list",
					keys: ["flow_compact_mode_enabled", "flow_open_album_on_click", "flow_display_open_album_button", "flow_display_statistics"],
				},
				{
					id: "flow_images",
					icon: "lucide:images",
					keys: [
						"flow_image_header_enabled",
						"flow_image_header_cover",
						"flow_image_header_height",
						"flow_highlight_first_picture",
						"flow_carousel_enabled",
						"flow_carousel_height",
					],
				},
				{
					id: "flow_dates",
					icon: "lucide:calendar-days",
					keys: ["flow_min_max_enabled", "flow_min_max_order", "date_format_flow_min_max", "date_format_flow_published"],
				},
			],
		},
	],
	"Mod Watermarker": [
		{
			id: "watermark_picture",
			icon: "lucide:stamp",
			sections: [
				{ id: "wm_general", icon: "lucide:stamp", keys: ["watermark_enabled", "watermark_optout_disabled"] },
				{
					id: "wm_pictures",
					icon: "lucide:image",
					keys: ["watermark_photo_id", "watermark_auto_color", "watermark_photo_id_dark", "watermark_dark_threshold"],
				},
				{
					id: "wm_where",
					icon: "lucide:eye",
					keys: ["watermark_public", "watermark_logged_in_users_enabled", "watermark_original", "watermark_random_path"],
				},
			],
		},
		{
			id: "watermark_look",
			icon: "lucide:move",
			sections: [
				{ id: "wm_size", icon: "lucide:scaling", keys: ["watermark_size", "watermark_opacity"] },
				{
					id: "wm_position",
					icon: "lucide:move",
					keys: [
						"watermark_position",
						"watermark_shift_type",
						"watermark_shift_x",
						"watermark_shift_x_direction",
						"watermark_shift_y",
						"watermark_shift_y_direction",
					],
				},
			],
		},
	],
	"Mod Webshop": [
		{
			id: "shop",
			icon: "lucide:shopping-cart",
			sections: [
				{
					id: "shop_general",
					icon: "lucide:shopping-cart",
					keys: ["webshop_enabled", "webshop_offline", "webshop_currency", "webshop_allow_guest_checkout"],
				},
				{
					id: "shop_legal",
					icon: "lucide:scale",
					keys: ["webshop_terms_url", "webshop_privacy_url", "webshop_lycheeorg_disclaimer_enabled"],
				},
				{ id: "shop_orders", icon: "lucide:package-check", keys: ["webshop_auto_fulfill_enabled", "webshop_manual_fulfill_enabled"] },
			],
		},
		{
			id: "shop_items",
			icon: "lucide:tag",
			sections: [
				{
					id: "shop_defaults",
					icon: "lucide:tag",
					keys: ["webshop_default_description", "webshop_default_price_cents", "webshop_default_license", "webshop_default_size"],
				},
			],
		},
	],
	contact: [
		{
			id: "contact_form",
			icon: "lucide:mail",
			sections: [
				{
					id: "contact_general",
					icon: "lucide:mail",
					keys: ["contact_form_enabled", "contact_form_security_question", "contact_form_security_answer"],
				},
				{
					id: "contact_where",
					icon: "lucide:eye",
					keys: ["contact_form_enabled_on_gallery", "contact_form_enabled_on_album", "contact_form_enabled_for_logged_in"],
				},
				{
					id: "contact_privacy",
					icon: "lucide:shield-check",
					keys: ["contact_form_custom_consent_required", "contact_form_custom_privacy_url", "contact_form_custom_consent_text"],
				},
			],
		},
		{
			id: "contact_texts",
			icon: "lucide:type",
			sections: [
				{
					id: "contact_labels",
					icon: "lucide:type",
					keys: [
						"contact_form_header",
						"contact_form_headline",
						"contact_form_contact_method",
						"contact_form_message_label",
						"contact_form_message_answer",
						"contact_form_custom_submit_button_text",
						"contact_form_thank_you_message",
					],
				},
			],
		},
	],
	"AI Vision": [
		{
			id: "ai_faces",
			icon: "lucide:scan-face",
			sections: [
				{ id: "ai_general", icon: "lucide:brain", keys: ["ai_vision_enabled"] },
				{
					id: "ai_recognition",
					icon: "lucide:scan-face",
					keys: [
						"ai_vision_face_enabled",
						"ai_vision_face_permission_mode",
						"ai_vision_face_recognition_warning",
						"ai_vision_face_allow_user_claim",
						"ai_vision_face_selfie_confidence_threshold",
						"ai_vision_face_person_is_searchable_default",
						"ai_vision_face_queue_limit",
					],
				},
				{
					id: "ai_display",
					icon: "lucide:eye",
					keys: [
						"ai_vision_face_overlay_enabled",
						"ai_vision_face_overlay_default_visibility",
						"ai_vision_face_birthdate_display_enabled",
						"ai_vision_face_age_display_enabled",
					],
				},
			],
		},
		{
			id: "ai_nsfw",
			icon: "lucide:eye-off",
			sections: [
				{
					id: "ai_detection",
					icon: "lucide:scan-search",
					keys: ["ai_vision_nsfw_enabled", "ai_vision_nsfw_preset", "ai_vision_nsfw_scan_trusted_users"],
				},
				{
					id: "ai_actions",
					icon: "lucide:shield-alert",
					keys: [
						"ai_vision_nsfw_check_block_action",
						"ai_vision_nsfw_monitor_block_action",
						"ai_vision_nsfw_trust_but_verify_block_action",
						"ai_vision_nsfw_trust_block_action",
						"ai_vision_nsfw_sensitive_album_action",
						"ai_vision_nsfw_sensitive_no_album_action",
					],
				},
				{
					id: "ai_scan",
					icon: "lucide:hourglass",
					keys: [
						"ai_vision_nsfw_monitor_hide_on_scan",
						"ai_vision_nsfw_trust_but_verify_hide_on_scan",
						"ai_vision_nsfw_trust_hide_on_scan",
					],
				},
			],
		},
	],
	gestures: [
		{
			id: "category",
			icon: "lucide:hand",
			sections: [
				{
					id: "gestures_mouse",
					icon: "lucide:mouse-pointer-click",
					keys: ["photo_click_action", "is_scroll_to_navigate_photos_enabled", "is_swipe_vertically_to_go_back_enabled"],
				},
				{
					id: "minimap",
					icon: "lucide:map",
					keys: [
						"is_photo_minimap_enabled",
						"photo_minimap_idle_opacity",
						"is_photo_minimap_enabled_mobile",
						"photo_minimap_idle_opacity_mobile",
						"photo_minimap_fade_delay",
					],
				},
			],
		},
	],
	"Users Management": [
		{
			id: "users_accounts",
			icon: "lucide:users",
			sections: [
				{
					id: "signup",
					icon: "lucide:user-plus",
					keys: ["user_registration_enabled", "oauth_create_user_on_first_attempt", "user_invitation_ttl", "default_user_quota"],
				},
				{
					id: "new_user_rights",
					icon: "lucide:key-round",
					keys: [
						"grant_new_user_upload_rights",
						"grant_new_user_modification_rights",
						"grant_new_user_share_rights",
						"grant_new_user_edit_rights",
					],
				},
				{
					id: "login",
					icon: "lucide:log-in",
					keys: ["allow_username_change", "email_login_enabled", "magic_link_enabled", "magic_link_lifetime"],
				},
			],
		},
		{
			id: "users_moderation",
			icon: "lucide:shield-check",
			sections: [
				{ id: "trust", icon: "lucide:badge-check", keys: ["default_user_trust_level", "guest_upload_trust_level"] },
				{
					id: "moderation",
					icon: "lucide:shield-check",
					keys: [
						"moderation_history_log_system",
						"moderation_history_log_approvals",
						"moderation_history_log_nsfw_holds",
						"moderation_skip_delete_confirmation",
					],
				},
			],
		},
	],
	Admin: [
		{
			id: "admin_general",
			icon: "lucide:settings",
			sections: [
				{
					id: "updates",
					icon: "lucide:refresh-cw",
					keys: ["check_for_updates", "update_check_every_days", "version", "hide_version_number"],
				},
				{
					id: "settings_view",
					icon: "lucide:sliders-horizontal",
					keys: ["default_expert_settings", "default_all_settings", "default_old_settings"],
				},
				{ id: "keyboard", icon: "lucide:keyboard", keys: ["show_keybinding_help_button", "show_keybinding_help_popup"] },
				{
					id: "other_admin",
					icon: "lucide:ellipsis",
					keys: ["custom_css_enabled", "custom_js_enabled", "dropbox_key", "owner_id", "enable_propagate_unlock_option"],
				},
			],
		},
		{
			id: "admin_server",
			icon: "lucide:server",
			sections: [
				{
					id: "maintenance",
					icon: "lucide:wrench",
					keys: ["maintenance_processing_limit", "disable_recursive_permission_check", "log_max_num_line"],
				},
				{ id: "archives", icon: "lucide:file-archive", keys: ["zip_deflate_level", "zip64"] },
			],
		},
	],
};

/** The "General" page: the everyday settings, picked from all categories. */
export const GENERAL_LAYOUT: readonly SettingsTab[] = [
	{
		id: "system",
		icon: "lucide:sliders-horizontal",
		sections: [
			{ id: "appearance", icon: "lucide:palette", keys: ["color_scheme", "primary_color", "lang"] },
			{ id: "behavior", icon: "lucide:settings", keys: ["nsfw_visible", "cache_enabled"] },
		],
	},
	{
		id: "gallery_basics",
		icon: "lucide:images",
		sections: [
			{ id: "photo_order", icon: "lucide:arrow-down-up", keys: ["sorting_photos_col", "sorting_photos_order"] },
			{ id: "album_order", icon: "lucide:arrow-down-up", keys: ["sorting_albums_col", "sorting_albums_order"] },
			{
				id: "covers",
				icon: "lucide:square-stack",
				keys: ["default_album_thumb_aspect_ratio", "album_decoration", "album_decoration_orientation"],
			},
			{ id: "photos", icon: "lucide:image", keys: ["layout", "image_overlay_type", "album_date_scrubber_enabled"] },
			{ id: "new_albums", icon: "lucide:folder-plus", keys: ["default_license"] },
		],
	},
	{
		id: "map",
		icon: "lucide:map",
		sections: [
			{ id: "map", icon: "lucide:map", keys: ["map_display", "map_display_public", "map_provider", "map_include_subalbums"] },
			{ id: "places", icon: "lucide:map-pin", keys: ["location_decoding", "location_show", "location_show_public"] },
			{ id: "coordinates", icon: "lucide:crosshair", keys: ["gps_coordinate_display", "gps_coordinate_display_public"] },
		],
	},
];

/** Settings shown with an icon in front of the name. */
export const SETTING_ICONS: Readonly<Record<string, string>> = {
	sm_facebook_url: "social:facebook",
	sm_instagram_url: "social:instagram",
	sm_youtube_url: "social:youtube",
	sm_flickr_url: "social:flickr",
	sm_twitter_url: "social:twitter",
	sm_pinterest_url: "social:pinterest",
	sm_500px_url: "social:500px",
	sm_deviantart_url: "social:deviantart",
	sm_tumblr_url: "social:tumblr",
	sm_pixelfeed_url: "lucide:aperture",
	sm_discord_url: "social:discord",
	sm_reddit_url: "social:reddit",
};

const WELCOME = SETTINGS_LAYOUTS["Mod Welcome"];
const FEATURED_SECTION = "landing_featured";
/** The landing page tabs of the editor with live preview: without the gallery header, featured content in a tab of its own. */
export const LANDING_EDITOR_LAYOUT: readonly SettingsTab[] = [
	...WELCOME.filter((tab) => tab.id !== "gallery_header").map((tab) => ({
		...tab,
		sections: tab.sections.filter((s) => s.id !== FEATURED_SECTION),
	})),
	{ id: "featured_content", icon: "lucide:star", sections: WELCOME.flatMap((tab) => tab.sections.filter((s) => s.id === FEATURED_SECTION)) },
];

/** A distance whose direction is a setting of its own; shown as one slider with the first direction on the left. */
export const SHIFTS: Readonly<Record<string, { direction: string; negative: string; positive: string }>> = {
	landing_cta_shift_x: { direction: "landing_cta_shift_x_direction", negative: "left", positive: "right" },
	landing_cta_shift_y: { direction: "landing_cta_shift_y_direction", negative: "down", positive: "up" },
	watermark_shift_x: { direction: "watermark_shift_x_direction", negative: "left", positive: "right" },
	watermark_shift_y: { direction: "watermark_shift_y_direction", negative: "down", positive: "up" },
};
export const SHIFT_DIRECTIONS: readonly string[] = Object.values(SHIFTS).map((s) => s.direction);

/** Choices that need Lychee SE although the setting itself does not. */
export const SE_CHOICES: Readonly<Record<string, readonly string[]>> = {
	landing_layout: ["portfolio", "meridian", "studio"],
	landing_animation_preset: ["zoom_in", "parallax_scroll", "slide_reveal"],
};

/** The landing page animations that differ from each other in a layout; the rest would look the same as one of these. */
export const LANDING_ANIMATIONS: Readonly<Record<string, readonly string[]>> = {
	classic: ["none", "classic_fade"],
	meridian: ["none", "classic_fade", "slide_reveal"],
	studio: ["none", "classic_fade", "slide_reveal"],
};

/** Never shown here: the installed version (only the old style has it) and an address nothing uses yet. */
export const HIDDEN_SETTINGS: readonly string[] = ["version", "email"];

/** Whether a setting does anything with the other values as they are, apart from the switches it requires. */
export function hasUse(key: string, valueOf: (key: string) => string | undefined): boolean {
	if (key === "landing_featured_items_count" && valueOf("landing_featured_items_mode") === "manual") {
		return false;
	}
	const source = PICTURE_SOURCES[key] && valueOf(PICTURE_SOURCES[key]);
	return source === undefined || SOURCES_WITH_VALUE.includes(source);
}

/** Layout of a category without one of its own: every setting in one block. */
export function plainLayout(cat: string, configs: Config[]): SettingsTab[] {
	return [
		{
			id: CATEGORY_TAB,
			icon: CATEGORY_ICONS[cat] ?? DEFAULT_CATEGORY_ICON,
			sections: [{ id: "", icon: DEFAULT_CATEGORY_ICON, keys: configs.map((c) => c.key) }],
		},
	];
}

/** Landing page pictures: the setting that says what kind of value is entered; its other choices need none. */
export const PICTURE_SOURCES: Readonly<Record<string, string>> = {
	landing_background_landscape: "landing_background_landscape_mode",
	landing_background_portrait: "landing_background_portrait_mode",
};
export const SOURCES_WITH_VALUE: readonly string[] = ["static", "photo_id", "random_from_album"];

/** Landing page settings that have no effect in every layout, with the layouts that use them. */
export const LANDING_LAYOUTS: Readonly<Record<string, readonly string[]>> = {
	landing_hero_text_position: ["portfolio"],
	landing_hero_text_color: ["portfolio"],
	landing_hero_text_opacity: ["portfolio"],
	landing_cta_text: ["classic", "portfolio", "meridian"],
	landing_cta_position: ["classic", "portfolio"],
	landing_cta_shift_type: ["classic", "portfolio"],
	landing_cta_shift_x: ["classic", "portfolio"],
	landing_cta_shift_x_direction: ["classic", "portfolio"],
	landing_cta_shift_y: ["classic", "portfolio"],
	landing_cta_shift_y_direction: ["classic", "portfolio"],
	landing_about_enabled: ["portfolio", "studio"],
	landing_about_text: ["portfolio", "studio"],
	landing_featured_items_enabled: ["portfolio"],
	landing_featured_items_mode: ["portfolio"],
	landing_featured_items_count: ["portfolio"],
	landing_meridian_explore_offset: ["meridian"],
	landing_meridian_explore_line_position: ["meridian"],
	landing_meridian_contact_offset: ["meridian"],
	landing_meridian_contact_line_position: ["meridian"],
	landing_login_position: ["studio"],
};

/** What an empty colour setting stands for (light mode). */
export const STANDARD_COLORS: Readonly<Record<string, string>> = {
	primary_color: "#00a6f4",
	secondary_color: "#615fff",
	success_color: "#00bc7d",
	info_color: "#00b8db",
	warning_color: "#fe9a00",
	error_color: "#ff2056",
	neutral_color: "#62748e",
	landing_hero_text_color: "#ffffff",
};

/** Settings whose long text is always visible, because they can expose photos. */
export const ALWAYS_EXPLAINED: readonly string[] = [
	"SA_override_visibility",
	"TA_override_visibility",
	"PA_override_visibility",
	"PA_override_searchability",
	"cache_enabled",
];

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
	"Mod Search": "lucide:search",
	"Mod RSS": "lucide:rss",
	"Mod Back Button": "lucide:undo-2",
	"Mod Renamer": "lucide:text-cursor-input",
};

export type BuiltSection = { id: string; icon: string; configs: Config[] };
export type BuiltTab = { id: string; icon: string; sections: BuiltSection[] };

/**
 * Fills a layout with the settings the server returned. A setting the layout
 * does not know gets a "more" tab, so adding one to the database is enough to
 * see it; sorting it in here is optional. Empty sections and tabs are dropped.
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
	tabs.push({
		id: "more",
		icon: "lucide:ellipsis",
		sections: [{ id: "other", icon: "lucide:ellipsis", configs: configs.filter((c) => !placed.has(c.key)) }],
	});

	return tabs.map((t) => ({ ...t, sections: t.sections.filter((s) => s.configs.length > 0) })).filter((t) => t.sections.length > 0);
}

const NAMED_OPTIONS: Readonly<Record<string, readonly SelectOption<string>[]>> = {
	color_scheme: colorSchemeOptions,
	default_license: licenseOptions,
	sorting_pinned_albums_col: albumSortingColumnsOptions,
	sorting_pinned_albums_order: sortingOrdersOptions,
	map_provider: mapProvidersOptions,
	has_exiftool: toolsOptions,
	has_ffmpeg: toolsOptions,
	has_c2patool: toolsOptions,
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
	if (config.type === "0|1|2") {
		return toolsOptions;
	}
	if (config.type === "currency") {
		return currencyOptions;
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
