/**
 * Diff Tools: editor assistant. Compares two texts line by line and inserts
 * the result in the message as a [dif] block.
 */
(function () {
	'use strict';

	// Above this many cell comparisons the exact method would use too much memory.
	var EXACT_LIMIT = 4000000;

	function splitLines(text) {
		text = String(text).replace(/\r\n?/g, '\n');
		if (text === '') {
			return [];
		}
		if (text.charAt(text.length - 1) === '\n') {
			text = text.slice(0, -1);
		}
		return text.split('\n');
	}

	/*
	 * Simple forward scan used only for very large inputs: always a valid
	 * comparison, not always the shortest one.
	 */
	function scan(a, b, out) {
		var i = 0;
		var j = 0;
		while (i < a.length || j < b.length) {
			if (i < a.length && j < b.length && a[i] === b[j]) {
				out.push({type: ' ', text: a[i]});
				i++;
				j++;
			} else if (i < a.length && b.indexOf(a[i], j) === -1) {
				out.push({type: '-', text: a[i++]});
			} else if (j < b.length) {
				out.push({type: '+', text: b[j++]});
			} else {
				out.push({type: '-', text: a[i++]});
			}
		}
	}

	/*
	 * Line comparison by longest common subsequence: the result has the fewest
	 * possible added and removed lines. Removed lines come before added ones.
	 */
	function diffLines(oldLines, newLines) {
		var out = [];
		var start = 0;
		var oldEnd = oldLines.length;
		var newEnd = newLines.length;

		while (start < oldEnd && start < newEnd && oldLines[start] === newLines[start]) {
			start++;
		}
		while (oldEnd > start && newEnd > start && oldLines[oldEnd - 1] === newLines[newEnd - 1]) {
			oldEnd--;
			newEnd--;
		}

		var i;
		for (i = 0; i < start; i++) {
			out.push({type: ' ', text: oldLines[i]});
		}

		var a = oldLines.slice(start, oldEnd);
		var b = newLines.slice(start, newEnd);
		var n = a.length;
		var m = b.length;

		if (n * m > EXACT_LIMIT) {
			scan(a, b, out);
		} else if (n && m) {
			var width = m + 1;
			var table = new Uint32Array((n + 1) * width);
			var j;
			for (i = n - 1; i >= 0; i--) {
				for (j = m - 1; j >= 0; j--) {
					table[i * width + j] = a[i] === b[j]
						? table[(i + 1) * width + j + 1] + 1
						: Math.max(table[(i + 1) * width + j], table[i * width + j + 1]);
				}
			}
			i = 0;
			j = 0;
			while (i < n && j < m) {
				if (a[i] === b[j]) {
					out.push({type: ' ', text: a[i]});
					i++;
					j++;
				} else if (table[(i + 1) * width + j] >= table[i * width + j + 1]) {
					out.push({type: '-', text: a[i++]});
				} else {
					out.push({type: '+', text: b[j++]});
				}
			}
			while (i < n) {
				out.push({type: '-', text: a[i++]});
			}
			while (j < m) {
				out.push({type: '+', text: b[j++]});
			}
		} else {
			a.forEach(function (line) { out.push({type: '-', text: line}); });
			b.forEach(function (line) { out.push({type: '+', text: line}); });
		}

		for (i = oldEnd; i < oldLines.length; i++) {
			out.push({type: ' ', text: oldLines[i]});
		}
		return out;
	}

	function hasChanges(ops) {
		return ops.some(function (op) { return op.type !== ' '; });
	}

	/*
	 * Lines of the [dif] block. Every line starts with its marker, as in a
	 * unified diff, so an unchanged line that itself begins with "-" or "+"
	 * is never mistaken for a change. With context >= 0 only that many
	 * unchanged lines are kept around each change, under "@@" headers.
	 */
	function format(ops, context) {
		if (context < 0) {
			return ops.map(function (op) { return op.type + op.text; });
		}

		var keep = [];
		var i;
		var k;
		for (i = 0; i < ops.length; i++) {
			if (ops[i].type !== ' ') {
				for (k = Math.max(0, i - context); k <= Math.min(ops.length - 1, i + context); k++) {
					keep[k] = true;
				}
			}
		}

		var lines = [];
		var oldNo = 1;
		var newNo = 1;
		i = 0;
		while (i < ops.length) {
			if (!keep[i]) {
				oldNo++;
				newNo++;
				i++;
				continue;
			}
			var body = [];
			var oldStart = oldNo;
			var newStart = newNo;
			var oldCount = 0;
			var newCount = 0;
			while (i < ops.length && keep[i]) {
				body.push(ops[i].type + ops[i].text);
				if (ops[i].type !== '+') {
					oldCount++;
					oldNo++;
				}
				if (ops[i].type !== '-') {
					newCount++;
					newNo++;
				}
				i++;
			}
			lines.push('@@ -' + (oldCount ? oldStart : oldStart - 1) + ',' + oldCount + ' +' + (newCount ? newStart : newStart - 1) + ',' + newCount + ' @@');
			lines = lines.concat(body);
		}
		return lines;
	}

	function build(oldText, newText, context) {
		var ops = diffLines(splitLines(oldText), splitLines(newText));
		return {changed: hasChanges(ops), bbcode: '[dif]\n' + format(ops, context).join('\n') + '\n[/dif]'};
	}

	window.mundophpbbDifftools = window.mundophpbbDifftools || {};
	window.mundophpbbDifftools.diffLines = diffLines;
	window.mundophpbbDifftools.format = format;
	window.mundophpbbDifftools.build = build;

	var dialog = document.getElementById('difftools-dialog');
	var opener = document.getElementById('difftools-open');
	if (!dialog || !opener || typeof dialog.showModal !== 'function') {
		return;
	}

	var oldField = document.getElementById('difftools-old');
	var newField = document.getElementById('difftools-new');
	var context = document.getElementById('difftools-context');
	var status = document.getElementById('difftools-status');

	function say(key) {
		status.textContent = key ? status.getAttribute('data-' + key) : '';
		status.hidden = !key;
	}

	function insert(text) {
		// phpBB's own helper inserts at the cursor of the message box.
		if (typeof window.insert_text === 'function') {
			window.insert_text(text);
			return;
		}
		var message = document.getElementById('message') || document.querySelector('textarea[name="message"], textarea[name="signature"]');
		if (message) {
			message.value += (message.value && !/\n$/.test(message.value) ? '\n' : '') + text;
			message.focus();
		}
	}

	// A message about the previous attempt goes away as soon as the texts change.
	[oldField, newField].forEach(function (field) {
		field.addEventListener('input', function () { say(''); });
	});

	// The button only shows where the assistant can run.
	opener.hidden = false;
	opener.addEventListener('click', function () {
		say('');
		dialog.classList.toggle('difftools-dialog--dark', window.mundophpbbDifftools.isDark ? window.mundophpbbDifftools.isDark(opener.parentNode) : false);
		dialog.showModal();
		oldField.focus();
	});

	document.getElementById('difftools-cancel').addEventListener('click', function () { dialog.close(); });
	// A click on the backdrop lands on the dialog element itself.
	dialog.addEventListener('click', function (event) {
		if (event.target === dialog) {
			dialog.close();
		}
	});

	document.getElementById('difftools-insert').addEventListener('click', function () {
		if (oldField.value === '' && newField.value === '') {
			say('empty');
			oldField.focus();
			return;
		}
		var result = build(oldField.value, newField.value, parseInt(context.value, 10));
		if (!result.changed) {
			say('identical');
			return;
		}
		dialog.close();
		insert(result.bbcode);
		oldField.value = '';
		newField.value = '';
	});
}());
