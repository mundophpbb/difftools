# Changelog

## 1.1.1 - 2026-12-14

- Fix: on styles with a light/dark switch, a block kept the colours of the scheme that was
  active when the page loaded. The blocks now follow the switch without a page reload.

## 1.1.0 - 2026-12-14

- Register `[dif]` through the text formatter instead of a row in the BBCodes table. No
  BBCode has to be created in the ACP, and smilies, links and other BBCodes are no longer
  processed inside the block.
- Fix the 1.0.0 migration, which failed with an SQL error on boards without a hand-made
  `[dif]` BBCode. A hand-made `[dif]` BBCode is removed on update; posts are not changed.
- Load the stylesheet and the scripts (neither was loaded in 1.0.0). The colouring script
  ships with the extension instead of being pasted in the BBCode.
- Classify lines by their first character only: an unchanged line that begins with `-` or
  `+` is no longer shown as a change.
- Editor assistant: exact line comparison (fewest added and removed lines), option to keep
  only a few unchanged lines around each change, insertion at the cursor, messages for
  empty and identical texts. It is a native dialog: Esc closes it and focus stays inside.
- New look for the block with added/removed counters, dark style support and a layout
  that fits phones.
- Add the Brazilian Portuguese language pack, license.txt and tests. All files use LF
  line endings; the license is GPL-2.0-only.
