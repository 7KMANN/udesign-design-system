"""ud-description-list: labels and their values, the twin of js/static/description-list.ts (v5.2.0, Q-16).

dense=True is a record's facts in operations (ud-description-list-dense, D-98): labels 12/16 quiet, values
14/20 in ink.
"""
from __future__ import annotations

from typing import Any, Mapping, Sequence, Union

from ._html import esc

Item = Union[Mapping[str, Any], Sequence[Any]]


def description_list(items: Sequence[Item], dense: bool = False) -> str:
    """The list: items are {'term', 'details'}, or (term, details) pairs."""
    pairs = []
    for item in items:
        term, details = (item['term'], item['details']) if isinstance(item, Mapping) else (item[0], item[1])
        pairs.append('<dt>%s</dt><dd>%s</dd>' % (esc(term), esc(details)))
    return '<dl class="ud-description-list%s">%s</dl>' % (' ud-description-list-dense' if dense is True else '', ''.join(pairs))
