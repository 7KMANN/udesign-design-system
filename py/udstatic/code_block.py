"""ud-code-block: a block of code, the twin of js/static/code-block.ts (v5.1.0, Δ-283 proposed).

The code shows exactly as written in a <pre> that is in the Tab order, so a keyboard scrolls a long
line; wrap wraps it instead. The copy is a ghost ud-copy beside the code: data-ud-copy holds the code
exactly, and data-ud-copy-from names the <code> (id), which dist/ud-static.js selects when the
clipboard refuses. Inline code in a sentence is <code class="ud-code">.
"""
from __future__ import annotations

from typing import Optional

from ._html import attr, esc
from .copy import copy_button


def code_block(code: str, id: str, label: Optional[str] = None, copy: bool = True, wrap: bool = False,
               lang: str = 'fr') -> str:
    """The block: a region named by label when there is one, the code, and its copy unless copy is False."""
    region = attr('role', 'region') + attr('aria-label', label) if label else ''
    button = copy_button(value=code, from_id=id, variant='ghost', lang=lang) if copy is not False else ''
    return '<div class="ud-code-block"%s%s><pre tabindex="0"><code%s>%s</code></pre>%s</div>' % (
        region, attr('data-wrap', wrap is True), attr('id', id), esc(code), button)
