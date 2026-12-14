<?php
/**
 *
 * Diff Tools. An extension for the phpBB Forum Software package.
 *
 * @copyright (c) 2026 Chico Gois, MundoPHPBB
 * @license GNU General Public License, version 2 (GPL-2.0)
 *
 */

namespace mundophpbb\difftools\migrations;

/**
 * Version 1.0.0 tried to insert a [dif] row in the BBCodes table. That insert
 * could not work (it named a column that does not exist), so the step is gone;
 * the class stays because boards that enabled 1.0.0 have it recorded.
 * Since 1.1.0 the BBCode is registered by the event listener.
 */
class v100 extends \phpbb\db\migration\migration
{
	public static function depends_on()
	{
		return ['\phpbb\db\migration\data\v330\v330'];
	}

	public function update_data()
	{
		return [];
	}
}
