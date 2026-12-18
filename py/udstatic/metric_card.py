"""ud-metric-card: one figure and its change, the twin of js/static/metric-card.ts (v5.1.0, Δ-284 proposed).

On ud-card, with MetricCard's tones, directions and words (registry/new-york/ui/metric-core.ts): the
change in its metric tone with its sign, an arrow a screen reader skips (lucide's arrow-up, arrow-down
or minus, ISC licence, Lucide Icons and Contributors) and the direction word it hears instead. The card
carries no tone fill or border.
"""
from __future__ import annotations

from typing import Optional, Union

from ._html import attr, esc, num

METRIC_TREND_WORDS = {
    'fr': {'up': 'hausse', 'down': 'baisse', 'flat': 'stable'},
    'en': {'up': 'up', 'down': 'down', 'flat': 'no change'},
}
METRIC_DEFAULT_TREND = {'positive': 'up', 'negative': 'down', 'neutral': 'flat'}

_PATHS = {
    'up': '<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>',
    'down': '<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>',
    'flat': '<path d="M5 12h14"/>',
}

Text = Union[str, int, float]


def _text(value: Text) -> str:
    """A figure as JavaScript writes it (4, not 4.0), escaped."""
    return num(value) if isinstance(value, (int, float)) and not isinstance(value, bool) else esc(value)


def metric_card(label: str, value: Text, change: Optional[Text] = None, tone: str = 'neutral',
                trend: Optional[str] = None, detail: Optional[str] = None, lang: str = 'fr') -> str:
    """The card: the label, the figure, the change with its arrow and hidden word, the detail."""
    direction = trend or METRIC_DEFAULT_TREND[tone]
    moved = ''
    if change is not None and change != '':
        moved = ('<div class="ud-metric-card-change"%s%s><svg viewBox="0 0 24 24" width="16" height="16" fill="none" '
                 'stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" '
                 'aria-hidden="true">%s</svg><span class="ud-metric-card-trend">%s </span>%s</div>') % (
            attr('data-tone', tone), attr('data-trend', direction), _PATHS[direction],
            esc(METRIC_TREND_WORDS[lang][direction]), _text(change))
    note = '<div class="ud-metric-card-detail">%s</div>' % esc(detail) if detail else ''
    return '<div class="ud-card ud-metric-card"%s><p class="ud-metric-card-label">%s</p><p class="ud-metric-card-value">%s</p>%s%s</div>' % (
        attr('data-tone', tone), esc(label), _text(value), moved, note)
