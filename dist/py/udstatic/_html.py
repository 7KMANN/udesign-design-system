"""The string helpers every part writes its markup with: the twins of js/static/html.ts.

An attribute that is None or False is left out, True is written bare, a number as JavaScript writes
it (9.25, 4): the bytes match dist/ud-static.js's for the same inputs.
"""
from __future__ import annotations

import html
from typing import Union

Value = Union[str, int, float, bool, None]


def esc(value: object) -> str:
    """Text or an attribute value, escaped (html.escape with quotes)."""
    return html.escape('' if value is None else str(value), quote=True)


def num(value: Union[int, float]) -> str:
    """A number as JavaScript's String() writes it: 4, not 4.0."""
    if isinstance(value, bool):
        return 'true' if value else 'false'
    if isinstance(value, float) and value.is_integer():
        return str(int(value))
    return repr(value) if isinstance(value, float) else str(value)


def attr(name: str, value: Value) -> str:
    """One attribute with its leading space, or nothing."""
    if value is None or value is False:
        return ''
    if value is True:
        return ' ' + name
    if isinstance(value, (int, float)):
        return ' %s="%s"' % (name, num(value))
    return ' %s="%s"' % (name, esc(value))
