"""ud-list-row: one row of a list, the twin of js/static/list-row.ts's markup (v5.2.0, Q-16).

The <li>; the page puts the rows in <div class="ud-list-rows"><ul aria-label="...">. The title is a link
(href), a button the page's script wires (button=True), or else a static row's text (data-static, Δ-261),
whose Space dist/ud-static.js gives to its first control. id names the meta (id-meta) and the controls
(id-controls), which describe the title, as ListRow's do.
"""
from __future__ import annotations

import re
from typing import Any, Mapping, Optional, Sequence, Union

from ._html import Value, attr, esc

_NAME = re.compile(r'^[a-z][a-z0-9-]*$', re.IGNORECASE)


def list_row(title: str, href: Optional[str] = None, button: bool = False, attrs: Optional[Mapping[str, Value]] = None,
             id: Optional[str] = None, meta: Optional[Sequence[Union[str, Mapping[str, Any]]]] = None,
             controls: Optional[str] = None) -> str:
    """One row. attrs are the title's own (data-*, aria-haspopup); meta items are text or {'text', 'drop'};
    controls is markup, already escaped."""
    meta = list(meta or [])
    meta_id = '%s-meta' % id if id and meta else None
    controls_id = '%s-controls' % id if id and controls else None
    own = ''.join(attr(name, value) for name, value in (attrs or {}).items() if _NAME.match(name))
    own += attr('aria-describedby', ' '.join(part for part in (meta_id, controls_id) if part) or None)
    is_static = href is None and button is not True
    if href is not None:
        head = '<a class="ud-list-row-title"%s%s>%s</a>' % (attr('href', href), own, esc(title))
    elif button is True:
        head = '<button type="button" class="ud-list-row-title"%s>%s</button>' % (own, esc(title))
    else:
        head = '<span class="ud-list-row-title" tabindex="0"%s>%s</span>' % (own, esc(title))
    items = ''.join('<span>%s</span>' % esc(item) if isinstance(item, str) else '<span%s>%s</span>' % (attr('data-drop', item.get('drop')), esc(item['text']))
                    for item in meta)
    second = '<span class="ud-list-row-meta"%s>%s</span>' % (attr('id', meta_id), items) if meta else ''
    tools = '<span class="ud-list-row-controls"%s>%s</span>' % (attr('id', controls_id), controls) if controls else ''
    return '<li class="ud-list-row"%s>%s%s%s</li>' % (attr('data-static', is_static), head, second, tools)
