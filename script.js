/* Generic syntax menu extension for DokuWiki ProseMirror.
 * Configuration format: Label|Prefix|Content/placeholder|Suffix|Icon
 * Unindented lines without pipes are group headings; --- is a separator.
 * Indented lines are entries belonging to the current group.
 */
(function () {
    'use strict';

    // Keep translated defaults separately maintained here. The selected
    // language comes from DokuWiki's UI language setting (JSINFO).
    var DEFAULT_ITEMS = {
        de: 'Textfarbe\n' +
            '  Rote Textfarbe|<color red>|@|</color>|🔴\n' +
            '  Grüne Textfarbe|<color green>|@|</color>|🟢\n' +
            '  Blaue Textfarbe|<color blue>|@|</color>|🔵\n' +
            '---\n' +
            'WRAP\n' +
            '  Kasten (Box)|<WRAP box>|@|</WRAP>|📦\n' +
            '  Information|<WRAP info>|@|</WRAP>|ℹ️\n' +
            '  Tipp|<WRAP tip>|@|</WRAP>|💡\n' +
            '  Wichtig|<WRAP important>|@|</WRAP>|❗\n' +
            '  Achtung|<WRAP alert>|@|</WRAP>|🚨\n' +
            '  Warnung|<WRAP warning>|@|</WRAP>|⚠️\n' +
            '  ---\n' +
            '  Freiraum aufheben|<WRAP clear/>|||↕️\n' +
            '  Seitenumbruch|<WRAP pagebreak>||</WRAP>|📄↵\n' +
            '  Kein Seitenumbruch|<WRAP nopagebreak>||</WRAP>|📄🚫\n' +
            '---\n' +
            'Seiten einbinden\n' +
            '  Seite einbinden|{{page>|@|}}|📑\n' +
            '  Abschnitt einbinden|{{section>|@|}}|📃',
        en: 'Text color\n' +
            '  Red text|<color red>|@|</color>|🔴\n' +
            '  Green text|<color green>|@|</color>|🟢\n' +
            '  Blue text|<color blue>|@|</color>|🔵\n' +
            '---\n' +
            'WRAP\n' +
            '  Box|<WRAP box>|@|</WRAP>|📦\n' +
            '  Information|<WRAP info>|@|</WRAP>|ℹ️\n' +
            '  Tip|<WRAP tip>|@|</WRAP>|💡\n' +
            '  Important|<WRAP important>|@|</WRAP>|❗\n' +
            '  Alert|<WRAP alert>|@|</WRAP>|🚨\n' +
            '  Warning|<WRAP warning>|@|</WRAP>|⚠️\n' +
            '  ---\n' +
            '  Clear floats|<WRAP clear/>|||↕️\n' +
            '  Page break|<WRAP pagebreak>||</WRAP>|📄↵\n' +
            '  Disable page break|<WRAP nopagebreak>||</WRAP>|📄🚫\n' +
            '---\n' +
            'Include pages\n' +
            '  Include page|{{page>|@|}}|📑\n' +
            '  Include section|{{section>|@|}}|📃'
    };

    function getDefaultItems() {
        var data = window.JSINFO && window.JSINFO.prosemirrormenu
            ? window.JSINFO.prosemirrormenu
            : {};
        var language = typeof data.lang === 'string' ? data.lang.toLowerCase() : 'en';
        // Match regional variants such as de-at or en-gb.
        language = language.split(/[-_]/)[0];
        return DEFAULT_ITEMS[language] || DEFAULT_ITEMS.en;
    }

    function parseItems() {
        var configured = window.JSINFO && window.JSINFO.prosemirrormenu
            ? window.JSINFO.prosemirrormenu.items
            : '';
        if (typeof configured !== 'string' || !configured.trim()) configured = getDefaultItems();

        var result = [];
        configured.split(/\r?\n/).forEach(function (line) {
            if (!line.trim()) return;

            var trimmed = line.trim();
            if (trimmed === '---') {
                result.push({ type: 'separator' });
                return;
            }

            var indented = /^\s/.test(line);
            var parts = trimmed.split('|');
            if (parts.length === 1 && !indented) {
                result.push({ type: 'heading', label: trimmed });
                return;
            }
            if (parts.length !== 5) return;

            var label = parts[0].trim();
            if (!label) return;
            result.push({
                type: 'action',
                label: label,
                prefix: parts[1],
                content: parts[2],
                suffix: parts[3],
                icon: parts[4].trim() || '▧'
            });
        });
        return result;
    }

    function createIcon(iconText) {
        var icon = document.createElement('span');
        icon.className = 'prosemirrormenu-menu-icon';
        icon.textContent = iconText || '';
        icon.setAttribute('aria-hidden', 'true');
        icon.style.display = 'inline-block';
        icon.style.minWidth = '1.5em';
        icon.style.textAlign = 'center';
        return icon;
    }

    function insertSyntax(state, dispatch, item) {
        var selection = state.selection;
        var from = selection.from;
        var to = selection.to;
        var selectedText = state.doc.textBetween(from, to, '\n');
        var marker = item.content.indexOf('@');
        var middle = item.content;
        var cursorOffset;

        if (marker !== -1) {
            middle = item.content.slice(0, marker) + selectedText + item.content.slice(marker + 1);
            cursorOffset = item.prefix.length + marker + selectedText.length;
        } else {
            cursorOffset = item.prefix.length + middle.length;
        }

        var inserted = item.prefix + middle + item.suffix;
        if (dispatch) {
            var tr = state.tr.insertText(inserted, from, to);
            var cursor = from + cursorOffset;
            tr.setSelection(state.selection.constructor.create(tr.doc, cursor));
            dispatch(tr);
        }
        return true;
    }

    function makeDispatcher(MenuItem, item) {
        return {
            isAvailable: function () { return true; },
            getMenuItem: function () {
                if (item.type === 'heading') {
                    return new MenuItem({
                        label: '── ' + item.label + ' ──',
                        title: item.label,
                        icon: createIcon(''),
                        enable: function () { return false; },
                        command: function () { return true; }
                    });
                }
                if (item.type === 'separator') {
                    return new MenuItem({
                        label: '────────────────',
                        title: '',
                        icon: createIcon(''),
                        enable: function () { return false; },
                        command: function () { return true; }
                    });
                }

                var description = item.prefix + (item.content || '…') + item.suffix;
                return new MenuItem({
                    label: item.label,
                    title: item.label + ' – ' + description,
                    icon: createIcon(item.icon),
                    command: function (state, dispatch) {
                        return insertSyntax(state, dispatch, item);
                    }
                });
            }
        };
    }

    function register() {
        if (!window.Prosemirror || !window.Prosemirror.classes ||
            !window.Prosemirror.classes.MenuItem ||
            !Array.isArray(window.Prosemirror.pluginMenuItemDispatchers)) return false;
        if (window.Prosemirror.__menuRegistered) return true;
        window.Prosemirror.__menuRegistered = true;

        var MenuItem = window.Prosemirror.classes.MenuItem;
        parseItems().forEach(function (item) {
            window.Prosemirror.pluginMenuItemDispatchers.push(makeDispatcher(MenuItem, item));
        });
        return true;
    }

    if (!register() && window.jQuery) jQuery(document).on('PROSEMIRROR_API_INITIALIZED', register);
})();
