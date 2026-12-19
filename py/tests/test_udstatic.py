"""The Python helpers of py/udstatic: markup, escaping, the choice group's columns.

    python -m unittest discover -s py/tests

The byte-for-byte check against dist/ud-static.js is tests/static-build.test.mjs, which runs
render_cases.py; these tests stand alone, with no Node.
"""
import json
import os
import sys
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))

import udstatic  # noqa: E402
from udstatic import _html  # noqa: E402
from udstatic.choice_group import CHOICE_RANGES, choice_columns, choice_intrinsic  # noqa: E402
from render_cases import render  # noqa: E402

SIZES = [{'value': v, 'label': v} for v in ('S', 'M', 'L', 'XL')]


class Escaping(unittest.TestCase):
    def test_escape_is_html_escape_with_quotes(self):
        self.assertEqual(_html.esc('<a href="x">L\'été & co</a>'), '&lt;a href=&quot;x&quot;&gt;L&#x27;été &amp; co&lt;/a&gt;')
        self.assertEqual(_html.esc(None), '')

    def test_attributes(self):
        self.assertEqual(_html.attr('hidden', True), ' hidden')
        self.assertEqual(_html.attr('hidden', False), '')
        self.assertEqual(_html.attr('id', None), '')
        self.assertEqual(_html.attr('data-n', 4), ' data-n="4"')
        self.assertEqual(_html.num(9.25), '9.25')
        self.assertEqual(_html.num(4.0), '4')

    def test_every_value_is_escaped(self):
        hostile = '"><script>alert(1)</script>'
        outputs = [
            udstatic.choice_group([{'value': hostile, 'label': hostile}], label=hostile, note=hostile, id='x', name=hostile, value=hostile),
            udstatic.swatch_picker([{'value': 'a', 'label': hostile, 'swatch': hostile}], label=hostile),
            udstatic.product_tile(hostile, meta=hostile, href=hostile, src=hostile, alt=hostile, ratio=hostile),
            udstatic.dialog('d', hostile, description=hostile, close_label=hostile),
            udstatic.sheet('s', hostile),
            udstatic.confirm('c', hostile, description=hostile, action=hostile, fields={'k': hostile}),
            udstatic.toast_region(label=hostile),
            udstatic.copy_button(value=hostile, label=hostile),
            udstatic.checkbox(label=hostile, name=hostile, value=hostile, aria_label=hostile),
            udstatic.kbd(hostile),
        ]
        for html in outputs:
            self.assertNotIn('<script>', html)
            self.assertNotIn(hostile, html)


class ChoiceGroup(unittest.TestCase):
    def test_columns_match_the_react_group(self):
        # The same cases as tests/components/choice-group.test.tsx.
        for r in CHOICE_RANGES:
            for n in range(1, int(r['fit']) + 1):
                self.assertEqual(choice_columns(n, r), n)
        at = lambda rem: [r for r in CHOICE_RANGES if r['from'] <= rem][-1]
        self.assertEqual([choice_columns(n, at(13)) for n in (5, 6, 7)], [3, 3, 4])
        self.assertEqual(choice_columns(3, at(9.25)), 3)
        self.assertEqual(choice_columns(10, at(17.5)), 5)
        self.assertEqual(choice_columns(8, at(13)), 4)
        self.assertEqual(choice_columns(4, at(13)), 2)

    def test_intrinsic_width(self):
        self.assertEqual(choice_intrinsic(1, 'button'), 4)
        self.assertEqual(choice_intrinsic(1, 'swatch'), 2.75)
        self.assertEqual(choice_intrinsic(2, 'button'), 8.5)
        self.assertEqual(choice_intrinsic(9, 'button'), 9.25)
        self.assertEqual(choice_intrinsic(2, 'swatch'), 6)

    def test_one_tab_stop_and_the_hidden_input(self):
        html = udstatic.choice_group(SIZES, value='L', label='Taille', name='taille')
        self.assertEqual(html.count('tabindex="0"'), 1)
        self.assertIn('value="L" aria-checked="true" tabindex="0"', html)
        self.assertIn('<input type="hidden" name="taille" value="L">', html)
        self.assertIn('role="radiogroup"', html)
        self.assertIn('--choice-columns-13: 4', html)

    def test_nothing_chosen_puts_the_stop_on_the_first_that_can_be_had(self):
        html = udstatic.choice_group([{'value': 'a', 'label': 'A', 'disabled': True}, {'value': 'b', 'label': 'B'}], label='x')
        self.assertIn('value="b" aria-checked="false" tabindex="0"', html)
        self.assertIn('aria-label="A, indisponible"', html)
        self.assertNotIn('type="hidden"', html)

    def test_swatch_picker_names_each_colour_in_words(self):
        html = udstatic.swatch_picker([{'value': 'noir', 'label': 'Noir', 'swatch': '#000; color: red'}], value='noir', label='Couleur')
        self.assertIn('data-variant="swatch"', html)
        self.assertIn('aria-label="Noir"', html)
        self.assertIn('style="--swatch: #000 color: red"', html)
        self.assertNotIn('--choice-columns', html)


