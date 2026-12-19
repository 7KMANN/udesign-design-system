"""ud-filter-bar: the static filter row, the twin of js/static/filter-bar.ts (v5.1.0, Δ-282).

A chip holds one value in a native select; a single field (Δ-281) says "is" as text. The operator words
are English in every language (Kaleb, 2026-12-18), so on a French row each option and the fixed word
carry lang="en" (operatorLang); the select's name stays French. "+ Filtre" is a
native select whose first option is the words. dist/ud-static.js sends "ud-filter-add" { field } on a
choice or Enter (never on the arrows of the closed select) and a cancelable "ud-filter-remove" { field };
the page applies the filters itself. The words are FILTER_BAR_WORDS of the registry's view-state.ts.

drawer=True (v5.2.0, Q-08) is the phone's form, the twin of FilterDrawer: a ghost "Filtres (n)" button
and a bottom ud-sheet inside the row, with "Effacer" and "Terminé". Under 768px the row shows the
button alone; dist/ud-static.js moves the chips and "+ Filtre" into the sheet while it is open and sends
a cancelable "ud-filter-clear" { fields } on "Effacer". sheet_id names the sheet, one a page.
"""
from __future__ import annotations

from typing import Any, Dict, List, Mapping, Optional, Sequence

from ._html import attr, esc
from .dialog import sheet

WORDS = {
    'fr': {'add': 'Filtre', 'addRow': 'Ajouter un filtre', 'is': 'is', 'isNot': 'is not', 'operatorLang': 'en', 'bar': 'Filtres',
           'operator': 'Opérateur du filtre %s', 'remove': 'Retirer le filtre %s', 'chip': 'Filtre %s',
           'title': 'Filtres', 'live': "Les changements s'appliquent tout de suite.", 'clear': 'Effacer', 'done': 'Terminé'},
    'en': {'add': 'Filter', 'addRow': 'Add filter', 'is': 'is', 'isNot': 'is not', 'bar': 'Filters',
           'operator': '%s filter operator', 'remove': 'Remove %s filter', 'chip': '%s filter',
           'title': 'Filters', 'live': 'Changes apply at once.', 'clear': 'Clear', 'done': 'Done'},
}


def _option(value: str, label: str, selected: bool, lang: Optional[str] = None) -> str:
    return '<option value="%s"%s%s>%s</option>' % (esc(value), attr('lang', lang), attr('selected', selected), esc(label))


def filter_chip(field: str, label: str, options: Sequence[Mapping[str, Any]], value: Optional[str] = None,
                op: str = 'is', single: bool = False, lang: str = 'fr') -> str:
    """One set filter: the field, the operator (a select, or "is" as text when single), the value, the remove."""
    words = WORDS[lang]
    op_lang = words.get('operatorLang')
    if single:
        operator = '<span class="ud-filter-chip-op" data-fixed%s>%s</span>' % (attr('lang', op_lang), esc(words['is']))
    else:
        operator = '<select class="ud-filter-chip-op" aria-label="%s">%s%s</select>' % (
            esc(words['operator'] % label), _option('is', words['is'], op != 'is-not', op_lang), _option('is-not', words['isNot'], op == 'is-not', op_lang))
    values = ''.join(_option(item['value'], item['label'], item['value'] == value) for item in options)
    return ('<span class="ud-filter-chip" role="group" aria-label="%s" data-field="%s"><span class="ud-filter-chip-field">%s</span>%s'
            '<select class="ud-filter-chip-value" aria-label="%s">%s</select>'
            '<button class="ud-filter-chip-remove" type="button" aria-label="%s"></button></span>') % (
        esc(words['chip'] % label), esc(field), esc(label), operator, esc(label), values, esc(words['remove'] % label))


def filter_add(fields: Sequence[Mapping[str, Any]], lang: str = 'fr') -> str:
    """"+ Filtre": a native select in the ghost button's look; fields are {'id', 'label'}."""
    words = WORDS[lang]
    return '<span class="ud-filter-add"><select aria-label="%s">%s%s</select></span>' % (
        esc(words['addRow']), _option('', '+ ' + words['add'], True), ''.join(_option(item['id'], item['label'], False) for item in fields))


def _drawer(id: str, count: int, lang: str) -> str:
    """The phone's button and its bottom sheet, with no close button: "Terminé" closes it, as Escape does."""
    words = WORDS[lang]
    footer = ('<button class="ud-btn ud-btn-ghost" type="button" data-ud-filter-clear%s>%s</button>'
              '<button class="ud-btn ud-btn-secondary" type="button" data-ud-close>%s</button>') % (
        attr('disabled', count == 0), esc(words['clear']), esc(words['done']))
    label = '%s (%d)' % (words['title'], count) if count else words['title']
    return ('<button class="ud-btn ud-btn-ghost ud-filter-bar-trigger" type="button"%s aria-haspopup="dialog">%s</button>' % (
        attr('data-ud-open', id), esc(label))
        + sheet(id, words['title'], description=words['live'], body='<div class="ud-filter-sheet-body"></div>', footer=footer,
                side='bottom', hide_close=True, lang=lang))


def filter_bar(chips: Optional[List[Dict[str, Any]]] = None, add: Optional[Dict[str, Any]] = None, lang: str = 'fr',
               drawer: bool = False, sheet_id: str = 'ud-filter-sheet') -> str:
    """The row: the chips (filter_chip's options, as dicts), then "+ Filtre" (filter_add's) when given.

    drawer=True folds it on a phone into "Filtres (n)" and a bottom sheet (v5.2.0, Q-08)."""
    chips = chips or []
    parts = ''.join(filter_chip(**dict(chip, lang=chip.get('lang') or lang)) for chip in chips)
    more = filter_add(**dict(add, lang=add.get('lang') or lang)) if add is not None else ''
    fold = _drawer(sheet_id, len(chips), lang) if drawer else ''
    return '<div class="ud-filter-bar" role="group" aria-label="%s"%s>%s%s%s</div>' % (
        esc(WORDS[lang]['bar']), attr('data-drawer', drawer is True), parts, more, fold)
