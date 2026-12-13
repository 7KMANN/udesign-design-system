"""ud-checkbox: a native checkbox drawn as the registry's Checkbox, the twin of js/static/checkbox.ts.

With a label it sits in its ud-checkbox-field line, the whole line the press target. On a static page a
native control wearing its ud-* class is allowed, a bare one is not (ban 9, D-84).
"""
from __future__ import annotations

from typing import Optional

from ._html import attr, esc


def checkbox(label: Optional[str] = None, name: Optional[str] = None, value: Optional[str] = None, id: Optional[str] = None,
             checked: bool = False, indeterminate: bool = False, disabled: bool = False, aria_label: Optional[str] = None) -> str:
    """The box; indeterminate starts it in the "some" state through dist/ud-static.js."""
    box = '<input class="ud-checkbox" type="checkbox"%s%s%s%s%s%s%s>' % (
        attr('id', id), attr('name', name), attr('value', value), attr('checked', bool(checked)), attr('disabled', bool(disabled)),
        attr('data-indeterminate', 'true' if indeterminate else None), attr('aria-label', aria_label))
    if label is None:
        return box
    return '<label class="ud-checkbox-field">%s<span>%s</span></label>' % (box, esc(label))
