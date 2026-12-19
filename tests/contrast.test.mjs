import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const tokens = JSON.parse(fs.readFileSync(path.join(root, 'tokens/udesign.tokens.json'), 'utf8'));
const functional = JSON.parse(fs.readFileSync(path.join(root, 'tokens/functional.tokens.json'), 'utf8'));

function getPath(tree, dotted) {
  return dotted.split('.').reduce((node, key) => node?.[key], tree);
}

function merge(base, override) {
  if (!override || typeof override !== 'object' || Array.isArray(override)) return override ?? base;
  const result = { ...base };
  for (const [key, value] of Object.entries(override)) {
    result[key] = value && typeof value === 'object' && !Array.isArray(value) && !('$value' in value)
      ? merge(base?.[key] ?? {}, value)
      : value;
  }
  return result;
}

function resolveHex(tree, dotted, seen = new Set()) {
  assert(!seen.has(dotted), `circular token reference at ${dotted}`);
  seen.add(dotted);
  const token = getPath(tree, dotted);
  assert(token?.$value !== undefined, `missing color token ${dotted}`);
  const value = token.$value;
  if (typeof value === 'string' && value.startsWith('{') && value.endsWith('}')) {
    return resolveHex(tree, value.slice(1, -1), seen);
  }
  const hex = value?.hex ?? value;
  assert.match(hex, /^#[0-9a-f]{6}$/i, `${dotted} must resolve to a hex color`);
  return hex;
}

function luminance(hex) {
  const channels = [1, 3, 5].map((offset) => Number.parseInt(hex.slice(offset, offset + 2), 16) / 255)
    .map((channel) => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

function contrast(a, b) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

function assertPair(tree, foreground, background) {
  const ratio = contrast(resolveHex(tree, foreground), resolveHex(tree, background));
  assert(ratio >= 4.5, `${foreground} on ${background} has ${ratio.toFixed(2)}:1 contrast`);
}

function ratioOf(tree, a, b) {
  return contrast(resolveHex(tree, a), resolveHex(tree, b));
}

// Pairs that still fail with today's tokens and are fixed by a named later release. Each must keep
// failing: if one starts to pass, the test says so, and the line comes out. Keyed by theme name.
// Empty since wave 1 (W1-07): A's operations ladder in the base clears W0-14 (muted text on hover
// 5.19, on pressed 4.68) and W0-18 (the slider's range on --border #e4ded0, 3.08).
const PENDING_V4 = {};

// Boundaries the approved values do not clear on every surface, listed so a gap stays visible; a
// value that clears one is a new decision. W1-04: the dark field and control border #7c705e clears
// presentation dark's --muted (3.06), where #786c5a was 2.89 (W0-15, W0-17). Kaleb took #7c705e on
// 2026-12-12 ("Take all three (Recommended)", Δ-63). One gap stays: on the selected fill #382f25 (a
// checkbox or a field in a selected row) #7c705e is 2.71:1, in both dark profiles. #847764 would
// reach 3.00:1; that is an open question for Kaleb, not taken here.
const SELECTED_FILL_GAP = [['role.input', 'interactive.selected'], ['role.border-strong', 'interactive.selected']];
const KNOWN_BOUNDARY_GAPS = { 'brand dark': SELECTED_FILL_GAP, 'functional dark': SELECTED_FILL_GAP };

function assertOrPending(themeName, tree, foreground, background, minimum, lists = [PENDING_V4, KNOWN_BOUNDARY_GAPS]) {
  const ratio = ratioOf(tree, foreground, background);
  const known = lists.some((list) => (list[themeName] ?? []).some(([f, b]) => f === foreground && b === background));
  if (known) {
    assert(ratio < minimum, `${themeName}: ${foreground} on ${background} now passes (${ratio.toFixed(2)}:1): take it off the pending list`);
  } else {
    assert(ratio >= minimum, `${themeName}: ${foreground} on ${background} has ${ratio.toFixed(2)}:1 contrast, under ${minimum}:1`);
  }
}

const functionalLight = merge(tokens, functional);
const profiles = [
  ['brand light', tokens],
  ['brand dark', merge(tokens, tokens.dark)],
  ['functional light', functionalLight],
  ['functional dark', merge(functionalLight, merge(tokens.dark, functional.dark))],
];

for (const [themeName, tree] of profiles) {
  test(`${themeName} component text pairings meet WCAG AA`, () => {
    for (const [foreground, background] of [
      ['role.foreground', 'role.background'],
      ['role.card-foreground', 'role.card'],
      ['role.popover-foreground', 'role.popover'],
      ['role.primary-foreground', 'role.primary'],
      ['role.secondary-foreground', 'role.secondary'],
      ['role.muted-foreground', 'role.muted'],
      ['role.accent-foreground', 'role.accent'],
      ['role.destructive-foreground', 'role.destructive'],
      ['role.sidebar-foreground', 'role.sidebar'],
      ['role.sidebar-primary-foreground', 'role.sidebar-primary'],
      ['role.sidebar-accent-foreground', 'role.sidebar-accent'],
      ['surface.raised-foreground', 'surface.raised'],
      ['surface.sunken-foreground', 'surface.sunken'],
      ['surface.overlay-foreground', 'surface.overlay'],
      ['surface.console-foreground', 'surface.console'],
      ['data.tooltip-foreground', 'data.tooltip'],
    ]) assertPair(tree, foreground, background);
  });

  test(`${themeName} tone badge pairings meet WCAG AA`, () => {
    for (const tone of ['neutral', 'info', 'success', 'warning', 'danger', 'progress', 'brand']) {
      assertPair(tree, `tone.${tone}.foreground`, `tone.${tone}.surface`);
      assertPair(tree, `tone.${tone}.solid-foreground`, `tone.${tone}.solid`);
    }
  });

  // W1-24 (D-72): the icon variant has no box, so the tone's icon sits straight on the surface and
  // must read 3:1 there (a graphical object), and its word, in the text colour, 4.5:1. Every surface
  // a status sits on: the page, a card, a popover, the muted and secondary fills, both ladders'
  // hover and pressed steps, a selected row, and a card in the work panel. The tag (subtle) is the
  // tone pairing above.
  test(`${themeName} the icon badge reads on every surface it sits on`, () => {
    const surfaces = [
      'role.background', 'role.card', 'role.popover', 'role.muted', 'role.secondary',
      'role.canvas-hover', 'role.canvas-pressed', 'role.panel-hover', 'role.panel-pressed',
      'interactive.selected', 'role.panel-card', 'surface.raised',
    ];
    for (const surface of surfaces) {
      for (const tone of ['neutral', 'info', 'success', 'warning', 'danger', 'progress', 'brand']) {
        assertOrPending(themeName, tree, `tone.${tone}.foreground`, surface, 3, []);
      }
      assertPair(tree, 'role.foreground', surface);
    }
  });

  test(`${themeName} entity text pairings meet WCAG AA`, () => {
    for (let entity = 1; entity <= 4; entity += 1) {
      assertPair(tree, `entity.${entity}.foreground`, `entity.${entity}.surface`);
    }
  });

  test(`${themeName} metric text pairings meet WCAG AA`, () => {
    for (const metric of ['positive', 'negative', 'neutral']) {
      assertPair(tree, `metric.${metric}.foreground`, `metric.${metric}.surface`);
    }
  });

  // W2-37 (Δ-119): MetricCard lost its tone fill in wave 1 (D-71, Δ-77), so its change sits on the
  // card itself, white on the canvas or --panel-card in the work panel, a Dialog or a Sheet.
  test(`${themeName} a metric's change reads 4.5:1 on a card and a card in the panel`, () => {
    for (const metric of ['positive', 'negative', 'neutral']) {
      for (const surface of ['role.card', 'role.panel-card']) assertPair(tree, `metric.${metric}.foreground`, surface);
    }
  });

  // W2-33 (Δ-115): Alert's actions and dismiss sit on the tone's tint, on the alert's own ladder: a
  // secondary action rests on --card, a ghost hovers to --card, both press to --secondary-pressed
  // (the neutral hover step matches the light danger tint at 1.00:1). Each step shows on the tint
  // and against the one before it; the words hold 4.5:1 and the dismiss's X, in the tone's ink, 3:1.
  test(`${themeName} an alert's actions and dismiss read on every tone's tint`, () => {
    for (const tone of ['neutral', 'info', 'success', 'warning', 'danger', 'progress', 'brand']) {
      const tint = `tone.${tone}.surface`;
      for (const step of ['role.card', 'role.secondary-pressed']) {
        const ratio = ratioOf(tree, step, tint);
        assert(ratio >= 1.03, `${step} on the ${tone} tint is ${ratio.toFixed(2)}:1, a step that does not show`);
      }
      assertPair(tree, 'role.foreground', tint);
      for (const step of ['role.card', 'role.secondary-pressed']) assertOrPending(themeName, tree, `tone.${tone}.foreground`, step, 3, []);
    }
    for (const [a, b] of [['role.secondary-hover', 'role.card'], ['role.secondary-pressed', 'role.card'], ['role.secondary-pressed', 'role.secondary-hover']]) {
      const ratio = ratioOf(tree, a, b);
      assert(ratio >= 1.03, `${a} on ${b} is ${ratio.toFixed(2)}:1, an action step that does not show`);
    }
    for (const fill of ['role.card', 'role.secondary-hover', 'role.secondary-pressed']) {
      assertPair(tree, 'role.secondary-foreground', fill);
      assertPair(tree, 'role.foreground', fill);
    }
  });

  test(`${themeName} focus ring and switch boundary meet 3:1 on every surface`, () => {
    for (const surface of ['role.background', 'role.card', 'role.popover', 'surface.raised']) {
      for (const boundary of ['interactive.focus', 'role.muted-foreground']) {
        const ratio = contrast(resolveHex(tree, boundary), resolveHex(tree, surface));
        assert(ratio >= 3, `${boundary} on ${surface} has ${ratio.toFixed(2)}:1 contrast`);
      }
    }
  });

  // Hover and pressed are a ladder: each must show against the page floor, a
  // secondary fill, and the step before it. Equal values made hover vanish on
  // the operations floor and press vanish on a secondary button.
  test(`${themeName} hover and pressed differ from what they sit on`, () => {
    for (const [a, b] of [
      ['interactive.hover', 'role.background'], ['interactive.hover', 'role.secondary'],
      ['interactive.pressed', 'role.secondary'], ['interactive.pressed', 'interactive.hover'],
    ]) {
      const ratio = contrast(resolveHex(tree, a), resolveHex(tree, b));
      assert(ratio >= 1.03, `${a} on ${b} is ${ratio.toFixed(2)}:1, indistinguishable`);
    }
  });

  // A field marked aria-invalid draws its border in the danger foreground (Input, Textarea,
  // SelectTrigger, NativeSelect). It must read as a boundary against the field in every state
  // and against every surface a field sits on.
  test(`${themeName} an invalid field's border meets 3:1 inside and around the field`, () => {
    for (const surface of [
      'role.background', 'interactive.hover', 'interactive.pressed', 'interactive.disabled',
      'role.card', 'role.popover', 'surface.raised',
    ]) {
      const ratio = contrast(resolveHex(tree, 'tone.danger.foreground'), resolveHex(tree, surface));
      assert(ratio >= 3, `tone.danger.foreground on ${surface} has ${ratio.toFixed(2)}:1 contrast`);
    }
  });

  // W0-14: quiet text sits on the hover and pressed fills too: an inactive tab, a pressed row's
  // second line (markup the product writes, so only the token reaches it).
  test(`${themeName} muted text holds 4.5:1 on the hover and pressed fills`, () => {
    for (const fill of ['interactive.hover', 'interactive.pressed']) assertOrPending(themeName, tree, 'role.muted-foreground', fill, 4.5);
  });

  // W0-15, W0-16, W0-17: a boundary that identifies a control (a choice, a checkbox box) and a
  // field's border read 3:1 on every surface a control sits on.
  test(`${themeName} control boundaries and field borders meet 3:1 on every surface`, () => {
    for (const boundary of ['role.border-strong', 'role.input']) {
      for (const surface of ['role.background', 'role.card', 'role.muted', 'role.popover']) {
        assertOrPending(themeName, tree, boundary, surface, 3);
      }
    }
  });

  // A checkbox box or a field inside a selected row sits on the selected fill. Light clears it
  // (3.22:1); dark is the listed gap above.
  test(`${themeName} a field's border and a control boundary on the selected fill`, () => {
    for (const boundary of ['role.input', 'role.border-strong']) assertOrPending(themeName, tree, boundary, 'interactive.selected', 3);
  });

  // v5.2.0 P-01 (amends D-84): a ticked box is ink. Its fill reads 3:1 on every surface a box sits on,
  // a ticked row's fill included, and its tick, drawn in the page colour, reads 3:1 on the ink.
  test(`${themeName} a ticked checkbox's ink and its tick meet 3:1`, () => {
    for (const surface of ['role.background', 'role.card', 'role.muted', 'role.popover', 'interactive.selected']) {
      assertOrPending(themeName, tree, 'role.foreground', surface, 3);
    }
    assertOrPending(themeName, tree, 'role.background', 'role.foreground', 3);
  });

  // v5.2.0 (the ticked row's tag): on a ticked row or a selected table row a tag sits on --card, its
  // words in its tone's text, which hold AA there; the card stands off the selected fill.
  test(`${themeName} a ticked row's tag: its words hold AA on --card, which stands off the selected fill`, () => {
    for (const tone of ['neutral', 'info', 'success', 'warning', 'danger', 'progress', 'brand']) assertPair(tree, `tone.${tone}.foreground`, 'role.card');
    assert.notEqual(resolveHex(tree, 'role.card').toLowerCase(), resolveHex(tree, 'interactive.selected').toLowerCase(), 'the card is not the selected fill');
  });

  // Kaleb, 2026-12-12, dark steps "B. One colour per step (Recommended)" (Δ-61): every hover, press
  // and the well show against what they sit on, so no step is 1.00:1. A tab's hover sits in the Tabs
  // list (--muted); the dialog's close button's hover sits on the dialog (--surface-raised); the well
  // sits in a card in the panel and in the panel.
  test(`${themeName} every hover, press and the well show on what they sit on (no 1.00:1 step)`, () => {
    for (const [a, b] of [
      ['interactive.hover', 'role.muted'],
      ['interactive.hover', 'surface.raised'],
      ['interactive.hover', 'role.card'],
      ['interactive.hover', 'role.background'],
      ['interactive.hover', 'role.panel-card'],
      ['interactive.pressed', 'interactive.hover'],
      ['interactive.pressed', 'role.muted'],
      ['interactive.selected', 'interactive.pressed'],
      ['role.muted', 'role.card'],
      ['surface.sunken', 'role.card'],
      ['surface.sunken', 'role.panel-card'],
    ]) {
      const ratio = ratioOf(tree, a, b);
      assert(ratio >= 1.03, `${a} on ${b} is ${ratio.toFixed(2)}:1, a step that does not show`);
    }
  });

  // W0-18: the slider's range reads against its track and the surface; the thumb's ring against the track.
  // W0-22: a selected row's bar reads on the selected fill.
  test(`${themeName} slider parts and the selected row's bar meet 3:1`, () => {
    for (const [mark, surface] of [
      ['interactive.selected-border', 'role.border'],
      ['interactive.selected-border', 'role.background'],
      ['interactive.selected-border', 'role.card'],
      ['role.muted-foreground', 'role.border'],
      ['interactive.selected-border', 'interactive.selected'],
    ]) assertOrPending(themeName, tree, mark, surface, 3);
  });

  // W1-25 (D-74): static batch 1's patterns. ud-progress is the Slider's range on its track, so its
  // fill reads 3:1 on the track and on every surface a progress bar sits on (the pairs above hold the
  // page and a card; these add a card in the panel and the muted fill). ud-steps marks the current
  // step in ink with the page colour as its figure, and a done step with an ink check on the neutral
  // tag. ud-pagination's current page is ink on the selected fill (held above).
  test(`${themeName} the static batch 1 patterns meet their contrast`, () => {
    for (const surface of ['role.panel-card', 'role.muted', 'role.popover']) assertOrPending(themeName, tree, 'interactive.selected-border', surface, 3, []);
    assertPair(tree, 'role.background', 'role.foreground');
    assertOrPending(themeName, tree, 'role.foreground', 'tone.neutral.surface', 3, []);
    assertPair(tree, 'tone.neutral.foreground', 'tone.neutral.surface');
    for (const surface of ['role.background', 'role.card', 'role.panel-card']) assertOrPending(themeName, tree, 'role.foreground', surface, 3, []);
  });

  // W2-03 (plan 3.1): a popup (Popover, Menu, Picker, Toast) draws on --popover and scopes the
  // panel's ladder for its items, as DialogContent does. Its hover and press show on it and on each
  // other; a destructive item's word, in the danger foreground, reads on the popup at rest, hover and
  // pressed; an item's muted second line reads on the hover and pressed steps; a toast's title and
  // muted line read on --popover. A keycap (Kbd) is ink or muted text on --muted.
  test(`${themeName} popup items, toasts and keycaps meet their contrast`, () => {
    for (const [a, b] of [
      ['role.panel-hover', 'role.popover'],
      ['role.panel-pressed', 'role.popover'],
      ['role.panel-pressed', 'role.panel-hover'],
    ]) {
      const ratio = ratioOf(tree, a, b);
      assert(ratio >= 1.03, `${a} on ${b} is ${ratio.toFixed(2)}:1, a popup step that does not show`);
    }
    for (const surface of ['role.popover', 'role.panel-hover', 'role.panel-pressed']) {
      assertOrPending(themeName, tree, 'tone.danger.foreground', surface, 4.5, []);
      assertOrPending(themeName, tree, 'role.popover-foreground', surface, 4.5, []);
      assertOrPending(themeName, tree, 'role.muted-foreground', surface, 4.5, []);
    }
    assertOrPending(themeName, tree, 'role.foreground', 'role.muted', 4.5, []);
    assertOrPending(themeName, tree, 'role.muted-foreground', 'role.muted', 4.5, []);
  });

  // W0-27, W0-28: the solid buttons' three steps. Each keeps its text at 4.5:1 and each step shows
  // against the one before it, so pressed never equals hover under reduced motion.
  test(`${themeName} the accent and destructive buttons keep 4.5:1 at rest, hover and pressed`, () => {
    for (const fill of ['role.primary', 'role.primary-hover', 'role.primary-pressed']) assertPair(tree, 'role.primary-foreground', fill);
    for (const fill of ['role.destructive', 'role.destructive-hover', 'role.destructive-pressed']) assertPair(tree, 'role.destructive-foreground', fill);
    for (const [a, b] of [
      ['role.primary', 'role.primary-hover'],
      ['role.primary-hover', 'role.primary-pressed'],
      ['role.destructive', 'role.destructive-hover'],
      ['role.destructive-hover', 'role.destructive-pressed'],
    ]) {
      const ratio = ratioOf(tree, a, b);
      assert(ratio >= 1.03, `${a} to ${b} is ${ratio.toFixed(2)}:1, indistinguishable`);
    }
  });

  test(`${themeName} highlighted text stays readable`, () => {
    assertPair(tree, 'role.foreground', 'role.highlight');
  });

  // The replacements ban 28 points at: the accent and danger as text, on every surface text sits on.
  // W1-07: the wave 1 ladders (D-69, wave 1 plan 2.3). Each step shows against what it sits on and
  // against the step before it; a card in the panel and the well show against the panel.
  test(`${themeName} the canvas and panel ladders, secondary steps, the well and a raised surface each show`, () => {
    for (const [a, b, minimum] of [
      ['role.muted', 'role.card', 1.03],
      ['role.canvas-hover', 'role.background', 1.03],
      ['role.canvas-hover', 'role.muted', 1.03],
      ['role.panel-hover', 'role.card', 1.03],
      ['role.canvas-pressed', 'role.canvas-hover', 1.03],
      ['role.panel-pressed', 'role.panel-hover', 1.03],
      ['interactive.selected', 'role.canvas-pressed', 1.1],
      ['interactive.selected', 'role.panel-pressed', 1.1],
      ['role.secondary-hover', 'role.secondary', 1.03],
      ['role.secondary-pressed', 'role.secondary-hover', 1.03],
      ['surface.sunken', 'role.panel-card', 1.03],
      // W1-16 (D-71): a field inside a card in the panel takes its own fill, one step off that card
      // (white on the canvas tone in operations; in presentation the page tone on the white card).
      ['role.panel-card-field', 'role.panel-card', 1.03],
      ['interactive.hover', 'surface.raised', 1.03],
    ]) {
      const ratio = ratioOf(tree, a, b);
      assert(ratio >= minimum, `${a} on ${b} is ${ratio.toFixed(2)}:1, under ${minimum}:1`);
    }
  });

  // Δ-180 (the wave 3 skeptic's finding 9): DataTable's loading bars are --secondary, one step off
  // every surface a table sits on (--table-surface: the canvas, the work panel's card, a card, a raised
  // surface). On the operations light canvas --muted is the canvas itself. No 3:1 pair is reachable
  // with these tones, so this holds that each shows, as the ladders above do.
  test(`${themeName} a table's loading bars show on every table surface`, () => {
    for (const surface of ['role.background', 'role.card', 'role.panel-card', 'surface.raised']) {
      const ratio = ratioOf(tree, 'role.secondary', surface);
      assert(ratio >= 1.03, `role.secondary on ${surface} is ${ratio.toFixed(2)}:1, under 1.03:1`);
    }
  });

  // W1-07: text on every fill wave 1 adds. Quiet text sits on the ladders, a card in the panel,
  // secondary and selected; a secondary button's own steps carry only its label, so they are held to
  // --secondary-foreground (operations light --muted-foreground on #d6cdb9 is 3.97, and nothing
  // writes it there).
  test(`${themeName} body and quiet text hold 4.5:1 on the wave 1 fills`, () => {
    for (const fill of [
      'role.canvas-hover', 'role.canvas-pressed', 'role.panel-hover', 'role.panel-pressed', 'role.panel-card',
      'role.secondary', 'interactive.selected', 'role.muted',
    ]) {
      assertPair(tree, 'role.muted-foreground', fill);
      assertPair(tree, 'role.foreground', fill);
    }
    for (const fill of ['role.secondary-hover', 'role.secondary-pressed']) {
      assertPair(tree, 'role.secondary-foreground', fill);
      assertPair(tree, 'role.foreground', fill);
    }
  });

  // W1-07: a field's border on the surfaces wave 1 adds. The canvas hover is a surface a field sits
  // on in operations only (a hovered row, the sidebar); in presentation --canvas-hover is an alias of
  // the hover step, where #7c705e is 2.82:1 in dark (wave 1 plan 2.6 asks Kaleb about #7c705e).
  test(`${themeName} a field's border meets 3:1 on a card in the panel, secondary and the canvas hover`, () => {
    const surfaces = ['role.panel-card', 'role.panel-card-field', 'role.secondary', ...(themeName.startsWith('functional') ? ['role.canvas-hover', 'role.panel-hover'] : [])];
    for (const boundary of ['role.input', 'role.border-strong']) {
      for (const surface of surfaces) assertOrPending(themeName, tree, boundary, surface, 3);
    }
  });

  // W3-05 (D-86, proposed): a list row's states. The ring is drawn inside the row, on its own fill:
  // the hover step (a highlighted or open row), the canvas and panel hover, and the ticked fill; it
  // holds 3:1 on each. A ticked row is the selected fill, its 2px start bar and the checked box: the
  // bar holds 3:1 on the fill and on the surface beside it, so the mark is never the fill alone (ban
  // 11). The title, the meta and the ghost Pickers' words hold 4.5:1 on every fill a row takes.
  test(`${themeName} a list row's ring, ticked bar and words read on every fill it takes`, () => {
    for (const fill of ['interactive.hover', 'interactive.pressed', 'role.canvas-hover', 'role.panel-hover', 'interactive.selected']) {
      assertOrPending(themeName, tree, 'interactive.focus', fill, 3, []);
      assertPair(tree, 'role.foreground', fill);
      assertPair(tree, 'role.muted-foreground', fill);
    }
    assertPair(tree, 'interactive.selected-foreground', 'interactive.selected');
    for (const surface of ['interactive.selected', 'role.background', 'role.card']) {
      assertOrPending(themeName, tree, 'interactive.selected-border', surface, 3, []);
    }
  });

  // W3-09, W3-12 (D-89, D-95, proposed): a data table and its pages. The current page is ink on the
  // selected fill with the selected border round it, at rest and under the pointer's press. The
  // sticky header and columns take the surface under the table (the canvas, the panel's card, a
  // raised overlay): the header's muted words and the ink cells read on each. A group heading is
  // muted words and ink sums on --muted, its fold button's ring 3:1 on it.
  test(`${themeName} a data table's sticky parts, group headings and current page read`, () => {
    assertPair(tree, 'role.foreground', 'interactive.selected');
    assertOrPending(themeName, tree, 'interactive.selected-border', 'interactive.selected', 3, []);
    assertPair(tree, 'role.foreground', 'interactive.pressed');
    for (const surface of ['role.background', 'role.card', 'role.panel-card', 'surface.raised']) {
      assertPair(tree, 'role.muted-foreground', surface);
      assertPair(tree, 'role.foreground', surface);
      assertOrPending(themeName, tree, 'interactive.focus', surface, 3, []);
    }
    assertPair(tree, 'role.muted-foreground', 'role.muted');
    assertPair(tree, 'role.foreground', 'role.muted');
    assertOrPending(themeName, tree, 'interactive.focus', 'role.muted', 3, []);
  });

  // W3-17 and W3-21 (D-90, D-92, proposed): a filter chip's parts sit on --secondary and take its
  // hover and pressed steps. The ring is drawn just outside the part (the pressed step holds 2.61:1
  // with the ring in operations light, so it never carries it), over the 1px gap and the next part's
  // edge, or the surface at the chip's ends: it holds 3:1 on --secondary and each surface. The quiet text (the
  // operator and the remove's x at rest) holds 4.5:1 on --secondary only: on a step the part takes the
  // ink. An underline tab's quiet label reads on the page, a card and a card in the panel, its 2px
  // current bar holds 3:1 on each, and the ink and the ring read on the tones its box takes. The
  // search's clear button rests in the quiet colour on the field and takes the ink on its steps.
  test(`${themeName} a filter chip's words and ring, and an underline tab's label and bar, read where they sit`, () => {
    for (const fill of ['role.secondary', 'role.secondary-hover', 'role.secondary-pressed']) {
      assertPair(tree, 'role.secondary-foreground', fill);
    }
    assertPair(tree, 'role.muted-foreground', 'role.secondary');
    assertOrPending(themeName, tree, 'interactive.focus', 'role.secondary', 3, []);
    for (const surface of ['role.background', 'role.card', 'role.panel-card']) {
      assertOrPending(themeName, tree, 'interactive.focus', surface, 3, []);
      assertPair(tree, 'role.muted-foreground', surface);
      assertPair(tree, 'role.foreground', surface);
      assertOrPending(themeName, tree, 'interactive.selected-border', surface, 3, []);
    }
    for (const fill of ['interactive.hover', 'interactive.pressed', 'role.canvas-hover', 'role.canvas-pressed']) {
      assertPair(tree, 'role.foreground', fill);
      assertOrPending(themeName, tree, 'interactive.focus', fill, 3, []);
    }
  });

  // W3-25 (D-93, proposed, amends D-49): the segmented ChoiceGroup. Its labels sit on the track (--muted,
  // --panel-card-field in a card in the panel) and on its hover and pressed steps (the secondary ladder);
  // the chosen label sits on the knob (--card, --panel-card in the panel). The knob's edge
  // (--interactive-selected-border) marks the choice, so it holds 3:1 on the track, never the fill alone
  // (ban 11). The track's own 1px edge (--border) is decoration: the knob and the label carry the state.
  test(`${themeName} a segmented choice's labels read on the track and its steps, the knob's edge on the track`, () => {
    for (const fill of ['role.muted', 'role.panel-card-field', 'role.secondary-hover', 'role.secondary-pressed', 'role.card', 'role.panel-card']) {
      assertPair(tree, 'role.foreground', fill);
    }
    for (const track of ['role.muted', 'role.panel-card-field']) {
      assertOrPending(themeName, tree, 'interactive.selected-border', track, 3, []);
    }
  });

  // W3-24 (D-93, proposed): a ToggleGroup's toggle. Off, its 1px --border-strong edge holds 3:1 on the
  // surfaces it sits on (the popover that holds Display, the card, the page); on, the selected fill,
  // its edge and the check in the selected words. W3-27: a view tab's words, quiet at rest, hold 4.5:1
  // on the view bar and on the hover and pressed steps.
  test(`${themeName} a toggle's edge, a pressed toggle and a view tab read on their surfaces`, () => {
    for (const surface of ['role.popover', 'role.card', 'role.background']) {
      assertOrPending(themeName, tree, 'role.border-strong', surface, 3);
      assertPair(tree, 'role.foreground', surface);
    }
    assertPair(tree, 'interactive.selected-foreground', 'interactive.selected');
    for (const surface of ['interactive.selected', 'role.popover']) {
      assertOrPending(themeName, tree, 'interactive.selected-border', surface, 3, []);
    }
    for (const fill of ['role.card', 'role.background', 'interactive.hover', 'interactive.pressed']) {
      assertPair(tree, 'role.muted-foreground', fill);
    }
  });

  // W3-34 (D-95, proposed): the React Progress is ud-progress, so its fill reads 3:1 on its track and on
  // each surface a bar sits on: the record's card, a card in the panel, the page. W3-33: an EmptyState's
  // words read on the surface it sits on in operations (no sunken box there) and in the presentation
  // box, and its icon is the neutral tag. W3-31: the command menu's highlighted row is the popup hover
  // tone in DialogContent's scoped ladder, held by the popup test above; its chip is ink on --secondary.
  test(`${themeName} a progress fill, an empty state's words and the command menu's chip read where they sit`, () => {
    for (const surface of ['role.border', 'role.card', 'role.panel-card', 'role.background']) {
      assertOrPending(themeName, tree, 'interactive.selected-border', surface, 3, []);
    }
    for (const surface of ['role.background', 'role.card', 'role.panel-card']) {
      assertPair(tree, 'role.foreground', surface);
      assertPair(tree, 'role.muted-foreground', surface);
    }
    assertPair(tree, 'surface.sunken-foreground', 'surface.sunken');
    assertPair(tree, 'role.muted-foreground', 'surface.sunken');
    assertPair(tree, 'tone.neutral.foreground', 'tone.neutral.surface');
    assertPair(tree, 'role.secondary-foreground', 'role.secondary');
  });

  // Wave 4 slice 3 (W4-17, D-100 proposed): the DatePicker's month opens on the popover, or on a
  // raised surface where a product puts it. The chosen day is the selected role with its boundary
  // as a ring; today is bold and ringed in --border-strong (3:1 at rest; on the popup's hover fill
  // the ring falls to 2.82:1 in brand dark, and the weight still marks today). A day that cannot be
  // chosen is struck through in the disabled ink: disabled controls are outside WCAG's 4.5:1, so the
  // slice holds 3:1 so a struck date stays legible. The live line's "Date non reconnue" is the
  // danger ink, held above.
  test(`${themeName} the date picker's chosen day, today's ring and a day that cannot be chosen read on the popup`, () => {
    assertPair(tree, 'interactive.selected-foreground', 'interactive.selected');
    for (const surface of ['role.popover', 'surface.raised']) {
      assertOrPending(themeName, tree, 'interactive.selected-border', surface, 3, []);
      assertOrPending(themeName, tree, 'role.border-strong', surface, 3, []);
      assertOrPending(themeName, tree, 'interactive.disabled-foreground', surface, 3, []);
      assertPair(tree, 'role.popover-foreground', surface);
      assertPair(tree, 'role.muted-foreground', surface);
    }
    assertOrPending(themeName, tree, 'interactive.focus', 'interactive.selected', 3, []);
    assertPair(tree, 'role.popover-foreground', 'role.panel-hover');
  });

  test(`${themeName} accent and danger text meet 4.5:1 on every surface`, () => {
    for (const text of ['role.primary-text', 'tone.danger.foreground']) {
      for (const surface of ['role.background', 'role.card', 'role.popover', 'role.muted', 'surface.raised', 'interactive.hover']) {
        assertPair(tree, text, surface);
      }
    }
  });

  test(`${themeName} chart colors meet graphical-object contrast`, () => {
    for (let series = 1; series <= 8; series += 1) {
      const ratio = contrast(resolveHex(tree, `data.${series}`), resolveHex(tree, 'role.background'));
      assert(ratio >= 3, `data.${series} on role.background has ${ratio.toFixed(2)}:1 contrast`);
    }
  });
}

// Task tool scenario (D-65). It lives inside the operations profile, so it is measured on the
// operations surfaces: the card, the page and the row hover, in both themes.
const operationsScenario = [
  ['operations light', functionalLight],
  ['operations dark', profiles[3][1]],
];
const TASK_MARKS = ['scenario.task.cat.day', 'scenario.task.cat.business', 'scenario.task.cat.ideas', 'scenario.task.cat.dev', 'scenario.task.priority-high', 'scenario.task.tick'];

for (const [themeName, tree] of operationsScenario) {
  test(`${themeName} task marks meet 3:1 on card, page and row hover`, () => {
    for (const mark of TASK_MARKS) {
      for (const surface of ['role.card', 'role.background', 'interactive.hover']) {
        const ratio = contrast(resolveHex(tree, mark), resolveHex(tree, surface));
        assert(ratio >= 3, `${mark} on ${surface} has ${ratio.toFixed(2)}:1 contrast`);
      }
    }
  });

  test(`${themeName} task hues as text meet 4.5:1 on card and page`, () => {
    for (const mark of TASK_MARKS) {
      for (const surface of ['role.card', 'role.background']) assertPair(tree, mark, surface);
    }
  });

  test(`${themeName} the check glyph meets 4.5:1 on each fill`, () => {
    for (const fill of ['day', 'business', 'ideas', 'dev']) assertPair(tree, 'scenario.task.cat-on', `scenario.task.cat.${fill}`);
    assertPair(tree, 'scenario.task.tick-on', 'scenario.task.tick');
  });
}

// Wave 2 fix (Δ-108): operations dark puts --overlay-border back to --border, because its ring
// alone (--shadow-3's 1px #2b2722) is 1.21:1 on the dimmed page, and a dialog or a popup in a
// dialog had no visible edge. The edge must show on the page under the backdrop (--backdrop at 60%,
// dialog.tsx and ud-dialog) and on the surfaces a popup opens over: --popover and --surface-raised.
// 1.5:1 is the floor taken here (the border is 1.75:1, the ring 1.21:1). Light keeps it transparent.
function blend(top, bottom, alpha) {
  const channel = (hex, offset) => Number.parseInt(hex.slice(offset, offset + 2), 16);
  return `#${[1, 3, 5].map((offset) => Math.round(channel(top, offset) * alpha + channel(bottom, offset) * (1 - alpha)).toString(16).padStart(2, '0')).join('')}`;
}

test('operations dark: an overlay keeps a visible edge on the dimmed page, the popover and a raised surface', () => {
  const tree = profiles[3][1];
  assert.equal(functional.hook['overlay-border'].$value, 'transparent', 'operations light keeps the ring as its edge');
  const hook = getPath(tree, 'hook.overlay-border');
  assert.equal(hook?.$value, 'var(--border)', 'operations dark draws its overlay edge in --border');
  const edge = resolveHex(tree, 'role.border');
  const ring = getPath(functional, 'dark.shadow.3').$value[0].color.hex;
  const dimmed = blend(resolveHex(tree, 'role.backdrop'), resolveHex(tree, 'role.background'), 0.6);
  for (const [name, surface] of [['the dimmed page', dimmed], ['role.popover', resolveHex(tree, 'role.popover')], ['surface.raised', resolveHex(tree, 'surface.raised')]]) {
    const ratio = contrast(edge, surface);
    assert(ratio >= 1.5, `the overlay edge ${edge} on ${name} (${surface}) is ${ratio.toFixed(2)}:1, under 1.5:1`);
    assert(ratio > contrast(ring, surface), `the edge shows more than the ring alone on ${name}`);
  }
});

// v5.2.0 (P-05, the dark tone ladder): the calm model is "tone, not line". In operations dark the
// open row, a card in the panel and a board column were 1.04 to 1.09:1 on the panel while the row
// line was 1.75:1, so the lines outranked the tones and a card sank below the panel. The fills move
// up a step and the line down one: the hover and the open row read 1.12:1 or more on the panel, a
// card in the panel and the board column sit lighter than the panel, and the line stays under 1.55:1
// (the overlay edge above keeps its 1.5:1 floor). --border-strong does not move, so 3:1 holds.
// The hover (#25221c, 1.13:1) is as high as it goes: the pressed step must still sit 1.03:1 above it
// and 1.03:1 under --secondary, a ticked row 1.10:1 off it (the ladder tests above), and a press must
// still show: tests/e2e/press.spec.ts counts a pixel pressed when its three channels move more than 12
// in all, so pressed and hover are 13 channel steps apart or more. The review asked for 1.16:1
// (#28241f), which put the pressed step (#2e2a24) 1.09:1 under the ticked fill.
test('operations dark: the tones outrank the lines, and a card in the panel lifts', () => {
  const tree = profiles[3][1];
  const panel = resolveHex(tree, 'role.card');
  for (const step of ['role.panel-hover', 'role.canvas-hover', 'interactive.hover']) {
    const ratio = contrast(resolveHex(tree, step), panel);
    assert(ratio >= 1.12, `${step} on the panel is ${ratio.toFixed(2)}:1, under 1.12:1`);
  }
  const channels = (hex) => [1, 3, 5].map((at) => Number.parseInt(hex.slice(at, at + 2), 16));
  for (const [hover, pressed] of [['role.canvas-hover', 'role.canvas-pressed'], ['role.panel-hover', 'role.panel-pressed']]) {
    const [a, b] = [channels(resolveHex(tree, hover)), channels(resolveHex(tree, pressed))];
    const steps = a.reduce((sum, value, at) => sum + Math.abs(value - b[at]), 0);
    assert(steps > 12, `${pressed} is ${steps} channel steps off ${hover}: a press would not show (press.spec.ts counts more than 12)`);
  }
  for (const fill of ['role.panel-card', 'role.muted', 'role.board-column']) {
    const hex = resolveHex(tree, fill);
    assert(luminance(hex) > luminance(panel), `${fill} (${hex}) sits darker than the panel (${panel}): it sinks instead of lifting`);
    assert(contrast(hex, panel) >= 1.06, `${fill} on the panel is ${contrast(hex, panel).toFixed(2)}:1, under 1.06:1`);
  }
  for (const line of ['role.border', 'role.row-divider', 'role.header-divider']) {
    const ratio = contrast(resolveHex(tree, line), panel);
    assert(ratio <= 1.55, `${line} on the panel is ${ratio.toFixed(2)}:1, louder than the tones (1.55:1 at most)`);
  }
  for (const surface of ['role.card', 'role.background', 'role.muted', 'role.popover']) {
    assertOrPending('functional dark', tree, 'role.border-strong', surface, 3);
  }
});

// Wave 4 slice 2 (W4-13, D-98; W4-11, D-96): the peek's 12px muted labels (the dense DescriptionList,
// the section headings, the position) and its 14px values, on every surface a peek or a record sits
// on: the card, the work panel's card, and the floating peek's raised surface, in both themes and both
// profiles. 12px is small text, so 4.5:1.
for (const [themeName, tree] of profiles) {
  test(`${themeName} the peek's muted labels and values meet 4.5:1 on card, panel card and raised`, () => {
    for (const surface of ['role.card', 'role.panel-card', 'surface.raised']) {
      assertPair(tree, 'role.muted-foreground', surface);
      assertPair(tree, 'role.foreground', surface);
    }
  });
}

// Wave 4 slice 4 (W4-23, W4-26; D-97, D-101 proposed): the record's parts where they sit. A record
// sits on the page (presentation's --background) or the work panel (operations' --card), and a peek
// or a card in the panel on --panel-card. A property's label and a read-only value's lock are the
// quiet text there; the lock and an EditableText take the ink on the hover and pressed steps; an
// empty required value's message is the danger text. The timeline's who, what and when are ink and
// quiet text on the same surfaces, and its badges' icons read on each tone's fill.
for (const [themeName, tree] of profiles) {
  test(`${themeName} the record's labels, lock, edit and timeline read where they sit`, () => {
    for (const surface of ['role.background', 'role.card', 'role.panel-card']) {
      assertPair(tree, 'role.muted-foreground', surface);
      assertPair(tree, 'role.foreground', surface);
      assertPair(tree, 'tone.danger.foreground', surface);
    }
    for (const step of ['interactive.hover', 'interactive.pressed']) {
      assertPair(tree, 'role.foreground', step);
    }
    for (const tone of ['neutral', 'info', 'success', 'warning', 'danger']) {
      assertOrPending(themeName, tree, `tone.${tone}.foreground`, `tone.${tone}.surface`, 3, []);
    }
  });
}

// Wave 5 slice 1 (W5-03, D-111, Δ-224 proposed): the board's tokens, before the Board (slice 3). A
// card is white on the stone column in light and one ladder step above the column in dark, with no
// border (D-71), so the card's own tone is its edge: each step shows against the one under it. On the
// card and on its hover the title is ink and the rest quiet text, 4.5:1; the focus ring reads on the
// card and on the column, and a selected card's outline on the column, 3:1 (WCAG 1.4.11). A full
// column's "Plein" is the warning text on the column, 4.5:1.
for (const [themeName, tree] of profiles) {
  test(`${themeName} the board's card, its hover and the column`, () => {
    for (const surface of ['role.board-card', 'role.board-card-hover']) {
      assertPair(tree, 'role.foreground', surface);
      assertPair(tree, 'role.muted-foreground', surface);
    }
    for (const surface of ['role.board-card', 'role.board-column']) {
      assertOrPending(themeName, tree, 'interactive.focus', surface, 3, []);
    }
    assertOrPending(themeName, tree, 'interactive.selected-border', 'role.board-column', 3, []);
    assertPair(tree, 'tone.warning.foreground', 'role.board-column');
    for (const [upper, lower] of [['role.board-card', 'role.board-column'], ['role.board-card-hover', 'role.board-card'], ['role.board-card-hover', 'role.board-column']]) {
      const ratio = ratioOf(tree, upper, lower);
      assert(ratio >= 1.03, `${themeName}: ${upper} on ${lower} is ${ratio.toFixed(3)}:1, one ladder step needs 1.03:1`);
    }
  });
}

// Wave 5 slice 2 (overlays on Base UI): its pairs here.
// Wave 5 slice 3 (the board, D-111): its pairs here.
// W5-16, W5-17 (Δ-232 proposed): the pairs the Board adds over slice 1's. The column header writes
// the name and "6 / 6" in ink and the count, the sum and the empty line in quiet text on the column;
// a pressed card's title sits on the pressed step, a folded column's strip on the hover and pressed
// steps; the ring reads on a hovered card, and the pointer's dashed slot (quiet text) on the column.
for (const [themeName, tree] of profiles) {
  test(`${themeName} the board's header, its pressed card and its folded strip`, () => {
    assertPair(tree, 'role.foreground', 'role.board-column');
    assertPair(tree, 'role.muted-foreground', 'role.board-column');
    for (const surface of ['interactive.hover', 'interactive.pressed']) assertPair(tree, 'role.foreground', surface);
    assertOrPending(themeName, tree, 'interactive.focus', 'role.board-card-hover', 3, []);
  });
}
// Wave 5 slice 4 (the edit grid, D-112): its pairs here.
// W5-21 (D-112 proposed): the grid's cells sit on the table's fill, the page's --background, the work
// panel's --card or a card's --panel-card. A value is ink, a computed one the quiet text; the editor is
// --background with the focus ring as its outline and the danger text as an invalid one's (3:1, WCAG
// 1.4.11); the message under an invalid cell is the danger text on --popover. No new token.
for (const [themeName, tree] of profiles) {
  test(`${themeName} the edit grid's values, editor outline and message read where the grid sits`, () => {
    for (const surface of ['role.background', 'role.card', 'role.panel-card']) {
      assertPair(tree, 'role.foreground', surface);
      assertPair(tree, 'role.muted-foreground', surface);
      assertOrPending(themeName, tree, 'interactive.focus', surface, 3, []);
    }
    assertOrPending(themeName, tree, 'tone.danger.foreground', 'role.background', 3, []);
    assertPair(tree, 'tone.danger.foreground', 'role.popover');
  });
}
// Wave 5 slice 5 (integration): its pairs here.
// v5.1.0 slice F (Δ-283): the code block is ink on --muted (checked above, with the keycaps); its scroll
// box's focus ring is drawn inside its edge, on --muted, so it holds 3:1 there (WCAG 1.4.11).
for (const [themeName, tree] of profiles) {
  test(`${themeName} the code block's ink and its inner focus ring read on --muted`, () => {
    assertPair(tree, 'role.foreground', 'role.muted');
    assertOrPending(themeName, tree, 'interactive.focus', 'role.muted', 3, []);
  });
}

// v5.2.0 (P-07): the Counter and the empty state's icon have no box, so the muted text sits straight
// on the sidebar, its current item and every surface a list sits on, and must read as text there
// (4.5:1): a count is 12px.
for (const [themeName, tree] of profiles) {
  test(`${themeName} a boxless count and the empty state's bare icon read on their surfaces (P-07)`, () => {
    for (const background of ['role.sidebar', 'role.sidebar-accent', 'role.background', 'role.card', 'role.muted']) {
      assertPair(tree, 'role.muted-foreground', background);
    }
  });
}
