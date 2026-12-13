"""ud-toast-region: the page's one toast region, the twin of js/static/toast.ts's markup().

Put it once at the end of <body>: it is there from the start, so a screen reader hears the first toast
(D-51). dist/ud-static.js writes the toasts into it (udStatic.toast, udStatic.toast.undo).
"""
from __future__ import annotations

from typing import Optional

from ._html import attr

REGION = {'fr': 'Notifications', 'en': 'Notifications'}


def toast_region(lang: str = 'fr', label: Optional[str] = None) -> str:
    """The empty role="status" region the toasts go into."""
    return '<div class="ud-toast-region" role="status"%s></div>' % attr('aria-label', label if label is not None else REGION[lang])
