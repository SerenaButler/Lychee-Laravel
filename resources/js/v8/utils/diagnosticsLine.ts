/**
 * SPDX-License-Identifier: MIT
 * Copyright (c) 2017-2018 Tobias Reich
 * Copyright (c) 2018-2026 LycheeOrg.
 */

/**
 * Splits a line of `Diagnostics::line()` (PHP), which pads the name to 42 characters before the value.
 * A line in another form comes back whole, without value.
 */
export function parseDiagnosticsLine(line: string): { key: string; value?: string } {
	const match = /^(.{42}\S*) (.*)$/s.exec(line);
	return match === null ? { key: line.trim() } : { key: match[1].trim().replace(/:$/, ""), value: match[2] };
}
