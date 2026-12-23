ProseMirror Menu – grouped generic syntax templates
==========================================================

For details have a look at https://www.dokuwiki.org/plugin:prosemirrormenu

Adds configurable syntax insertion entries to ProseMirror's existing Plugins
(puzzle) menu. It does not modify the ProseMirror plugin itself.

Configuration
-------------
Open DokuWiki Administration -> Configuration Settings -> ProseMirror Menu.
The setting "Menüeinträge" (items) is a multiline text area. If it is empty,
the plugin uses its built-in defaults for the current DokuWiki UI language.
German (de) and English (en) defaults are maintained separately in script.js;
regional variants (such as de-at or en-gb) use their base language. Other
languages fall back to English. A non-empty custom configuration overrides
the localized defaults.

Groups and separators:
- An unindented line without pipe characters starts a group heading.
- Indented lines below it are the entries in that group.
- A line containing only --- inserts a visual separator.
- A normal, non-indented syntax entry remains supported for compatibility.

Syntax entry format:
  Label|Prefix|Content/placeholder|Suffix|Icon

The @ character is an optional insertion marker in the content field:
- If text is selected, @ is replaced by the selected text.
- If no text is selected, the cursor is placed at the @ position.
- If the content field is empty, the cursor is placed between prefix and suffix.
- Without @, configured content is inserted literally.

Example:

  Textfarbe
    Rote Textfarbe|<color red>|@|</color>|🔴
    Grüne Textfarbe|<color green>|@|</color>|🟢
  ---
  WRAP
    Kasten|<WRAP box>|@|</WRAP>|📦
    Information|<WRAP info>|@|</WRAP>|ℹ️

Important limitation
--------------------
The ProseMirror public extension API places all plugin dispatchers into the
existing Plugins dropdown. It does not provide nested submenus. Group headings
and separators are therefore represented as disabled menu entries inside that
dropdown; they are visual grouping aids, not clickable actions or real nested
menus. Their exact appearance depends on the ProseMirror MenuItem styling.

Installation
------------
Update the existing plugin "prosemirrormenu" using this ZIP. Then clear the
DokuWiki cache and reload the editor with Ctrl+F5.
