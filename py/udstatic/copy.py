"""ud-copy: a button that copies a text, the twin of js/static/copy.ts.

value is the text to copy; or from_id names the element that shows it, which dist/ud-static.js copies
and, when the clipboard refuses, selects.
"""
from __future__ import annotations

from typing import Optional

from ._html import attr, esc

WORDS = {'fr': 'Copier', 'en': 'Copy'}


def copy_button(value: Optional[str] = None, from_id: Optional[str] = None, label: Optional[str] = None,
                variant: str = 'outline', lang: str = 'fr') -> str:
    """The button: outline by default, secondary or ghost; never the accent."""
    data = value if value is not None else (None if from_id else '')
    return '<button class="ud-btn ud-btn-%s ud-copy" type="button"%s%s><span class="ud-copy-label">%s</span></button>' % (
        variant, attr('data-ud-copy', data), attr('data-ud-copy-from', from_id), esc(label if label is not None else WORDS[lang]))
