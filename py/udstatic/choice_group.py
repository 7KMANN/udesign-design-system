"""ud-choice-group: one choice shown as buttons, swatches or rows, the twin of js/static/choice-group.ts.

The columns and the width it asks for are choice-group-core.ts's (the React ChoiceGroup's own), ported
here; the design system's tests hold the bytes equal. A choice is a dict: value, label, and optionally
disabled (cannot be had), swatch (a CSS background, product data) and detail (rows: a price).
"""
from __future__ import annotations

import math
import re
from typing import Dict, List, Optional, Sequence

from ._html import attr, esc, num

MAX_COLUMNS = 12
CHOICE_RANGES = [
    {'from': 0, 'fit': 1, 'most': 1},
    {'from': 8.5, 'fit': 2, 'most': 2},
    {'from': 9.25, 'fit': 2, 'most': 3},
] + [{'from': 4.5 * (i + 3) - 0.5, 'fit': i + 3, 'most': min(i + 4, MAX_COLUMNS)} for i in range(MAX_COLUMNS - 2)]

UNAVAILABLE = {'fr': 'indisponible', 'en': 'unavailable'}


def choice_columns(count: int, choice_range: Dict[str, float]) -> int:
    """The columns for count choices in one range: choiceColumns of choice-group-core.ts."""
    fit, most = int(choice_range['fit']), int(choice_range['most'])
    if count <= fit:
        return max(count, 1)

    def rows(columns: int) -> int:
        return math.ceil(count / columns)

    def last(columns: int) -> int:
        return count - (rows(columns) - 1) * columns

    def widest(keep) -> int:
        for columns in range(min(most, count - 1), 1, -1):
            if keep(columns):
                return columns
        return 0

    even = widest(lambda c: last(c) >= c - 1 and last(c) >= 2)
    filled = widest(lambda c: last(c) >= 2)
    if even and (not filled or rows(even) <= rows(filled) + 1):
        return even
    if count <= most:
        return count
    return filled or max(min(most, count), 1)


def choice_intrinsic(count: int, variant: str) -> float:
    """The width, in rem, the group asks for where its parent's width comes from its content."""
    row = count * 3.25 - 0.5 if variant == 'swatch' else count * 4.5 - 0.5
    return min(max(row, 2.75), 9.25)


def _has_detail(detail: object) -> bool:
    return detail is not None and str(detail).strip() != ''


def _choice(choice: dict, index: int, base: str, variant: str, chosen: Optional[str], stop: Optional[str], word: str, group_disabled: bool) -> str:
    unavailable = bool(choice.get('disabled'))
    detailed = variant == 'rows' and _has_detail(choice.get('detail'))
    # A row's second line describes its radio and is not part of its name (Δ-271).
    description_id = '%s-description-%d' % (base, index) if variant == 'rows' and _has_detail(choice.get('description')) else None
    parts = [choice['label']]
    if detailed:
        parts.append(str(choice['detail']))
    if unavailable:
        parts.append(word)
    name = ', '.join(str(part) for part in parts)
    # A button or a segment shows its words; a swatch or a row carries more than its label shows.
    needs_name = variant not in ('button', 'segmented') or unavailable
    opened = '<button class="ud-choice" type="button" role="radio" data-slot="choice-group-item"%s%s%s%s%s%s%s>' % (
        attr('value', choice['value']),
        attr('aria-checked', 'true' if choice['value'] == chosen else 'false'),
        attr('tabindex', '0' if choice['value'] == stop else '-1'),
        attr('data-unavailable', 'true' if unavailable else None),
        attr('disabled', unavailable or group_disabled),
        attr('aria-label', name if needs_name else None),
        attr('aria-describedby', description_id),
    )
    if variant == 'swatch':
        swatch = re.sub(r'[;{}]', '', choice.get('swatch') or 'transparent')
        inner = '<span class="ud-choice-swatch"%s></span>' % attr('style', '--swatch: ' + swatch)
    elif variant == 'rows':
        inner = '<span class="ud-choice-mark"></span><span class="ud-choice-label">%s</span>%s%s' % (
            esc(choice['label']),
            '<span class="ud-choice-detail">%s</span>' % esc(choice['detail']) if detailed else '',
            '<span class="ud-choice-description"%s>%s</span>' % (attr('id', description_id), esc(choice['description'])) if description_id else '',
        )
    elif variant == 'segmented':
        # data-text: a hidden 600 copy reserves the chosen label's width (W3-25), as the React segment does.
        inner = '<span class="ud-choice-label"%s>%s</span>' % (attr('data-text', choice['label']), esc(choice['label']))
    else:
        inner = '<span class="ud-choice-label">%s</span>' % esc(choice['label'])
    return opened + inner + '</button>'


