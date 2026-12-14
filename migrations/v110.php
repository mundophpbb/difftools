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
 * Version 1.1.0: the extension registers [dif] itself. A [dif] BBCode created
 * by hand in the ACP, as the 1.0.0 instructions asked, is removed so it does
 * not appear twice (ACP list and editor button). Posts are not touched.
 */
class v110 extends \phpbb\db\migration\migration
{
	public static function depends_on()
	{
		return ['\mundophpbb\difftools\migrations\v100'];
	}

	public function update_data()
	{
		return [
			['custom', [[$this, 'remove_manual_bbcode']]],
		];
	}

	public function remove_manual_bbcode()
	{
		$sql = 'DELETE FROM ' . $this->table_prefix . "bbcodes
			WHERE bbcode_tag = 'dif'";
		$this->db->sql_query($sql);
	}
}
