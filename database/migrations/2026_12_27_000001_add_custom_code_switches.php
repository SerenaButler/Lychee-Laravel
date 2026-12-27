<?php

/**
 * SPDX-License-Identifier: MIT
 * Copyright (c) 2017-2018 Tobias Reich
 * Copyright (c) 2018-2026 LycheeOrg.
 */

declare(strict_types=1);

use App\Models\Extensions\BaseConfigMigration;

/**
 * Switches that keep the custom CSS and JS saved without loading them.
 */
return new class() extends BaseConfigMigration {
	public const ADMIN = 'Admin';

	public function getConfigs(): array
	{
		return [
			[
				'key' => 'custom_css_enabled',
				'value' => '1',
				'cat' => self::ADMIN,
				'type_range' => self::BOOL,
				'is_secret' => false,
				'description' => 'Load the custom CSS',
				'details' => 'Turned off, the code stays saved but is not loaded: everyone sees the design of Lychee itself.',
				'level' => 0,
				'order' => 200,
				'is_expert' => false,
			],
			[
				'key' => 'custom_js_enabled',
				'value' => '1',
				'cat' => self::ADMIN,
				'type_range' => self::BOOL,
				'is_secret' => false,
				'description' => 'Load the custom JS',
				'details' => 'Turned off, the code stays saved but is not loaded for anyone.',
				'level' => 0,
				'order' => 201,
				'is_expert' => false,
			],
		];
	}
};
