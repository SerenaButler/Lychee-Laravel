/**
 * SPDX-License-Identifier: MIT
 * Copyright (c) 2017-2018 Tobias Reich
 * Copyright (c) 2018-2026 LycheeOrg.
 */

type LandingPage = App.Http.Resources.GalleryConfigs.LandingPageResource;

/** Settings that go into the landing page as they are: name of the setting, name of the field. */
const TEXT_FIELDS = {
	landing_title: "landing_title",
	landing_subtitle: "landing_subtitle",
	landing_logo: "landing_logo",
	landing_header_logo: "landing_header_logo",
	landing_layout: "layout",
	landing_animation_preset: "animation_preset",
	landing_hero_text_position: "hero_text_position",
	landing_hero_text_color: "hero_text_color",
	landing_about_text: "about_text",
	landing_cta_text: "cta_text",
	landing_cta_position: "cta_position",
	landing_cta_shift_type: "cta_shift_type",
	landing_cta_shift_x_direction: "cta_shift_x_direction",
	landing_cta_shift_y_direction: "cta_shift_y_direction",
	landing_login_position: "login_position",
	landing_featured_items_mode: "featured_items_mode",
} as const satisfies Record<string, keyof LandingPage>;

const NUMBER_FIELDS = {
	landing_backdrop_opacity: "backdrop_opacity",
	landing_hero_text_opacity: "hero_text_opacity",
	landing_cta_shift_x: "cta_shift_x",
	landing_cta_shift_y: "cta_shift_y",
	landing_meridian_explore_offset: "meridian_explore_offset",
	landing_meridian_contact_offset: "meridian_contact_offset",
	landing_meridian_explore_line_position: "meridian_explore_line_position",
	landing_meridian_contact_line_position: "meridian_contact_line_position",
} as const satisfies Record<string, keyof LandingPage>;

const SWITCH_FIELDS = {
	landing_intro_screen_enabled: "intro_screen_enabled",
	landing_about_enabled: "about_enabled",
	landing_featured_items_enabled: "featured_items_enabled",
} as const satisfies Record<string, keyof LandingPage>;

/**
 * The landing page as it would be with the given settings. Pictures the server
 * picks (random photo, latest cover) stay as stored until they are saved.
 */
export function landingPreviewData(
	stored: LandingPage,
	valueOf: (key: string) => string | undefined,
	photoUrls: Readonly<Record<string, string | null>>,
	links: readonly App.Http.Resources.Models.LandingLinkResource[],
): LandingPage {
	const pick = <T>(fields: Readonly<Record<string, keyof LandingPage>>, read: (value: string) => T): Record<string, T> =>
		Object.fromEntries(
			Object.entries(fields).flatMap(([key, field]) => {
				const value = valueOf(key);
				return value === undefined ? [] : [[field, read(value)]];
			}),
		);

	const picture = (orientation: "landscape" | "portrait"): string => {
		const value = valueOf(`landing_background_${orientation}`)?.trim() ?? "";
		const mode = valueOf(`landing_background_${orientation}_mode`);
		const url = mode === "static" ? value : mode === "photo_id" ? photoUrls[value] : undefined;
		return url || stored[`landing_background_${orientation}`];
	};

	return {
		...stored,
		...pick(TEXT_FIELDS, (value) => value),
		...pick(NUMBER_FIELDS, (value) => parseInt(value, 10) || 0),
		...pick(SWITCH_FIELDS, (value) => value === "1"),
		landing_background_landscape: picture("landscape"),
		landing_background_portrait: picture("portrait"),
		links: links
			.filter((l) => l.enabled)
			.map(({ id, label, url, placement, open_in_new_tab, is_built_in }) => ({ id, label, url, placement, open_in_new_tab, is_built_in })),
	};
}
