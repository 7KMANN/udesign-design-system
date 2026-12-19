"""udstatic: the markup of UDesign's static parts for the page generators (wave 2, W2-31, D-83).

    from udstatic import swatch_picker, dialog, toast_region

    html = swatch_picker(
        [{'value': 'noir', 'label': 'Noir', 'swatch': '#1b1b1b'},
         {'value': 'sable', 'label': 'Sable', 'swatch': '#d8c7a6', 'disabled': True}],
        value='noir', label='Couleur', name='couleur', id='couleur',
    )

Each helper writes the same bytes as the matching udStatic.markup.<part>() of dist/ud-static.js for the
same inputs (the design system's tests/static-build.test.mjs runs both), and every value goes through
html.escape. A page that uses this markup links dist/tokens.css for the look and dist/ud-static.js for
the behaviour: the keys of a choice group, a dialog's openers, the toasts. Copy this folder whole from
the design system's dist/py/udstatic; never edit the copy. Python 3.8 or later, no dependency.

    choice_group, swatch_picker   ud-choice-group (button, swatch, rows)
    product_tile                  ud-product-tile
    dialog, sheet, confirm        ud-dialog, ud-sheet, the alertdialog confirm
    toast_region                  ud-toast-region, once per page
    copy_button                   ud-copy
    checkbox                      ud-checkbox
    kbd                           ud-kbd, ud-kbd-group
    filter_bar, filter_chip,      ud-filter-bar, ud-filter-chip, ud-filter-add (v5.1.0, Δ-282)
    filter_add
    code_block                    ud-code-block; inline code is <code class="ud-code"> (v5.1.0, Δ-283)
    metric_card                   ud-metric-card, on ud-card (v5.1.0, Δ-284)
    breadcrumbs                   ud-breadcrumbs (v5.2.0, Q-16)
    description_list              ud-description-list, dense=True ud-description-list-dense (v5.2.0, Q-16)
    pagination                    ud-pagination: links with href, else buttons with data-page (v5.2.0, Q-16)
    list_row                      ud-list-row, one row; the page writes ud-list-rows around it (v5.2.0, Q-16)
    metric_group                  ud-metric-group, several metric cards in one surface (v5.2.0, Δ-306)
    appearance                    ud-appearance, the Appearance section (v5.2.0)
"""
from .appearance import appearance
from .breadcrumbs import breadcrumbs
from .checkbox import checkbox
from .choice_group import choice_group, swatch_picker
from .code_block import code_block
from .copy import copy_button
from .description_list import description_list
from .dialog import confirm, dialog, sheet
from .filter_bar import filter_add, filter_bar, filter_chip
from .kbd import kbd
from .list_row import list_row
from .pagination import pagination
from .metric_card import metric_card, metric_group
from .product_tile import product_tile
from .toast import toast_region

__all__ = [
    'appearance',
    'breadcrumbs',
    'checkbox',
    'choice_group',
    'code_block',
    'confirm',
    'copy_button',
    'description_list',
    'dialog',
    'filter_add',
    'filter_bar',
    'filter_chip',
    'kbd',
    'list_row',
    'metric_card',
    'metric_group',
    'pagination',
    'product_tile',
    'sheet',
    'swatch_picker',
    'toast_region',
]
