<?php
/**
 *
 * Diff Tools. An extension for the phpBB Forum Software package.
 *
 * @copyright (c) 2026 Chico Gois, MundoPHPBB
 * @license GNU General Public License, version 2 (GPL-2.0)
 *
 */

if (!defined('IN_PHPBB'))
{
	exit;
}

if (empty($lang) || !is_array($lang))
{
	$lang = [];
}

$lang = array_merge($lang, [
	'DIFFTOOLS_TITLE'            => 'Code comparison',
	'DIFFTOOLS_BUTTON'           => 'Diff',
	'DIFFTOOLS_BUTTON_TITLE'     => 'Compare two versions of a text: [dif]- removed line + added line[/dif]',
	'DIFFTOOLS_WIZARD_TITLE'     => 'Compare two versions',
	'DIFFTOOLS_WIZARD_EXPLAIN'   => 'Paste the original text and the changed text. The comparison is inserted in your message as a [dif] block.',
	'DIFFTOOLS_OLD'              => 'Original text',
	'DIFFTOOLS_NEW'              => 'Changed text',
	'DIFFTOOLS_CONTEXT'          => 'Unchanged lines around each change',
	'DIFFTOOLS_CONTEXT_ALL'      => 'All',
	'DIFFTOOLS_INSERT'           => 'Insert comparison',
	'DIFFTOOLS_EMPTY'            => 'Paste the original and the changed text first.',
	'DIFFTOOLS_IDENTICAL'        => 'The two texts are identical; there is nothing to compare.',
]);
