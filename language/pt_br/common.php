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
	'DIFFTOOLS_TITLE'            => 'Comparação de código',
	'DIFFTOOLS_BUTTON'           => 'Diff',
	'DIFFTOOLS_BUTTON_TITLE'     => 'Comparar duas versões de um texto: [dif]- linha removida + linha adicionada[/dif]',
	'DIFFTOOLS_WIZARD_TITLE'     => 'Comparar duas versões',
	'DIFFTOOLS_WIZARD_EXPLAIN'   => 'Cole o texto original e o texto alterado. A comparação é inserida na mensagem como um bloco [dif].',
	'DIFFTOOLS_OLD'              => 'Texto original',
	'DIFFTOOLS_NEW'              => 'Texto alterado',
	'DIFFTOOLS_CONTEXT'          => 'Linhas sem alteração em volta de cada mudança',
	'DIFFTOOLS_CONTEXT_ALL'      => 'Todas',
	'DIFFTOOLS_INSERT'           => 'Inserir comparação',
	'DIFFTOOLS_EMPTY'            => 'Cole primeiro o texto original e o texto alterado.',
	'DIFFTOOLS_IDENTICAL'        => 'Os dois textos são idênticos; não há o que comparar.',
]);
