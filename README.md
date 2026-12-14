# Diff Tools

A phpBB 3.3 extension that adds the `[dif]` BBCode for code comparisons, with added and
removed lines highlighted, and an assistant in the message editor that builds the
comparison from two versions of a text.

## Usage

```
[dif]
 function total(items) {
-    var sum = 0;
+    let sum = 0;
     return sum;
 }
[/dif]
```

Each line is classified by its first character: `+` added, `-` removed, `@@` section
header, anything else unchanged. The content is kept as plain text: smilies, links and
other BBCodes are not processed inside the block.

The **Diff** button of the editor opens the assistant: paste the original and the changed
text and choose how many unchanged lines to keep around each change. The comparison uses
the longest common subsequence, so it shows the fewest possible added and removed lines.

## Installation

1. Copy the extension to `ext/mundophpbb/difftools`.
2. In the ACP, go to Customise > Manage extensions and enable **Diff Tools**.

No BBCode has to be created in the ACP. The extension registers `[dif]` itself.

## Updating from 1.0.0

Disable the extension, replace the files and enable it again. A `[dif]` BBCode created by
hand in the ACP, as 1.0.0 asked, is removed on update because the extension now provides
it. Posts are not changed and existing `[dif]` blocks keep working.

## Requirements

phpBB 3.3.0 or newer and PHP 7.4 or newer. The colouring needs JavaScript; without it the
block is shown as plain preformatted text.

## Tests

```
node tests/diff-regression.cjs
```

## License

GNU General Public License, version 2 (GPL-2.0).
