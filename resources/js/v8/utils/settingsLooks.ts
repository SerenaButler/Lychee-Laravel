/**
 * SPDX-License-Identifier: MIT
 * Copyright (c) 2017-2018 Tobias Reich
 * Copyright (c) 2018-2026 LycheeOrg.
 */

/** Colour looks of the settings page (light mode only), see `settings-looks.css`. */
export const SETTINGS_LOOKS = ["light", "pastel", "bold", "custom"] as const;
export type SettingsLook = (typeof SETTINGS_LOOKS)[number];
export const DEFAULT_LOOK = "light" satisfies SettingsLook;

/** Areas of the "custom" look; the text colours follow from the backgrounds. */
export const LOOK_AREAS = ["page", "nav", "active", "banner", "header", "panel", "preview", "accent"] as const;
export type LookColors = Record<(typeof LOOK_AREAS)[number], string>;

/** Starting points for own colours, close to the built-in looks with Lychee's standard accent colour. */
export const LOOK_PRESETS: Readonly<Record<Exclude<SettingsLook, "custom">, LookColors>> = {
	light: {
		page: "#f8fafc",
		nav: "#ffffff",
		active: "#e0f4fe",
		banner: "#e0f4fe",
		header: "#f1f5f9",
		panel: "#ffffff",
		preview: "#f1f5f9",
		accent: "#00a6f4",
	},
	pastel: {
		page: "#deebf6",
		nav: "#c3dbee",
		active: "#93cdf0",
		banner: "#bfe4fa",
		header: "#d2e6f6",
		panel: "#f6fbff",
		preview: "#d2e6f6",
		accent: "#0084d1",
	},
	bold: {
		page: "#c5d5e7",
		nav: "#1d293d",
		active: "#0069a8",
		banner: "#024a70",
		header: "#cfe4f7",
		panel: "#f1f5f9",
		preview: "#1d293d",
		accent: "#0069a8",
	},
};

const HEX = /^#[0-9a-f]{6}$/i;

/** `#RRGGBB` from what was typed (the `#` is optional), `null` while it is incomplete. */
export function normalizeHex(raw: string): string | null {
	const hex = raw.trim().startsWith("#") ? raw.trim() : `#${raw.trim()}`;
	return HEX.test(hex) ? hex.toLowerCase() : null;
}

/** Stored colours with every missing or broken value replaced. */
export function completeColors(stored: Partial<Record<string, unknown>> | null | undefined): LookColors {
	const colors = { ...LOOK_PRESETS[DEFAULT_LOOK] };
	for (const area of LOOK_AREAS) {
		const value = stored?.[area];
		colors[area] = (typeof value === "string" ? normalizeHex(value) : null) ?? colors[area];
	}
	return colors;
}

function luminance(hex: string): number {
	const [r, g, b] = [1, 3, 5].map((i) => {
		const c = parseInt(hex.slice(i, i + 2), 16) / 255;
		return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
	});
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Near-black or white, whichever has more contrast on the background. */
export function readableOn(background: string): string {
	const l = luminance(background);
	return 1.05 / (l + 0.05) > (l + 0.05) / (luminance("#0f172b") + 0.05) ? "#ffffff" : "#0f172b";
}

/** CSS variables `settings-looks.css` reads for the "custom" look. */
export function lookVariables(colors: LookColors): Record<string, string> {
	return Object.fromEntries(
		LOOK_AREAS.flatMap((area) => [
			[`--look-${area}`, colors[area]],
			[`--look-${area}-text`, readableOn(colors[area])],
		]),
	);
}
