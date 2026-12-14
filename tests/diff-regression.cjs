/* Behaviour of the comparison and of the line classification. Run: node tests/diff-regression.cjs */
'use strict';
const fs = require('fs');
const vm = require('vm');
const assert = require('assert');
const root = __dirname + '/../styles/all/template/';
const window = {addEventListener() {}, setTimeout() { return 0; }, clearTimeout() {}};
const document = {readyState: 'complete', documentElement: {}, getElementById: () => null, querySelectorAll: () => [], addEventListener() {}};
vm.runInNewContext(fs.readFileSync(root + 'difftools.js', 'utf8'), {window, document});
vm.runInNewContext(fs.readFileSync(root + 'difftools_wizard.js', 'utf8'), {window, document, Uint32Array, Math, String, parseInt});
const dt = window.mundophpbbDifftools;
const lines = (o, n, c = -1) => dt.format(dt.diffLines(o.split('\n'), n.split('\n')), c);
// Arrays come from another context, so they are compared as text.
const same = (a, b) => assert.strictEqual(JSON.stringify(a), JSON.stringify(b));
const apply = (out, keep) => out.filter(l => l[0] !== keep && l.indexOf('@@') !== 0).map(l => l.slice(1)).join('\n');

// 1. Minimal result: one line changed in the middle.
same(lines('a\nb\nc', 'a\nx\nc'), [' a', '-b', '+x', ' c']);
// 2. Additions and removals only.
same(lines('a\nc', 'a\nb\nc'), [' a', '+b', ' c']);
same(lines('a\nb\nc', 'a\nc'), [' a', '-b', ' c']);
// 3. Repeated lines (braces, blank lines) do not derail the comparison.
const before = 'function a() {\n    return 1;\n}\n\nfunction b() {\n    return 2;\n}';
const after = 'function a() {\n    return 10;\n}\n\nfunction b() {\n    return 2;\n}\n\nfunction c() {\n}';
const out = lines(before, after);
assert.strictEqual(out.filter(l => l[0] === '-').length, 1);
assert.strictEqual(out.filter(l => l[0] === '+').length, 4);
// 4. The block always rebuilds both texts.
assert.strictEqual(apply(out, '+'), before);
assert.strictEqual(apply(out, '-'), after);
// 5. Unchanged lines that begin with "-" or "+" stay unchanged when rendered.
const list = lines('- item\n+1\nx', '- item\n+1\ny');
same(list.map(dt.kindOf), ['ctx', 'ctx', 'del', 'add']);
// 6. Context: only the lines around the change, with a hunk header.
const long = Array.from({length: 30}, (_, i) => 'line ' + (i + 1));
const changed = long.slice(); changed[14] = 'changed';
const hunk = dt.format(dt.diffLines(long, changed), 3);
assert.strictEqual(hunk[0], '@@ -12,7 +12,7 @@');
assert.strictEqual(hunk.length, 9);
assert.strictEqual(dt.kindOf(hunk[0]), 'hunk');
// 7. Identical and empty inputs.
assert.strictEqual(dt.build('a\nb', 'a\nb', -1).changed, false);
assert.strictEqual(dt.build('', 'a', -1).bbcode, '[dif]\n+a\n[/dif]');
assert.strictEqual(dt.build('a\r\nb\r\n', 'a\nb', -1).changed, false);
// 8. Large inputs fall back to the forward scan and still rebuild both texts.
const bigA = Array.from({length: 2500}, (_, i) => 'a' + i);
const bigB = Array.from({length: 2500}, (_, i) => (i % 7 ? 'a' + i : 'b' + i));
const big = dt.format(dt.diffLines(bigA, bigB), -1);
assert.strictEqual(apply(big, '+'), bigA.join('\n'));
assert.strictEqual(apply(big, '-'), bigB.join('\n'));
console.log('diff-regression: ok');
