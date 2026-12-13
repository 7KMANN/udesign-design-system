"""ud-product-tile: one product in a grid, its photo, name and one meta line, the twin of js/static/product-tile.ts.

A tile that opens a product is a link (href); one that picks a product on the page is a button with
aria-pressed. Markup only: no script.
"""
from __future__ import annotations

import re
from typing import Optional

from ._html import attr, esc


def product_tile(
    title: str,
    meta: Optional[str] = None,
    href: Optional[str] = None,
    src: Optional[str] = None,
    srcset: Optional[str] = None,
    sizes: Optional[str] = None,
    alt: Optional[str] = None,
    ratio: Optional[str] = None,
    fit: Optional[str] = None,
    selected: bool = False,
    priority: bool = False,
) -> str:
    """The tile. alt is the photo's own text; fit "cover" for a photo with a background of its own."""
    link = href is not None
    if link:
        state = attr('aria-current', 'true' if selected else None)
        opened = '<a class="ud-pressable ud-card ud-product-tile"%s%s>' % (attr('href', href), state)
    else:
        state = attr('aria-pressed', 'true' if selected else 'false')
        opened = '<button class="ud-pressable ud-card ud-product-tile" type="button"%s>' % state
    ratio_attr = attr('style', '--tile-ratio: ' + re.sub(r'[;{}]', '', ratio)) if ratio else ''
    photo = ''
    if src:
        photo = '<span class="ud-product-tile-photo"%s%s><img%s%s%s%s%s%s decoding="async"></span>' % (
            attr('data-fit', 'cover' if fit == 'cover' else None), ratio_attr,
            attr('src', src), attr('srcset', srcset), attr('sizes', sizes), attr('alt', alt if alt is not None else ''),
            attr('loading', None if priority else 'lazy'), attr('fetchpriority', 'high' if priority else None))
    # A space before the meta line, so the name reads "Heavy Tee 8 couleurs"; the flex column drops it.
    meta_html = ' <span class="ud-product-tile-meta">%s</span>' % esc(meta) if meta else ''
    return '%s%s<span class="ud-product-tile-title">%s</span>%s%s' % (opened, photo, esc(title), meta_html, '</a>' if link else '</button>')
