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
const PENDING_V4 = {
  // W0-14: operations light keeps --muted-foreground #706759 on its #e4ded0 hover and #d6cdb9 pressed
  // fills until v4.0.0 lightens the ladder (proposal A: pressed #e4ded0, muted text #685f52).
  'functional light': [
    ['role.muted-foreground', 'interactive.hover', 4.5],
    ['role.muted-foreground', 'interactive.pressed', 4.5],
    // W0-18: the slider's range on its track. Operations light draws the track in --border #d6cdb9,
    // 2.61:1 under the range; A's --border #e4ded0 gives 3.08.
    ['interactive.selected-border', 'role.border', 3],
  ],
};

// W0-15, W0-17: boundaries the approved values do not clear on every surface. Kaleb approved #786c5a
// for the dark boundaries (W0-Q1 (c)); on presentation dark's --muted (#2b2722) it is 2.89:1.
// Listed so the gap stays visible; a value that clears it is a new decision.
const KNOWN_BOUNDARY_GAPS = {
  'brand dark': [
    ['role.border-strong', 'role.muted', 3],
    ['role.input', 'role.muted', 3],
  ],
};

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

  // W0-27, W0-28: the solid buttons' three steps. Each keeps its text at 4.5:1 and each step shows
  // against the one before it, so pressed never equals hover under reduced motion.
  test(`${themeName} the accent and destructive buttons keep 4.5:1 at rest, hover and pressed`, () => {
    for (const fill of ['role.primary', 'role.primary-hover', 'role.primary-pressed']) assertPair(tree, 'role.primary-foreground', fill);
    for (const fill of ['role.destructive', 'role.destructive-pressed']) assertPair(tree, 'role.destructive-foreground', fill);
    for (const [a, b] of [
      ['role.primary', 'role.primary-hover'],
      ['role.primary-hover', 'role.primary-pressed'],
      ['role.destructive', 'role.destructive-pressed'],
    ]) {
      const ratio = ratioOf(tree, a, b);
      assert(ratio >= 1.03, `${a} to ${b} is ${ratio.toFixed(2)}:1, indistinguishable`);
    }
  });

  test(`${themeName} highlighted text stays readable`, () => {
    assertPair(tree, 'role.foreground', 'role.highlight');
  });

  // The replacements ban 28 points at: the accent and danger as text, on every surface text sits on.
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
