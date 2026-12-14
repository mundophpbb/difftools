<?php
/**
 *
 * Diff Tools. An extension for the phpBB Forum Software package.
 *
 * @copyright (c) 2026 Chico Gois, MundoPHPBB
 * @license GNU General Public License, version 2 (GPL-2.0)
 *
 */

namespace mundophpbb\difftools;

class ext extends \phpbb\extension\base
{
	/**
	 * phpBB 3.3 (s9e text formatter events) and PHP 7.4 are required.
	 */
	public function is_enableable()
	{
		$config = $this->container->get('config');

		return phpbb_version_compare($config['version'], '3.3.0', '>=') && PHP_VERSION_ID >= 70400;
	}
}
