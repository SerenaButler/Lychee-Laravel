/**
 * SPDX-License-Identifier: MIT
 * Copyright (c) 2017-2018 Tobias Reich
 * Copyright (c) 2018-2026 LycheeOrg.
 */

/**
 * Small drawings that explain a choice: boxes in percent of the picture.
 * They stand for photos, so their colours are the same in light and dark mode.
 */
export type PictureTone = "meadow" | "sunset" | "sea" | "text" | "accent" | "frame";
export type PictureBox = { left: number; top: number; width: number; height: number; tone: PictureTone };

const box = (left: number, top: number, width: number, height: number, tone: PictureTone): PictureBox => ({ left, top, width, height, tone });

export const PHOTO_TONES: readonly PictureTone[] = ["meadow", "sunset", "sea"];

/** One large photo with a strip of small ones below, only offered for embedding. */
export const FILMSTRIP_PICTURE: readonly PictureBox[] = [
	box(20, 8, 60, 56, "sunset"),
	box(20, 70, 13, 20, "meadow"),
	box(35.7, 70, 13, 20, "sea"),
	box(51.3, 70, 13, 20, "sunset"),
	box(67, 70, 13, 20, "meadow"),
];

export const LAYOUT_PICTURES: Readonly<Record<App.Enum.PhotoLayoutType, readonly PictureBox[]>> = {
	justified: [
		box(6, 9, 34, 38, "meadow"),
		box(42, 9, 20, 38, "sunset"),
		box(64, 9, 30, 38, "sea"),
		box(6, 52, 22, 38, "sunset"),
		box(30, 52, 38, 38, "sea"),
		box(70, 52, 24, 38, "meadow"),
	],
	square: [0, 1, 2, 3, 4, 5].map((i) => box(15 + (i % 3) * 24, i > 2 ? 52 : 9, 22, 38, PHOTO_TONES[(i * 2) % 3])),
	masonry: [
		box(8, 9, 26, 28, "meadow"),
		box(8, 42, 26, 49, "sunset"),
		box(37, 9, 26, 50, "sunset"),
		box(37, 64, 26, 27, "meadow"),
		box(66, 9, 26, 36, "sea"),
		box(66, 50, 26, 41, "sunset"),
	],
	grid: [
		box(8, 9, 26, 30, "meadow"),
		box(37, 9, 26, 40, "sunset"),
		box(66, 9, 26, 24, "sea"),
		box(8, 54, 26, 36, "sunset"),
		box(37, 54, 26, 26, "meadow"),
		box(66, 54, 26, 36, "sea"),
	],
};

const OPENED_PHOTO = box(14, 8, 72, 84, "sea");
export const OVERLAY_PICTURES: Readonly<Record<App.Enum.ImageOverlayType, readonly PictureBox[]>> = {
	desc: [OPENED_PHOTO, box(18, 66, 34, 6, "text"), box(18, 76, 48, 5, "text")],
	exif: [OPENED_PHOTO, box(18, 66, 12, 6, "text"), box(33, 66, 12, 6, "text"), box(48, 66, 12, 6, "text"), box(18, 76, 30, 5, "text")],
	date: [OPENED_PHOTO, box(18, 76, 24, 6, "text")],
	none: [OPENED_PHOTO],
};

export const PAGINATION_PICTURES: Readonly<Record<App.Enum.PaginationMode, readonly PictureBox[]>> = {
	infinite_scroll: [box(20, 8, 60, 24, "meadow"), box(20, 38, 60, 24, "sunset"), box(20, 68, 60, 24, "sea")],
	load_more_button: [box(20, 8, 60, 24, "meadow"), box(20, 38, 60, 24, "sunset"), box(36, 74, 28, 14, "accent")],
	page_navigation: [
		box(20, 8, 60, 24, "meadow"),
		box(20, 38, 60, 24, "sunset"),
		...[34, 43, 52, 61].map((left, i) => box(left, 75, 7, 12, i === 0 ? "accent" : "frame")),
	],
};

