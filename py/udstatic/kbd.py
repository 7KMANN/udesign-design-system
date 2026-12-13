"""ud-kbd: keycaps naming a shortcut, the twin of js/static/kbd.ts.

The words are Windows' and the rest, in the page's language; on a Mac dist/ud-static.js swaps each named
key (data-ud-key) for its symbol. A keycap is decoration: the control carries aria-keyshortcuts.
"""
from __future__ import annotations

from ._html import attr, esc

KBD_KEYS = {
    'fr': {'mod': 'Ctrl', 'ctrl': 'Ctrl', 'alt': 'Alt', 'shift': 'Maj', 'enter': 'Entrée', 'escape': 'Échap', 'tab': 'Tab',
           'space': 'Espace', 'backspace': 'Retour', 'delete': 'Suppr', 'up': '↑', 'down': '↓', 'left': '←', 'right': '→'},
    'en': {'mod': 'Ctrl', 'ctrl': 'Ctrl', 'alt': 'Alt', 'shift': 'Shift', 'enter': 'Enter', 'escape': 'Esc', 'tab': 'Tab',
           'space': 'Space', 'backspace': 'Backspace', 'delete': 'Del', 'up': '↑', 'down': '↓', 'left': '←', 'right': '→'},
}


def kbd_label(key: str, lang: str = 'fr') -> str:
    """What one key shows: a named key's word, a letter in capitals, or the key as given."""
    named = key.lower()
    if named in KBD_KEYS['en']:
        return KBD_KEYS[lang][named]
    return key.upper() if len(key) == 1 else key


def _cap(key: str, lang: str, hidden: bool) -> str:
    named = key.lower() if key.lower() in KBD_KEYS['en'] else None
    return '<kbd class="ud-kbd"%s%s>%s</kbd>' % (attr('aria-hidden', 'true') if hidden else '', attr('data-ud-key', named), esc(kbd_label(key, lang)))


def kbd(keys: str, lang: str = 'fr') -> str:
    """One key ("j", "escape") or keys pressed together, joined by "+" ("mod+z")."""
    parts = [part for part in keys.split('+') if part]
    if len(parts) == 1:
        return _cap(parts[0], lang, True)
    return '<span class="ud-kbd-group" aria-hidden="true">%s</span>' % ''.join(_cap(part, lang, False) for part in parts)
