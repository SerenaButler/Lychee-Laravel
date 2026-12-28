/**
 * SPDX-License-Identifier: MIT
 * Copyright (c) 2017-2018 Tobias Reich
 * Copyright (c) 2018-2026 LycheeOrg.
 */

/** The rights of a share in the order they are shown, with their icons. `cull` is Pro only. */
export const GRANT_ICONS = {
	read: "lucide:eye",
	original: "lucide:app-window",
	download: "lucide:cloud-download",
	upload: "lucide:upload",
	edit: "lucide:file-edit",
	move: "lucide:folder",
	delete: "lucide:trash",
	highlight: "lucide:flag",
	cull: "lucide:check-check",
} as const;

export type Grant = keyof typeof GRANT_ICONS;
