"""ud-breadcrumbs: where a page sits, the twin of js/static/breadcrumbs.ts (v5.2.0, Q-16).

The registry's Breadcrumbs markup (D-102): the ancestors are links (or text with no address), the last
item the page itself, aria-current="page". The stylesheet draws the separators and, under 768px, the back
chevron; a static page has no menu of sibling views.
"""
from __future__ import annotations

from typing import Any, Mapping, Optional, Sequence

from ._html import attr, esc

WORDS = {'fr': {'label': "Fil d'Ariane"}, 'en': {'label': 'Breadcrumb'}}


def breadcrumbs(items: Sequence[Mapping[str, Any]], label: Optional[str] = None, lang: str = 'fr') -> str:
    """The trail: items are {'label', 'href'} from the top to the page itself, which takes no address."""
    crumbs = []
    for index, item in enumerate(items):
        own = esc(item['label'])
        if index == len(items) - 1:
            crumbs.append('<li><span aria-current="page">%s</span></li>' % own)
        elif item.get('href'):
            crumbs.append('<li><a%s>%s</a></li>' % (attr('href', item['href']), own))
        else:
            crumbs.append('<li><span>%s</span></li>' % own)
    return '<nav class="ud-breadcrumbs"%s><ol>%s</ol></nav>' % (attr('aria-label', label if label is not None else WORDS[lang]['label']), ''.join(crumbs))
