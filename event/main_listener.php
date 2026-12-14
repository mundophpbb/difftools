<?php
/**
 *
 * Diff Tools. An extension for the phpBB Forum Software package.
 *
 * @copyright (c) 2026 Chico Gois, MundoPHPBB
 * @license GNU General Public License, version 2 (GPL-2.0)
 *
 */

namespace mundophpbb\difftools\event;

use Symfony\Component\EventDispatcher\EventSubscriberInterface;

class main_listener implements EventSubscriberInterface
{
	/** Name of the BBCode and of its tag in the text formatter. */
	const BBCODE = 'DIF';

	public static function getSubscribedEvents()
	{
		return [
			'core.user_setup'                        => 'load_language',
			'core.text_formatter_s9e_configure_after' => 'configure_bbcode',
		];
	}

	/**
	 * The BBCode template and the editor assistant use this language file.
	 */
	public function load_language($event)
	{
		$lang_set_ext = $event['lang_set_ext'];
		$lang_set_ext[] = [
			'ext_name' => 'mundophpbb/difftools',
			'lang_set' => 'common',
		];
		$event['lang_set_ext'] = $lang_set_ext;
	}

	/**
	 * Register [dif] in the text formatter instead of the BBCodes table, so its
	 * content can be kept as plain text: no smilies, links or other BBCodes inside
	 * it, and line breaks are left to the <pre> element.
	 *
	 * The lines are coloured in the browser by difftools.js; without JavaScript
	 * the block is still a readable <pre>.
	 */
	public function configure_bbcode($event)
	{
		$configurator = $event['configurator'];

		// A [dif] BBCode created by hand in the ACP (as older versions asked) gives way to this one.
		if ($configurator->BBCodes->exists(self::BBCODE))
		{
			$configurator->BBCodes->delete(self::BBCODE);
		}
		if ($configurator->tags->exists(self::BBCODE))
		{
			$configurator->tags->delete(self::BBCODE);
		}

		$configurator->BBCodes->addCustom(
			'[' . self::BBCODE . ']{TEXT}[/' . self::BBCODE . ']',
			'<div class="difftools-box">'
				. '<div class="difftools-header"><span class="difftools-title">{L_DIFFTOOLS_TITLE}</span></div>'
				. '<pre class="difftools-content">{TEXT}</pre>'
			. '</div>'
		);

		$rules = $configurator->tags[self::BBCODE]->rules;
		$rules->ignoreTags();
		$rules->disableAutoLineBreaks();
		$rules->trimFirstLine();
	}
}
