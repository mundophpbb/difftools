/**
 * Diff Tools: colours the lines of every [dif] block on the page.
 *
 * The server sends <pre class="difftools-content"> with the plain text. Each
 * line becomes its own element, classified by its first character only:
 * "+" added, "-" removed, "@@" hunk header, anything else unchanged.
 */
(function () {
	'use strict';

	var BR = '\u0000';

	/*
	 * Text of a block. Blocks posted before 1.1.0 may hold <br> elements and
	 * smiley images created by the board; both are turned back into text.
	 */
	function textOf(node) {
		var out = '';
		Array.prototype.forEach.call(node.childNodes, function (child) {
			if (child.nodeType === 3) {
				out += child.nodeValue;
			} else if (child.nodeType === 1) {
				if (child.tagName === 'IMG') {
					out += child.getAttribute('alt') || '';
				} else if (child.tagName === 'BR') {
					out += BR;
				} else {
					out += textOf(child);
				}
			}
		});
		return out;
	}

	function linesOf(pre) {
		// A <br> followed by a line feed is one line break, not two.
		var text = textOf(pre).replace(/\r\n?/g, '\n').replace(new RegExp(BR + '\\n?', 'g'), '\n');
		var lines = text.split('\n');
		while (lines.length && lines[0] === '') {
			lines.shift();
		}
		while (lines.length && lines[lines.length - 1] === '') {
			lines.pop();
		}
		return lines;
	}

	function kindOf(line) {
		if (line.indexOf('@@') === 0) {
			return 'hunk';
		}
		var first = line.charAt(0);
		return first === '+' ? 'add' : first === '-' ? 'del' : 'ctx';
	}

	/*
	 * True when the element sits on a dark background, so the block can follow
	 * a dark board style without any setting.
	 */
	function isDark(element) {
		var probe = element;
		while (probe && probe.nodeType === 1) {
			var match = /rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,\/]+([\d.]+%?))?\s*\)/.exec(window.getComputedStyle(probe).backgroundColor || '');
			if (match) {
				var alpha = typeof match[4] === 'undefined' ? 1 : parseFloat(match[4]) / (match[4].indexOf('%') > -1 ? 100 : 1);
				if (alpha > 0.5) {
					return (0.299 * match[1] + 0.587 * match[2] + 0.114 * match[3]) / 255 < 0.45;
				}
			}
			probe = probe.parentNode;
		}
		return false;
	}

	function applyScheme(box) {
		box.classList.toggle('difftools-box--dark', isDark(box.parentNode));
	}

	function refreshSchemes() {
		Array.prototype.forEach.call(document.querySelectorAll('.difftools-box'), applyScheme);
	}

	/*
	 * Styles with a light/dark switch change colours without reloading the page,
	 * so the blocks are checked again whenever that may have happened: a class or
	 * attribute changed on <html>, <body> or an element around a block, a stylesheet was swapped or finished
	 * loading, or the system colour scheme changed. The later checks catch colours
	 * that fade in with a transition.
	 */
	var schemeTimers = [];
	function scheduleSchemeRefresh() {
		schemeTimers.forEach(window.clearTimeout);
		schemeTimers = [30, 400, 1200].map(function (delay) {
			return window.setTimeout(refreshSchemes, delay);
		});
	}

	function watchSchemes() {
		if (typeof window.MutationObserver === 'function') {
			var observer = new window.MutationObserver(scheduleSchemeRefresh);
			observer.observe(document.documentElement, {attributes: true});
			if (document.body) {
				observer.observe(document.body, {attributes: true});
			}
			if (document.head) {
				observer.observe(document.head, {attributes: true, childList: true, subtree: true});
			}
			// The switch may also sit on a wrapper around the posts.
			var seen = [];
			Array.prototype.forEach.call(document.querySelectorAll('.difftools-box'), function (box) {
				var parent = box.parentNode;
				while (parent && parent !== document.body && parent.nodeType === 1 && seen.indexOf(parent) === -1) {
					seen.push(parent);
					observer.observe(parent, {attributes: true});
					parent = parent.parentNode;
				}
			});
		}
		// The load event of a stylesheet does not bubble, but it can be captured.
		document.addEventListener('load', function (event) {
			if (event.target && event.target.tagName === 'LINK') {
				scheduleSchemeRefresh();
			}
		}, true);
		window.addEventListener('load', scheduleSchemeRefresh);
		if (window.matchMedia) {
			var query = window.matchMedia('(prefers-color-scheme: dark)');
			if (query.addEventListener) {
				query.addEventListener('change', scheduleSchemeRefresh);
			}
		}
	}

	function render(pre) {
		if (pre.classList.contains('is-rendered')) {
			return;
		}

		var box = pre.parentNode;
		var counts = {add: 0, del: 0};
		var fragment = document.createDocumentFragment();

		linesOf(pre).forEach(function (line) {
			var kind = kindOf(line);
			var row = document.createElement('span');
			row.className = 'difftools-line difftools-line--' + kind;
			// Never innerHTML: the line is text typed by a user.
			row.textContent = line === '' ? ' ' : line;
			fragment.appendChild(row);
			if (kind === 'add' || kind === 'del') {
				counts[kind]++;
			}
		});

		pre.textContent = '';
		pre.appendChild(fragment);
		pre.classList.add('is-rendered');

		if (box && box.classList && box.classList.contains('difftools-box')) {
			applyScheme(box);
			var header = box.querySelector('.difftools-header');
			if (header && !header.querySelector('.difftools-stats')) {
				var stats = document.createElement('span');
				stats.className = 'difftools-stats';
				var added = document.createElement('span');
				added.className = 'difftools-stats-add';
				added.textContent = '+' + counts.add;
				var removed = document.createElement('span');
				removed.className = 'difftools-stats-del';
				removed.textContent = '−' + counts.del;
				stats.appendChild(added);
				stats.appendChild(removed);
				header.appendChild(stats);
			}
		}
	}

	function renderAll(root) {
		Array.prototype.forEach.call((root || document).querySelectorAll('pre.difftools-content'), render);
	}

	window.mundophpbbDifftools = window.mundophpbbDifftools || {};
	window.mundophpbbDifftools.render = renderAll;
	window.mundophpbbDifftools.isDark = isDark;
	window.mundophpbbDifftools.kindOf = kindOf;

	function start() {
		renderAll();
		watchSchemes();
		// A style may apply the saved light/dark choice right after the page is ready.
		scheduleSchemeRefresh();
	}

	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', start);
	} else {
		start();
	}
}());
