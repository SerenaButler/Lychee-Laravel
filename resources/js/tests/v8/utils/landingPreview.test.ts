/**
 * SPDX-License-Identifier: MIT
 * Copyright (c) 2017-2018 Tobias Reich
 * Copyright (c) 2018-2026 LycheeOrg.
 */

import { describe, expect, it } from "vite-plus/test";
import { landingPreviewData } from "@/v8/utils/landingPreview";

const stored = {
	landing_title: "Stored",
	layout: "classic",
	backdrop_opacity: 10,
	intro_screen_enabled: true,
	landing_background_landscape: "stored-wide.jpg",
	landing_background_portrait: "stored-phone.jpg",
} as unknown as App.Http.Resources.GalleryConfigs.LandingPageResource;

const preview = (values: Record<string, string>, photos: Record<string, string | null> = {}) =>
	landingPreviewData(stored, (key) => values[key], photos, []);

describe("landing page preview", () => {
	it("puts the settings into the fields of the page and keeps the rest", () => {
		expect(preview({ landing_layout: "studio", landing_backdrop_opacity: "35", landing_intro_screen_enabled: "0" })).toMatchObject({
			landing_title: "Stored",
			layout: "studio",
			backdrop_opacity: 35,
			intro_screen_enabled: false,
		});
	});

	it("shows a picture as soon as its address is known", () => {
		const page = preview(
			{
				landing_background_landscape_mode: "static",
				landing_background_landscape: "new.jpg",
				landing_background_portrait_mode: "photo_id",
				landing_background_portrait: "abc",
			},
			{ abc: "photo.jpg" },
		);
		expect(page).toMatchObject({ landing_background_landscape: "new.jpg", landing_background_portrait: "photo.jpg" });
	});

	it("keeps the stored picture while the server has to pick one or the address is missing", () => {
		const page = preview({
			landing_background_landscape_mode: "random_from_album",
			landing_background_landscape: "album",
			landing_background_portrait_mode: "photo_id",
			landing_background_portrait: "unknown",
		});
		expect(page).toMatchObject({ landing_background_landscape: "stored-wide.jpg", landing_background_portrait: "stored-phone.jpg" });
	});
});
