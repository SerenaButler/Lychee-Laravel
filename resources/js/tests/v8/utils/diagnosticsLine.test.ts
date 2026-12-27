/**
 * SPDX-License-Identifier: MIT
 * Copyright (c) 2017-2018 Tobias Reich
 * Copyright (c) 2018-2026 LycheeOrg.
 */

import { describe, expect, it } from "vite-plus/test";
import { parseDiagnosticsLine } from "@/v8/utils/diagnosticsLine";

/** As `Diagnostics::line()` builds it. */
const line = (key: string, value: string) => `${key.padEnd(42)} ${value}`;

describe("parseDiagnosticsLine", () => {
	it.each([
		["PHP Version:", "8.5.14", "PHP Version"],
		["int size", "64 bits 8", "int size"],
		["a_setting_whose_name_is_longer_than_forty_two_characters:", "1", "a_setting_whose_name_is_longer_than_forty_two_characters"],
		["empty_value:", "", "empty_value"],
	])("splits %s", (key, value, name) => {
		expect(parseDiagnosticsLine(line(key, value))).toEqual({ key: name, value });
	});

	it("keeps a line in another form whole", () => {
		expect(parseDiagnosticsLine("Error: no database")).toEqual({ key: "Error: no database" });
	});
});