class Overlays(unittest.TestCase):
    def test_dialog(self):
        html = udstatic.dialog('a', 'Adresse', description='Où livrer', footer='<b>x</b>')
        self.assertTrue(html.startswith('<dialog class="ud-dialog" id="a" data-size="md" aria-labelledby="a-title" aria-describedby="a-description">'))
        self.assertIn('<div class="ud-dialog-footer"><b>x</b></div>', html)
        self.assertTrue(html.endswith('<button class="ud-dialog-close" type="button" data-ud-close aria-label="Fermer"></button></dialog>'))
        self.assertNotIn('ud-dialog-close', udstatic.dialog('b', 'B', hide_close=True))

    def test_sheet_and_confirm(self):
        self.assertIn('class="ud-sheet" id="s" data-side="bottom"', udstatic.sheet('s', 'S', side='bottom'))
        html = udstatic.confirm('c', 'Supprimer 3 commandes')
        self.assertIn('role="alertdialog" data-size="sm" data-ud-confirm', html)
        self.assertIn('<form method="dialog">', html)
        self.assertIn('data-ud-close autofocus>Annuler</button><button class="ud-btn ud-btn-destructive" type="submit" value="confirm">Supprimer 3 commandes</button>', html)
        self.assertIn('ud-btn ud-btn-secondary', udstatic.confirm('t', 'Corbeille', tone='trash'))
        # D-115: a step that is not a delete confirms on the accent; Cancel still comes first, focused.
        neutral = udstatic.confirm('p', 'Passer la commande', tone='neutral')
        self.assertIn('data-ud-close autofocus>Annuler</button><button class="ud-btn ud-btn-primary" type="submit" value="confirm">Passer la commande</button>', neutral)
        self.assertIn('ud-btn ud-btn-destructive', udstatic.confirm('x', 'X', tone='unknown'))

    def test_toast_region_is_a_status_region(self):
        self.assertEqual(udstatic.toast_region(), '<div class="ud-toast-region" role="status" aria-label="Notifications"></div>')


class SmallParts(unittest.TestCase):
    def test_copy_button(self):
        self.assertEqual(udstatic.copy_button(value='abc'), '<button class="ud-btn ud-btn-outline ud-copy" type="button" data-ud-copy="abc"><span class="ud-copy-label">Copier</span></button>')
        self.assertIn('data-ud-copy-from="code"', udstatic.copy_button(from_id='code', lang='en'))

    def test_checkbox(self):
        self.assertEqual(udstatic.checkbox(label='Inter', name='p', checked=True), '<label class="ud-checkbox-field"><input class="ud-checkbox" type="checkbox" name="p" checked><span>Inter</span></label>')
        self.assertIn('data-indeterminate="true"', udstatic.checkbox(indeterminate=True, aria_label='x'))

    def test_kbd(self):
        self.assertEqual(udstatic.kbd('mod+z'), '<span class="ud-kbd-group" aria-hidden="true"><kbd class="ud-kbd" data-ud-key="mod">Ctrl</kbd><kbd class="ud-kbd">Z</kbd></span>')
        self.assertEqual(udstatic.kbd('escape', lang='en'), '<kbd class="ud-kbd" aria-hidden="true" data-ud-key="escape">Esc</kbd>')
        self.assertIn('>Maj</kbd>', udstatic.kbd('shift+a'))


class FilterBar(unittest.TestCase):
    # Kaleb, 2026-12-18 (v510-filter-single): "English everywhere: is, is not". On a French row each
    # operator word carries lang="en"; the select's name stays French. An English row marks nothing.
    PAID = [{'value': 'paye', 'label': 'Payé'}, {'value': 'non-paye', 'label': 'Non payé'}]

    def test_french_operator_words_are_marked_english(self):
        chip = udstatic.filter_chip('status', 'Statut', self.PAID, value='paye', op='is-not')
        self.assertIn('<select class="ud-filter-chip-op" aria-label="Opérateur du filtre Statut">'
                      '<option value="is" lang="en">is</option><option value="is-not" lang="en" selected>is not</option></select>', chip)
        single = udstatic.filter_chip('paid', 'Paiement', self.PAID, value='paye', single=True)
        self.assertIn('<span class="ud-filter-chip-op" data-fixed lang="en">is</span>', single)

    def test_english_row_marks_nothing(self):
        row = udstatic.filter_bar(chips=[{'field': 's', 'label': 'Status', 'options': self.PAID, 'value': 'paye', 'op': 'is-not'},
                                         {'field': 'p', 'label': 'Paid', 'options': self.PAID, 'single': True}], lang='en')
        self.assertNotIn(' lang=', row)