def choice_group(
    choices: Sequence[dict],
    value: Optional[str] = None,
    variant: str = 'button',
    label: Optional[str] = None,
    labelled_by: Optional[str] = None,
    note: Optional[str] = None,
    id: Optional[str] = None,
    name: Optional[str] = None,
    disabled: bool = False,
    lang: str = 'fr',
    unavailable_label: Optional[str] = None,
) -> str:
    """The group: a role="radiogroup" of buttons; give it a label (or labelled_by), and an id with a note."""
    word = unavailable_label if unavailable_label is not None else UNAVAILABLE[lang]
    available = [choice for choice in choices if not choice.get('disabled')]
    chosen = value if value is not None and any(choice['value'] == value for choice in available) else None
    stop = chosen if chosen is not None else (None if disabled or not available else available[0]['value'])
    base = id if id is not None else name if name is not None else 'ud-choice'
    note_id = '%s-note' % base if note else None
    columns: Optional[str] = None
    if variant == 'button':
        columns = '; '.join('--choice-columns-%d: %d' % (i + 1, choice_columns(len(choices), r)) for i, r in enumerate(CHOICE_RANGES))
    intrinsic = choice_intrinsic(len(choices), variant)
    items = ''.join(_choice(choice, index, base, variant, chosen, stop, word, disabled) for index, choice in enumerate(choices))
    out: List[str] = [
        '<div class="ud-choice-group"%s data-slot="choice-group"%s%s%s>' % (
            attr('id', id), attr('data-variant', variant), attr('data-name', name), attr('style', '--choice-intrinsic: %srem' % num(intrinsic))),
        '<div class="ud-choice-group-items" role="radiogroup" data-slot="choice-group-items"%s%s%s%s%s%s>' % (
            attr('data-variant', variant), attr('aria-label', label), attr('aria-labelledby', labelled_by),
            attr('aria-describedby', note_id), attr('aria-disabled', 'true' if disabled else None), attr('style', columns)),
        items,
        '</div>',
    ]
    if note:
        out.append('<p class="ud-choice-group-note"%s>%s</p>' % (attr('id', note_id), esc(note)))
    if name and chosen is not None:
        out.append('<input type="hidden"%s%s%s>' % (attr('name', name), attr('value', chosen), attr('disabled', bool(disabled))))
    out.append('</div>')
    return ''.join(out)


def swatch_picker(
    choices: Sequence[dict],
    value: Optional[str] = None,
    label: Optional[str] = None,
    labelled_by: Optional[str] = None,
    note: Optional[str] = None,
    id: Optional[str] = None,
    name: Optional[str] = None,
    disabled: bool = False,
    lang: str = 'fr',
    unavailable_label: Optional[str] = None,
) -> str:
    """A product's colours as round swatches, each named in words: the swatch variant of choice_group."""
    return choice_group(choices, value=value, variant='swatch', label=label, labelled_by=labelled_by, note=note, id=id,
                        name=name, disabled=disabled, lang=lang, unavailable_label=unavailable_label)
