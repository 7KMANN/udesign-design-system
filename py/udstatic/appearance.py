"""ud-appearance: the Appearance section, the twin of js/static/appearance.ts (v5.2.0, Q-07).

Thème, then Densité, each a segmented ud-choice-group, in AppearanceSettings's order and words
(registry/new-york/ui/appearance-core.ts, ported here; the design system's tests hold the bytes equal).
dist/ud-static.js shows the choice kept under storage_key, applies each choice on <html> and keeps it.
Pass the tool's own storage_key, so the choice people made before carries over.
"""
from __future__ import annotations

from typing import Optional

from ._html import attr, esc
from .choice_group import choice_group

APPEARANCE_WORDS = {
    'fr': {
        'title': 'Apparence',
        'description': 'S’applique à tout l’outil, sur cet appareil.',
        'description_account': 'S’applique à tout l’outil, sur cet appareil et dans votre compte.',
        'theme': 'Thème',
        'light': 'Clair',
        'dark': 'Sombre',
        'system': 'Système',
        'theme_note': 'Système suit le réglage clair ou sombre de l’appareil.',
        'density': 'Densité',
        'automatic': 'Automatique',
        'standard': 'Standard',
        'compact': 'Compacte',
        'density_note': 'La hauteur des rangées des tableaux sur un ordinateur, 44 px en Standard et 36 px en Compacte.',
        'automatic_note': 'Automatique met {screens} en 36 px et le reste en {rest} px.',
        'touch_note': 'Un écran tactile garde 44 px.',
    },
    'en': {
        'title': 'Appearance',
        'description': 'Applies to the whole tool, on this device.',
        'description_account': 'Applies to the whole tool, on this device and in your account.',
        'theme': 'Theme',
        'light': 'Light',
        'dark': 'Dark',
        'system': 'System',
        'theme_note': 'System follows the device’s light or dark setting.',
        'density': 'Density',
        'automatic': 'Automatic',
        'standard': 'Standard',
        'compact': 'Compact',
        'density_note': 'The height of table rows on a computer, 44 px in Standard and 36 px in Compact.',
        'automatic_note': 'Automatic sets {screens} at 36 px and the rest at {rest} px.',
        'touch_note': 'A touch screen keeps 44 px.',
    },
}


def _density_note(words: dict, compact_screens: Optional[str], default_density: str) -> str:
    automatic = ''
    if compact_screens:
        rest = '36' if default_density == 'compact' else '44'
        automatic = ' ' + words['automatic_note'].replace('{screens}', compact_screens, 1).replace('{rest}', rest, 1)
    return '%s%s %s' % (words['density_note'], automatic, words['touch_note'])


def appearance(
    lang: str = 'fr',
    id: Optional[str] = None,
    storage_key: Optional[str] = None,
    default_theme: str = 'system',
    default_density: str = 'default',
    density: bool = True,
    compact_screens: Optional[str] = None,
    account: bool = False,
    heading: bool = True,
) -> str:
    """The section: its heading (unless heading=False, in a dialog that has its own), Thème and Densité."""
    words = APPEARANCE_WORDS[lang]
    base = id if id is not None else 'ud-appearance'
    product = 'compact' if default_density == 'compact' else 'default'
    automatic = bool(compact_screens)
    tag = 'section' if heading else 'div'

    def field(name: str, label: str, group: str) -> str:
        return '<div class="ud-appearance-field"%s><span class="ud-appearance-label"%s>%s</span>%s</div>' % (
            attr('data-field', name), attr('id', '%s-%s-label' % (base, name)), esc(label), group)

    out = '<%s class="ud-appearance" data-slot="appearance-settings"%s%s%s%s>' % (
        tag,
        attr('data-storage-key', storage_key if storage_key is not None else 'ud-appearance'),
        attr('data-default-theme', None if default_theme == 'system' else default_theme),
        attr('data-default-density', 'compact' if product == 'compact' else None),
        attr('aria-labelledby', '%s-title' % base if heading else None),
    )
    if heading:
        out += '<div class="ud-appearance-header"><h2 class="ud-h2 ud-appearance-title"%s>%s</h2><p class="ud-appearance-description">%s</p></div>' % (
            attr('id', '%s-title' % base), esc(words['title']), esc(words['description_account'] if account else words['description']))
    themes = [{'value': value, 'label': words[value]} for value in ('light', 'dark', 'system')]
    out += field('theme', words['theme'], choice_group(
        themes, value=default_theme, variant='segmented', labelled_by='%s-theme-label' % base, note=words['theme_note'],
        id='%s-theme' % base, lang=lang))
    if density is not False:
        densities = [{'value': 'default', 'label': words['standard']}, {'value': 'compact', 'label': words['compact']}]
        if automatic:
            densities.insert(0, {'value': 'auto', 'label': words['automatic']})
        out += field('density', words['density'], choice_group(
            densities, value='auto' if automatic else product, variant='segmented', labelled_by='%s-density-label' % base,
            note=_density_note(words, compact_screens, product), id='%s-density' % base, lang=lang))
    return out + '</%s>' % tag
