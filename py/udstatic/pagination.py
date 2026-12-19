"""ud-pagination: the pages of a long list, the twin of js/static/pagination.ts (v5.2.0, Q-16).

The registry's Pagination markup (D-95, Δ-145): Previous, the numbers with their gaps, the phone's page
line, Next. href, a template with {page}, makes each control a link; without it the controls are buttons
with data-page for the page's own script. An end with nowhere to go is aria-disabled="true", with no href
and no data-page. The words and the range are the registry's PAGINATION_WORDS and paginationRange.
"""
from __future__ import annotations

import math
from typing import List, Optional, Union

from ._html import attr, esc

WORDS = {
    'fr': {'previous': 'Précédent', 'next': 'Suivant', 'page': 'Page %d sur %d', 'label': 'Pagination'},
    'en': {'previous': 'Previous', 'next': 'Next', 'page': 'Page %d of %d', 'label': 'Pagination'},
}


def pagination_range(page: Union[int, float], page_count: Union[int, float], siblings: int = 1) -> List[Union[int, str]]:
    """The numbers to show, with 'gap' where two or more pages are skipped."""
    count = max(0, int(math.floor(page_count)))
    if count == 0:
        return []
    current = min(max(1, int(math.floor(page))), count)
    if count <= 5 + siblings * 2:
        return list(range(1, count + 1))
    start = max(2, current - siblings)
    end = min(count - 1, current + siblings)
    out: List[Union[int, str]] = [1]
    if start == 3:
        out.append(2)
    elif start > 3:
        out.append('gap')
    out.extend(range(start, end + 1))
    if end == count - 2:
        out.append(count - 1)
    elif end < count - 2:
        out.append('gap')
    out.append(count)
    return out


def pagination(page: Union[int, float], page_count: Union[int, float], href: Optional[str] = None, label: Optional[str] = None,
               siblings: int = 1, lang: str = 'fr') -> str:
    """The pages: links to href's addresses ({page} the number), else buttons with data-page."""
    words = WORDS[lang]
    count = max(1, int(math.floor(page_count)))
    current = min(max(1, int(math.floor(page))), count)

    def control(target: int, content: str, cls: Optional[str], here: bool = False, off: bool = False) -> str:
        state = attr('aria-current', 'page' if here else None) + attr('aria-disabled', 'true' if off else None)
        if href is not None:
            return '<a%s%s%s>%s</a>' % (attr('class', cls), attr('href', None if off else href.replace('{page}', str(target))), state, esc(content))
        return '<button type="button"%s%s%s>%s</button>' % (attr('class', cls), attr('data-page', None if off else target), state, esc(content))

    numbers = ''.join('<span aria-hidden="true">…</span>' if item == 'gap' else control(int(item), str(item), None, here=item == current)
                      for item in pagination_range(current, count, siblings))
    return ('<nav class="ud-pagination"%s>' % attr('aria-label', label if label is not None else words['label'])
            + control(current - 1, words['previous'], 'ud-pagination-prev', off=current <= 1)
            + numbers
            + '<span class="ud-pagination-page">%s</span>' % esc(words['page'] % (current, count))
            + control(current + 1, words['next'], 'ud-pagination-next', off=current >= count)
            + '</nav>')
