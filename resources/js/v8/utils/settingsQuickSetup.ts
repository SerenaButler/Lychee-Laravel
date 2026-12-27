/**
 * SPDX-License-Identifier: MIT
 * Copyright (c) 2017-2018 Tobias Reich
 * Copyright (c) 2018-2026 LycheeOrg.
 */

import { LAYOUT_PICTURES, OVERLAY_PICTURES, PAGINATION_PICTURES, PHOTO_TONES, coverPicture, type PictureBox } from "@/v8/utils/settingsPictures";

export type SetupOption = {
	id: string;
	/** Translation keys. */
	label: string;
	note: string;
	/** Stored values this answer stands for. */
	values: Readonly<Record<string, string>>;
	boxes?: readonly PictureBox[];
	captions?: () => string[];
	icon?: string;
};
export type SetupQuestion = { id: string; area: "albums" | "album" | "viewer" | "access"; options: readonly SetupOption[] };

const S = "settings_layout.setup";
const P = "settings_layout.pictures";
const V = "settings_layout.values";

const THREE_PHOTOS: readonly PictureBox[] = PHOTO_TONES.map((tone, i) => ({ left: 11 + i * 27, top: 16, width: 24, height: 46, tone }));
const years = (...offsets: number[]) => offsets.map((o) => String(new Date().getFullYear() - o));

function sorting(column: "date" | "title", order: "ASC" | "DESC"): Record<string, string> {
	return {
		sorting_albums_col: column === "date" ? "max_taken_at" : "title",
		sorting_albums_order: order,
		sorting_photos_col: column === "date" ? "taken_at" : "title",
		sorting_photos_order: order,
	};
}
const layout = (id: App.Enum.PhotoLayoutType, name: string): SetupOption => ({
	id,
	label: `${P}.${name}`,
	note: `${S}.layout.${id}`,
	values: { layout: id },
	boxes: LAYOUT_PICTURES[id],
});
const cover = (id: string, ratio: App.Enum.AspectRatioType, width: number, height: number): SetupOption => ({
	id,
	label: `${S}.covers.${id}`,
	note: `${S}.covers.${id}_note`,
	values: { default_album_thumb_aspect_ratio: ratio },
	boxes: coverPicture(width, height),
});
const titles = (id: "always" | "hover" | "never"): SetupOption => ({
	id,
	label: `${V}.${id}`,
	note: `${S}.titles.${id}_note`,
	values: { display_thumb_album_overlay: id, display_thumb_photo_overlay: id },
	boxes: coverPicture(24, 50, id),
});
const scrolling = (id: string, mode: App.Enum.PaginationMode): SetupOption => ({
	id,
	label: `${S}.scrolling.${id}`,
	note: `${S}.scrolling.${id}_note`,
	values: { albums_pagination_ui_mode: mode, photos_pagination_ui_mode: mode },
	boxes: PAGINATION_PICTURES[mode],
});
const overlay = (id: App.Enum.ImageOverlayType, name: string): SetupOption => ({
	id,
	label: `${P}.${name}`,
	note: `${S}.photo.${id}_note`,
	values: { image_overlay_type: id },
	boxes: OVERLAY_PICTURES[id],
});
const access = (id: string, icon: string): SetupOption => ({
	id,
	label: `${S}.access.${id}`,
	note: `${S}.access.${id}_note`,
	values: { default_album_protection: id },
	icon,
});

export const SETUP_QUESTIONS: readonly SetupQuestion[] = [
	{
		id: "layout",
		area: "album",
		options: [layout("justified", "rows"), layout("square", "squares"), layout("masonry", "columns"), layout("grid", "grid")],
	},
	{ id: "covers", area: "albums", options: [cover("square", "1/1", 22, 50), cover("landscape", "3/2", 26, 38), cover("portrait", "4/5", 20, 58)] },
	{ id: "titles", area: "albums", options: [titles("always"), titles("hover"), titles("never")] },
	{
		id: "order",
		area: "albums",
		options: [
			{
				id: "newest",
				label: `${S}.order.newest`,
				note: `${S}.order.date_note`,
				values: sorting("date", "DESC"),
				boxes: THREE_PHOTOS,
				captions: () => years(0, 1, 2),
			},
			{
				id: "oldest",
				label: `${S}.order.oldest`,
				note: `${S}.order.date_note`,
				values: sorting("date", "ASC"),
				boxes: THREE_PHOTOS,
				captions: () => years(2, 1, 0),
			},
			{
				id: "title",
				label: `${S}.order.title`,
				note: `${S}.order.title_note`,
				values: sorting("title", "ASC"),
				boxes: THREE_PHOTOS,
				captions: () => ["A", "B", "C"],
			},
		],
	},
	{
		id: "scrolling",
		area: "album",
		options: [scrolling("scroll", "infinite_scroll"), scrolling("button", "load_more_button"), scrolling("pages", "page_navigation")],
	},
	{
		id: "photo",
		area: "viewer",
		options: [overlay("desc", "description"), overlay("exif", "camera"), overlay("date", "date"), overlay("none", "nothing")],
	},
	{
		id: "access",
		area: "access",
		options: [
			access("private", "lucide:lock-keyhole"),
			access("public", "lucide:globe"),
			access("public_hidden", "lucide:link"),
			access("inherit", "lucide:folder"),
		],
	},
];

type ValueOf = (key: string) => string | undefined;

/** The answer the current values already stand for; `undefined` for a mix no answer covers. */
export function matchingOption(question: SetupQuestion, value_of: ValueOf): SetupOption | undefined {
	return question.options.find((o) => Object.entries(o.values).every(([key, value]) => value_of(key) === value));
}

/** Settings the answers (question id → option id) would change. Settings the server did not return are left alone. */
export function setupChanges(answers: Readonly<Record<string, string>>, value_of: ValueOf): { key: string; value: string }[] {
	return SETUP_QUESTIONS.flatMap((q) => Object.entries(q.options.find((o) => o.id === answers[q.id])?.values ?? {}))
		.filter(([key, value]) => value_of(key) !== undefined && value_of(key) !== value)
		.map(([key, value]) => ({ key, value }));
}