/** Albums as covers or as a list. */
export const VIEW_PICTURES: Readonly<Record<string, readonly PictureBox[]>> = {
	grid: LAYOUT_PICTURES.square,
	list: [10, 38, 66].flatMap((top, i) => [
		box(14, top, 16, 22, PHOTO_TONES[i]),
		box(35, top + 4, 34, 5, "frame"),
		box(35, top + 13, 22, 4, "frame"),
	]),
};

/** A cover with its count badge; the wide part stands for the photo count, the narrow one for the album count. */
const badge = (first: [number, number, number, number], second: [number, number, number, number]): PictureBox[] => [
	box(24, 8, 52, 84, "meadow"),
	box(...first, "text"),
	box(...second, "accent"),
];
export const BADGE_PICTURES: Readonly<Record<string, readonly PictureBox[]>> = {
	column: badge([60, 56, 12, 13], [60, 73, 12, 13]),
	"column-reverse": badge([60, 73, 12, 13], [60, 56, 12, 13]),
	row: badge([46, 73, 12, 13], [60, 73, 12, 13]),
	"row-reverse": badge([60, 73, 12, 13], [46, 73, 12, 13]),
};

const SCREEN = box(8, 6, 84, 88, "sea");

export const HEADER_PICTURES: Readonly<Record<string, readonly PictureBox[]>> = {
	half_screen: [box(8, 6, 84, 42, "sea"), ...[8, 37, 66].map((left, i) => box(left, 54, 26, 40, PHOTO_TONES[i]))],
	full_screen: [SCREEN],
};

export const LANDING_PICTURES: Readonly<Record<string, readonly PictureBox[]>> = {
	classic: [SCREEN, box(12, 11, 22, 7, "text"), box(37, 68, 26, 12, "accent")],
	portfolio: [box(8, 6, 84, 54, "sea"), box(30, 26, 40, 10, "text"), ...[8, 37, 66].map((left, i) => box(left, 66, 26, 28, PHOTO_TONES[i]))],
	meridian: [SCREEN, box(49.4, 6, 1.2, 88, "text"), box(12, 11, 22, 7, "text"), box(53, 46, 18, 7, "accent")],
	studio: [SCREEN, box(62, 20, 24, 60, "frame"), box(66, 62, 16, 9, "accent"), box(14, 44, 34, 9, "text")],
};

export const LOGIN_PICTURES: Readonly<Record<string, readonly PictureBox[]>> = {
	side: [SCREEN, box(62, 20, 24, 60, "frame"), box(66, 62, 16, 9, "accent")],
	center: [SCREEN, box(38, 20, 24, 60, "frame"), box(42, 62, 16, 9, "accent")],
};

/** Three covers of the given size (percent), with a title each, on the hovered one only, or without. */
export function coverPicture(width: number, height: number, titles: "always" | "hover" | "never" = "never"): PictureBox[] {
	return PHOTO_TONES.flatMap((tone, i) => {
		const left = 50 + (i - 1) * (width + 5) - width / 2;
		const top = 50 - height / 2;
		const hovered = titles === "hover" && i === 1;
		return [
			...(hovered ? [box(left - 1.5, top - 3, width + 3, height + 6, "accent")] : []),
			box(left, top, width, height, tone),
			...(titles === "always" || hovered ? [box(left + 2, top + height - 14, width * 0.6, 7, "text")] : []),
		];
	});
}

/** One cover in its shape, at the same area for every ratio; `pictureRatio` is width / height of the picture itself. */
export function ratioPicture(ratio: App.Enum.AspectRatioType, pictureRatio: number): PictureBox[] {
	const [w, h] = ratio.split("/").map(Number);
	const height = Math.min(84, 68 / Math.sqrt(w / h));
	const width = (height * (w / h)) / pictureRatio;
	return [box(50 - width / 2, 50 - height / 2, width, height, "meadow")];
}

/** A photo with a text box in one corner or in the middle, for "top_left" … "center". */
export function positionPicture(position: string): PictureBox[] {
	const left = position.endsWith("left") ? 14 : position.endsWith("right") ? 56 : 35;
	const top = position.startsWith("top") ? 14 : position.startsWith("bottom") ? 66 : 40;
	return [box(8, 6, 84, 88, "sea"), box(left, top, 30, 20, "text")];
}
