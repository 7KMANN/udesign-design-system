"""ud-dialog, ud-sheet and the confirm: a native <dialog>, the twin of js/static/dialog.ts.

An opener carries data-ud-open="the id"; dist/ud-static.js opens it with showModal(). body and footer
are markup, already escaped (the buttons, the fields); every other value is escaped here.
"""
from __future__ import annotations

from typing import Dict, Optional

from ._html import attr, esc

WORDS = {
    'fr': {'close': 'Fermer', 'cancel': 'Annuler'},
    'en': {'close': 'Close', 'cancel': 'Cancel'},
}

# The confirm's class for each tone, as ConfirmDialog's Button variant (D-81, D-115). A tone it does not
# know stays the destructive confirm.
CONFIRM_CLASS = {'destructive': 'ud-btn-destructive', 'trash': 'ud-btn-secondary', 'neutral': 'ud-btn-primary'}


def _header(id: str, title: str, description: Optional[str]) -> str:
    text = '<p class="ud-dialog-description"%s>%s</p>' % (attr('id', id + '-description'), esc(description)) if description else ''
    return '<div class="ud-dialog-header"><h2 class="ud-dialog-title"%s>%s</h2>%s</div>' % (attr('id', id + '-title'), esc(title), text)


def _frame(cls: str, layout_attr: str, id: str, title: str, description: Optional[str], body: Optional[str], footer: Optional[str],
           close_label: Optional[str], hide_close: bool, lang: str) -> str:
    return ''.join([
        '<dialog class="%s"%s%s%s%s>' % (cls, attr('id', id), layout_attr, attr('aria-labelledby', id + '-title'),
                                          attr('aria-describedby', id + '-description' if description else None)),
        _header(id, title, description),
        body or '',
        '<div class="ud-dialog-footer">%s</div>' % footer if footer else '',
        '' if hide_close else '<button class="ud-dialog-close" type="button" data-ud-close%s></button>' % attr(
            'aria-label', close_label if close_label is not None else WORDS[lang]['close']),
        '</dialog>',
    ])


def dialog(id: str, title: str, description: Optional[str] = None, body: Optional[str] = None, footer: Optional[str] = None,
           size: str = 'md', close_label: Optional[str] = None, hide_close: bool = False, lang: str = 'fr') -> str:
    """A centred dialog, sm 320, md 480 (default) or lg 640 wide."""
    return _frame('ud-dialog', attr('data-size', size), id, title, description, body, footer, close_label, hide_close, lang)


def sheet(id: str, title: str, description: Optional[str] = None, body: Optional[str] = None, footer: Optional[str] = None,
          side: str = 'right', close_label: Optional[str] = None, hide_close: bool = False, lang: str = 'fr') -> str:
    """A sheet on the screen's edge: right (default), left, or bottom."""
    return _frame('ud-sheet', attr('data-side', side), id, title, description, body, footer, close_label, hide_close, lang)


def confirm(id: str, title: str, description: Optional[str] = None, confirm_label: Optional[str] = None,
            cancel_label: Optional[str] = None, tone: str = 'destructive', action: Optional[str] = None,
            fields: Optional[Dict[str, str]] = None, lang: str = 'fr') -> str:
    """The last step before a change that cannot come back: role="alertdialog", the title a statement the
    confirm repeats. With action the form posts there; without, it stays in the page and sends "ud-confirm".
    tone: destructive (default), a delete; trash, a secondary confirm; neutral (D-115), a step that cannot be
    taken back or sends something outside the app and deletes nothing, an accent confirm."""
    words = WORDS[lang]
    form = '<form method="post"%s>' % attr('action', action) if action else '<form method="dialog">'
    hidden = ''.join('<input type="hidden"%s%s>' % (attr('name', key), attr('value', val)) for key, val in (fields or {}).items())
    confirm_class = 'ud-btn ' + CONFIRM_CLASS.get(tone, CONFIRM_CLASS['destructive'])
    return ''.join([
        '<dialog class="ud-dialog"%s role="alertdialog" data-size="sm" data-ud-confirm%s%s>' % (
            attr('id', id), attr('aria-labelledby', id + '-title'), attr('aria-describedby', id + '-description' if description else None)),
        form,
        _header(id, title, description),
        hidden,
        '<div class="ud-dialog-footer"><button class="ud-btn ud-btn-outline" type="button" data-ud-close autofocus>%s</button>'
        '<button class="%s" type="submit" value="confirm">%s</button></div>' % (
            esc(cancel_label if cancel_label is not None else words['cancel']), confirm_class,
            esc(confirm_label if confirm_label is not None else title)),
        '</form></dialog>',
    ])
