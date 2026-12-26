---
'@tiptap/extension-table': patch
---

`insertTable()` and `editor.can().insertTable()` now return `false` when the selection can't hold a table, such as inside a code block or a table cell whose content doesn't allow tables.