class Q16Helpers(unittest.TestCase):
    # v5.2.0 (Q-16): Pages writes its specifications as (term, details) pairs; the list takes them too.
    def test_description_list_takes_pairs(self):
        self.assertEqual(udstatic.description_list([('Tissu', 'Coton'), {'term': 'Poids', 'details': '6 oz'}]),
                         '<dl class="ud-description-list"><dt>Tissu</dt><dd>Coton</dd><dt>Poids</dt><dd>6 oz</dd></dl>')

    def test_pagination_range_is_the_registrys(self):
        from udstatic.pagination import pagination_range
        self.assertEqual(pagination_range(5, 12), [1, 'gap', 4, 5, 6, 'gap', 12])
        self.assertEqual(pagination_range(3, 7), [1, 2, 3, 4, 5, 6, 7])
        self.assertEqual(pagination_range(0, 0), [])


class MetricGroup(unittest.TestCase):
    """v5.2.0 (Q-01): several metric cards in one named surface, parted by 1px lines in the CSS."""

    def test_holds_the_cards_in_order_in_a_named_group(self):
        figures = [{'label': 'Personnes', 'value': '24'}, {'label': 'Envoyées', 'value': 18, 'change': '+3', 'tone': 'positive'}]
        self.assertEqual(
            udstatic.metric_group(figures, label='Sommaire'),
            '<div class="ud-card ud-metric-group" role="group" aria-label="Sommaire">%s</div>'
            % ''.join(udstatic.metric_card(**figure) for figure in figures))

    def test_the_group_language_reaches_each_card_unless_it_sets_its_own(self):
        html = udstatic.metric_group([{'label': 'Orders', 'value': '4', 'change': '+1', 'tone': 'positive'},
                                      {'label': 'Late', 'value': '1', 'change': '+1', 'tone': 'negative', 'lang': 'fr'}], lang='en')
        self.assertTrue(html.startswith('<div class="ud-card ud-metric-group" role="group">'))
        self.assertIn('<span class="ud-metric-card-trend">up </span>', html)
        self.assertIn('<span class="ud-metric-card-trend">baisse </span>', html)


class Appearance(unittest.TestCase):
    """v5.2.0 (Q-07): the Appearance section, the twin of AppearanceSettings."""

    def test_one_order_and_both_choices_segmented(self):
        html = udstatic.appearance(compact_screens='le tableau de production')
        self.assertIn('<section class="ud-appearance" data-slot="appearance-settings" data-storage-key="ud-appearance" aria-labelledby="ud-appearance-title">', html)
        self.assertEqual(html.count('data-variant="segmented"'), 4)
        order = [html.index('>%s<' % word) for word in ('Clair', 'Sombre', 'Système', 'Automatique', 'Standard', 'Compacte')]
        self.assertEqual(order, sorted(order))
        self.assertIn('Automatique met le tableau de production en 36 px et le reste en 44 px.', html)

    def test_its_own_key_no_density_and_no_heading(self):
        html = udstatic.appearance(storage_key='xk-appearance', density=False, heading=False, lang='en')
        self.assertTrue(html.startswith('<div class="ud-appearance" data-slot="appearance-settings" data-storage-key="xk-appearance">'))
        self.assertNotIn('data-field="density"', html)
        self.assertNotIn('<h2', html)
        self.assertIn('>Light<', html)

    def test_escapes_the_screens(self):
        self.assertIn('l&#x27;écran &lt;b&gt;', udstatic.appearance(compact_screens="l'écran <b>"))


class SharedCases(unittest.TestCase):
    def test_every_shared_case_renders(self):
        with open(os.path.join(HERE, 'cases.json'), encoding='utf-8') as handle:
            cases = json.load(handle)['cases']
        self.assertGreaterEqual(len(cases), 20)
        for case in cases:
            html = render(case)
            self.assertIsInstance(html, str)
            self.assertTrue(html.startswith('<'), case['py'])


if __name__ == '__main__':
    unittest.main()
