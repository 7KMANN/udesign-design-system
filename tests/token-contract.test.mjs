import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

execFileSync(process.execPath, ['scripts/build.mjs'], {
  cwd: root,
  stdio: 'pipe',
});

const dualCss = fs.readFileSync(path.join(root, 'dist/tokens.css'), 'utf8');
const functionalCss = fs.readFileSync(path.join(root, 'dist/tokens-functional.css'), 'utf8');
const baseTokens = JSON.parse(fs.readFileSync(path.join(root, 'tokens/udesign.tokens.json'), 'utf8'));
const functionalTokens = JSON.parse(fs.readFileSync(path.join(root, 'tokens/functional.tokens.json'), 'utf8'));

function deepMerge(base, override) {
  if (!override || typeof override !== 'object' || Array.isArray(override)) return override ?? base;
  const result = { ...base };
  for (const [key, value] of Object.entries(override)) {
    result[key] = value && typeof value === 'object' && !Array.isArray(value) && !('$value' in value)
      ? deepMerge(base?.[key] ?? {}, value)
      : value;
  }
  return result;
}

function getPath(tree, dotted) {
  return dotted.split('.').reduce((node, key) => node?.[key], tree);
}

function collectReferences(value, references = []) {
  if (typeof value === 'string') {
    for (const match of value.matchAll(/\{([^{}]+)\}/g)) references.push(match[1]);
  } else if (Array.isArray(value)) {
    for (const item of value) collectReferences(item, references);
  } else if (value && typeof value === 'object') {
    for (const item of Object.values(value)) collectReferences(item, references);
  }
  return references;
}

function assertReferencesResolve(tree, label) {
  for (const reference of collectReferences(tree)) {
    assert.ok(getPath(tree, reference)?.$value !== undefined, `${label} has unresolved reference {${reference}}`);
  }
}

const semanticVariables = [
  '--popover', '--popover-foreground', '--backdrop', '--on-dark-photo', '--on-light-photo', '--accent', '--accent-foreground',
  '--input', '--destructive-foreground', '--sidebar', '--sidebar-foreground',
  '--sidebar-primary', '--sidebar-primary-foreground', '--sidebar-accent',
  '--sidebar-accent-foreground', '--sidebar-border', '--sidebar-ring', '--border',
  '--font-body', '--font-display', '--font-data',
  ...['neutral', 'info', 'success', 'warning', 'danger', 'progress', 'brand']
    .flatMap((tone) => ['foreground', 'surface', 'border', 'solid', 'solid-foreground']
      .map((role) => `--tone-${tone}-${role}`)),
  ...['positive', 'negative', 'neutral'].flatMap((metric) => ['foreground', 'surface', 'border']
    .map((role) => `--metric-${metric}-${role}`)),
  ...Array.from({ length: 8 }, (_, index) => `--data-${index + 1}`),
  '--data-muted', '--data-grid', '--data-axis', '--data-tooltip', '--data-tooltip-foreground',
  ...Array.from({ length: 4 }, (_, index) => ['foreground', 'surface', 'border', 'solid']
    .map((role) => `--entity-${index + 1}-${role}`)).flat(),
  '--primary-text', '--highlight',
  '--interactive-hover', '--interactive-pressed', '--interactive-selected',
  '--interactive-selected-foreground', '--interactive-selected-border', '--interactive-focus',
  '--interactive-disabled', '--interactive-disabled-foreground',
  '--surface-raised', '--surface-raised-foreground', '--surface-sunken',
  '--surface-sunken-foreground', '--surface-overlay', '--surface-overlay-foreground',
  '--surface-console', '--surface-console-foreground',
  '--touch-target-min', '--control-height', '--control-height-compact', '--content-gutter-mobile',
  '--dialog-inline-size-mobile', '--dialog-block-size-max', '--safe-area-bottom',
];

const legacyVariables = [
  '--ud-accent-wash', '--ud-accent-300', '--ud-accent-400', '--ud-accent',
  '--ud-accent-deep', '--ud-accent-700', '--ud-cream', '--ud-ink', '--ud-white', '--ud-panel',
  '--ud-panel-2', '--ud-border', '--ud-border-strong', '--ud-muted',
  '--ud-muted-soft', '--ud-success', '--ud-success-bg', '--ud-warning',
  '--ud-warning-bg', '--ud-danger', '--ud-danger-bg', '--border-color',
];

function assertVariables(css, variables) {
  for (const variable of variables) {
    assert.match(css, new RegExp(`\\s${variable.replaceAll('-', '\\-')}:`), `missing ${variable}`);
  }
}

// Finds the {...} block immediately following a literal selector string,
// via brace-depth counting rather than a non-nested regex - the brand block
// carries a one-line comment with its own literal braces
// ("--client overrides per page: :root{ --client:#E23A2E }"), so a naive
// same-level capture stops short there.
function block(css, selectorText) {
  const idx = css.indexOf(selectorText);
  if (idx === -1) return null;
  const openIdx = css.indexOf('{', idx);
  if (openIdx === -1) return null;
  let depth = 1;
  let i = openIdx + 1;
  for (; i < css.length && depth > 0; i += 1) {
    if (css[i] === '{') depth += 1;
    else if (css[i] === '}') depth -= 1;
  }
  return css.slice(openIdx + 1, i - 1);
}

test('preserves every legacy CSS variable', () => {
  assertVariables(dualCss, legacyVariables);
});

test('emits the complete semantic vocabulary in the dual build', () => {
  assertVariables(dualCss, semanticVariables);
});

test('emits the complete semantic vocabulary in the functional-only build', () => {
  assertVariables(functionalCss, semanticVariables);
});

test('emits composable presentation and operations dark selectors', () => {
  assert.match(dualCss, /:root\[data-theme="dark"\],\s*\.dark/);
  assert.match(dualCss, /:root\[data-design="operations"\]\[data-theme="dark"\]/);
  assert.match(dualCss, /:root\[data-design="operations"\]\.dark/);
  assert.match(dualCss, /\.dark \.design-operations/);
});

// Per block, not file-wide: a file-wide match is satisfied by the brand block
// alone, so an operations --control-height of 36px would pass unnoticed.
function assertTouchFloor(css) {
  const presentation = block(css, ':root, :root[data-design="presentation"]');
  const operations = block(css, ':root[data-design="operations"], .design-operations');
  assert.ok(presentation && operations, 'profile blocks not found');
  for (const name of ['--touch-target-min', '--control-height']) {
    assert.match(presentation, new RegExp(`${name}:\\s*44px`), `${name} must be 44px in the presentation block`);
    for (const [label, body] of [['presentation', presentation], ['operations', operations]]) {
      for (const [, value] of body.matchAll(new RegExp(`${name}:\\s*([^;]+);`, 'g'))) {
        assert.equal(value.trim(), '44px', `${name} is ${value.trim()} in the ${label} block; the touch floor is 44px in both profiles`);
      }
    }
  }
}

test('holds the 44px touch floor in every profile block', () => {
  assertTouchFloor(dualCss);
  const overridden = dualCss.replace(/(:root\[data-design="operations"\], \.design-operations[^{]*\{)/, '$1\n  --control-height: 36px;');
  assert.notEqual(overridden, dualCss, 'mutation did not apply');
  assert.throws(() => assertTouchFloor(overridden), /36px in the operations block/);
});

// D-07 aliases were removed after v2.1.0 (v3): the old names must select nothing,
// or a consumer still writing them would keep a profile the docs say is gone.
test('brand and functional no longer select a profile', () => {
  for (const css of [dualCss, functionalCss]) {
    assert.doesNotMatch(css, /data-design="(brand|functional)"|\.design-functional\b/);
  }
  assert.match(dualCss, /\[data-design="operations"\] \.ud-body/, 'operations typography helpers missing');
});

// --- The profile archetype (D-19, D-22, D-27) ---
// Each check runs on the dual stylesheet's operations block and on the
// standalone operations stylesheet, which must agree.
const presentationBlock = block(dualCss, ':root, :root[data-design="presentation"]');
const OPS_ROOT = ':root[data-design="operations"], .design-operations';
const operationsBlocks = [
  ['dual operations', block(dualCss, ':root[data-design="operations"], .design-operations')],
  ['standalone operations', block(functionalCss, ':root')],
];

function varValue(body, name) {
  // Comments out first: a description that names another property ("A's --border-width: 0 inside
  // panes") must not read as its declaration.
  return body.replace(/\/\*[\s\S]*?\*\//g, '').match(new RegExp(`(?:^|[\\s;{])${name}:\\s*([^;]+);`))?.[1].trim();
}

function typeShape(body) {
  const rem = (step) => {
    const value = varValue(body, `--text-${step}`);
    assert.match(value ?? '', /^[\d.]+rem$/, `--text-${step} must be emitted in rem, got ${value}`);
    return parseFloat(value);
  };
  const body1 = rem('body');
  return Object.fromEntries(['display', 'h1', 'h2', 'h3'].map((step) => [step, rem(step) / body1]));
}

test('the profiles fork the type scale shape, not only its size', () => {
  const presentation = typeShape(presentationBlock);
  assert.ok(presentation.display >= 3.3, `presentation display is ${presentation.display.toFixed(2)}x body; D-19 wants drama, ~3.5x`);
  for (const [label, body] of operationsBlocks) {
    const operations = typeShape(body);
    assert.ok(operations.display <= 1.8, `${label} display is ${operations.display.toFixed(2)}x body; D-19 wants an instrument, ~1.7x`);
    for (const step of Object.keys(presentation)) {
      const gap = Math.abs(presentation[step] / operations[step] - 1);
      assert.ok(gap > 0.05, `${step} is within 5% of its counterpart in ${label} (${(gap * 100).toFixed(1)}%): one design at two zoom levels`);
    }
  }
});

// D-69 (wave 1 plan 2.1): corners by role, 4 for small marks, 6 for controls, 10 for cards, the
// panel and overlays. Cards stay flat (ban 21); an overlay's shadow carries a 1px ring.
test('operations corners are 4, 6 and 10, cards flat, and an overlay ringed', () => {
  for (const [label, body] of operationsBlocks) {
    assert.deepEqual(['--radius-sm', '--radius', '--radius-lg'].map((name) => varValue(body, name)), ['4px', '6px', '10px'], label);
    for (const name of ['--shadow-1', '--shadow-2']) assert.equal(varValue(body, name), 'none', `${name} in ${label}`);
    assert.match(varValue(body, '--shadow-3'), /^0px 0px 0px 1px rgba\(27,27,27,0\.07\), /, `--shadow-3 in ${label} opens with its ring`);
  }
  const dark = block(dualCss, ':root[data-design="operations"][data-theme="dark"]');
  assert.equal(varValue(dark, '--shadow-3'), '0px 0px 0px 1px rgba(43,39,34,1), 0px 16px 40px -12px rgba(0,0,0,0.65)');
  assert.equal(varValue(block(functionalCss, ':root[data-theme="dark"], .dark'), '--shadow-3'), varValue(dark, '--shadow-3'));
  assert.notEqual(varValue(presentationBlock, '--radius'), '6px', 'presentation keeps its radius scale');
  assert.notEqual(varValue(presentationBlock, '--shadow-2'), 'none', 'presentation cards float on --shadow-2 (D-27)');
  assert.equal(varValue(block(dualCss, ':root[data-theme="dark"], .dark'), '--shadow-3'), undefined, 'presentation dark sets no elevation of its own');
});

// D-69: the type of A. Quiet Canvas, 24/20/16/14 on a 14px body, every title 600, display -0.02em.
test('operations type is 24, 20, 16 and 14 on a 14/20 body, every title at 600', () => {
  for (const [label, body] of operationsBlocks) {
    assert.deepEqual(['display', 'h1', 'h2', 'h3', 'body'].map((step) => varValue(body, `--text-${step}`)), ['1.5rem', '1.25rem', '1rem', '0.875rem', '0.875rem'], label);
    assert.equal(varValue(body, '--text-body-leading'), '1.25rem', label);
    assert.equal(varValue(body, '--tracking-display'), '-0.02em', label);
    assert.deepEqual([varValue(body, '--text-sm'), varValue(body, '--text-sm-leading')], ['0.8125rem', '1.125rem'], label);
  }
  for (const [file, css, scope] of [['tokens.css', dualCss, ':root[data-design="operations"] '], ['tokens-functional.css', functionalCss, '']]) {
    for (const [step, size, lineHeight, tracking] of [
      // W1-27 (Δ-87): the display step reads --tracking-display, its own value the fallback.
      ['display', 'var(--text-display-fluid)', '1.25', 'var(--tracking-display,-0.02em)'], ['h1', 'var(--text-h1-fluid)', '1.4', '-0.01em'],
      ['h2', '1rem', '1.5', '0em'], ['h3', '0.875rem', '1.4286', '0em'],
    ]) {
      const helper = css.match(new RegExp(`${scope.replace(/[[\]"=]/g, '\\$&')}\\.ud-${step}(?:,[^{]*)?\\{([^}]*)\\}`))?.[1];
      assert.ok(helper, `${file}: no operations .ud-${step}`);
      assert.match(helper, /font-weight:var\(--fw-semibold\)/, `${file}: .ud-${step} weight`);
      assert.match(helper, new RegExp(`font-size:${size.replace(/[()]/g, '\\$&')};line-height:${lineHeight};letter-spacing:${tracking.replace(/[()]/g, '\\$&')}`), `${file}: .ud-${step}`);
    }
  }
});

test('operations sets a compact surface padding; presentation leaves the fallback alone', () => {
  for (const [label, body] of operationsBlocks) {
    const padding = varValue(body, '--surface-padding');
    assert.match(padding ?? '', /^\d+px$/, `${label} must set --surface-padding in px`);
    assert.ok(parseFloat(padding) < 24, `${label} --surface-padding ${padding} is not more compact than presentation's 24px`);
  }
  // Declaring it here would override the 16px phone fallback Dialog and Sheet carry.
  assert.equal(varValue(presentationBlock, '--surface-padding'), undefined);
});

// D-69 supersedes D-19 item 4: figures are Geist with tabular digits; mono is for codes only.
test('operations figures are tabular in the body face; presentation numbers stay proportional', () => {
  for (const [label, body] of operationsBlocks) {
    assert.equal(varValue(body, '--font-numeric'), 'var(--font-body)', label);
    assert.equal(varValue(body, '--font-numeric-variant'), 'tabular-nums', label);
  }
  assert.equal(varValue(presentationBlock, '--font-numeric'), 'var(--font-body)');
  assert.equal(varValue(presentationBlock, '--font-numeric-variant'), 'normal');
});

test('emits the responsive contract with mobile-safe values', () => {
  assert.match(dualCss, /--dialog-inline-size-mobile:\s*95vw/);
  assert.match(dualCss, /--dialog-block-size-max:\s*100svh/);
  assert.match(dualCss, /--safe-area-bottom:\s*env\(safe-area-inset-bottom, 0px\)/);
});

// --- Token hooks (ECH-527) ---
// Geometry and small text the components read through a variable, so a profile or an overlay
// loaded after dist/tokens.css can change them. Each default is the rendering from before the hook.
const HOOK_DEFAULTS = {
  '--sidebar-width': '14rem',
  '--sidebar-border-width': '1px',
  '--toolbar-height': 'var(--control-height)',
  '--toolbar-padding-x': '1rem',
  '--shell-inset': '0px',
  '--shell-radius': '0px',
  '--shell-panel': 'transparent',
  '--row-height': 'var(--touch-target-min)',
  // W0-06: the column header row's own height, a body row's until set.
  '--table-head-height': 'var(--row-height)',
  '--cell-padding-x': '1rem',
  '--cell-padding-y': 'var(--surface-padding, 1rem)',
  '--control-padding-x': '1rem',
  '--control-padding-x-compact': '0.75rem',
  '--field-padding-x': '0.75rem',
  // W0-06: a field's block padding, so a shorter field keeps its value whole.
  '--field-padding-y': '0.5rem',
  '--text-sm': '0.875rem',
  '--text-sm-leading': '1.25rem',
  '--text-xs': '0.75rem',
  '--text-xs-leading': '1rem',
  '--border-width': '1px',
  '--focus-ring-width': '2px',
  '--focus-ring-offset': '2px',
  '--nav-item-height': 'var(--control-height)',
  '--content-max': 'none',
  '--peek-width': '20rem',
  // Wave 4 slice 1 (W4-04, Δ-214): the record page's property column.
  '--record-side-width': '18.5rem',
  // Wave 5 slice 1 (W5-03, D-111, Δ-224): a board column's width, clamped to 280 to 320 where read.
  '--board-column-width': '18rem',
  // Wave 1 (D-69 to D-72, W1-05): the defaults are the v4.0.0 look; later slices add the readers.
  '--row-divider-width': '1px',
  '--badge-radius': '4px',
  '--badge-height': '24px',
  '--badge-weight': '600',
  '--fw-heading': '600',
  '--tracking-display': '-0.025em',
  '--text-body-leading': '1.6',
  '--sidebar-rail-width': '4rem',
  // W1-11 (D-72): Counter's height, 20 in presentation and 18 in operations.
  '--counter-height': '20px',
  // W2-03: the overlays' one edge (transparent in operations, whose --shadow-3 draws the ring), a
  // keycap's edge, and the stacking order: toasts under modals, popovers over them, tooltips on top.
  '--overlay-border': 'var(--border)',
  '--kbd-border': 'var(--border)',
  '--z-sticky': '10',
  '--z-toast': '40',
  '--z-modal': '50',
  '--z-popover': '60',
  '--z-tooltip': '70',
};

// The operations profile's own hook values (D-69, wave 1 plan 3.1 and 2.10).
const OPERATIONS_HOOKS = {
  '--sidebar-width': '15rem',
  '--sidebar-border-width': '0px',
  '--toolbar-height': '44px',
  '--shell-inset': '8px',
  '--shell-radius': '10px',
  '--shell-panel': 'var(--card)',
  '--row-height': '44px',
  '--table-head-height': 'max(36px, var(--control-height))',
  '--cell-padding-x': '0.75rem',
  '--cell-padding-y': 'max(0px, (var(--row-height) - var(--control-height)) / 2)',
  '--control-padding-x': '0.75rem',
  '--control-padding-x-compact': '0.625rem',
  '--text-sm': '0.8125rem',
  '--text-sm-leading': '1.125rem',
  '--focus-ring-offset': '1px',
  '--content-max': '64rem',
  '--peek-width': 'min(50%, max(22rem, 100% - 44rem))',
  '--record-side-width': '18.5rem',
  '--badge-height': '20px',
  '--badge-weight': '500',
  '--tracking-display': '-0.02em',
  '--text-body-leading': '1.25rem',
  '--counter-height': '18px',
  '--overlay-border': 'transparent',
};

test('publishes every token hook at :root with its default, in both stylesheets', () => {
  const sourceNames = Object.keys(baseTokens.hook).filter((key) => !key.startsWith('$')).map((key) => `--${key}`);
  assert.deepEqual(sourceNames.sort(), Object.keys(HOOK_DEFAULTS).sort(), 'the hook group and this contract list the same tokens');
  assert.equal(varValue(presentationBlock, '--fw-heading'), '600');
  for (const [name, value] of Object.entries(HOOK_DEFAULTS)) assert.equal(varValue(presentationBlock, name), value, `${name} in tokens.css :root`);
  // The operations-only file publishes the operations values at :root.
  const standalone = block(functionalCss, ':root');
  for (const [name, value] of Object.entries({ ...HOOK_DEFAULTS, ...OPERATIONS_HOOKS })) assert.equal(varValue(standalone, name), value, `${name} in tokens-functional.css :root`);
  assert.deepEqual(Object.keys(functionalTokens.hook).filter((key) => !key.startsWith('$')).map((key) => `--${key}`).sort(), Object.keys(OPERATIONS_HOOKS).sort());
});

// A var() resolves where it is declared, so a nested .design-operations region declares again the
// hooks that read another variable, beside the profile's own values.
test('the operations block declares its own hooks, and again those whose value is a var()', () => {
  const operations = block(dualCss, ':root[data-design="operations"], .design-operations');
  for (const [name, value] of Object.entries(HOOK_DEFAULTS)) {
    const expected = OPERATIONS_HOOKS[name] ?? (value.startsWith('var(') ? value : undefined);
    assert.equal(varValue(operations, name), expected, `${name} in the operations block`);
  }
});

// --- The operations base (D-69, wave 1 plan 3.1, 2.3 to 2.6) ---
// Each role resolved through the emitted blocks in cascade order, as on <html>.
function declarations(body) {
  return Object.fromEntries([...body.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map(([, name, value]) => [name, value.trim()]));
}
function resolver(...bodies) {
  const vars = Object.assign({}, ...bodies.map(declarations));
  const resolve = (name, seen = new Set()) => {
    assert.ok(!seen.has(name), `circular ${name}`);
    seen.add(name);
    const value = vars[name];
    const reference = value?.match(/^var\((--[\w-]+)\)$/);
    return reference ? resolve(reference[1], seen) : value;
  };
  return resolve;
}
const DARK = ':root[data-theme="dark"], .dark';
const OPS_DARK = ':root[data-design="operations"][data-theme="dark"]';
const QUADRANT = {
  'presentation light': resolver(presentationBlock),
  'presentation dark': resolver(presentationBlock, block(dualCss, DARK)),
  'operations light': resolver(presentationBlock, block(dualCss, OPS_ROOT)),
  'operations dark': resolver(presentationBlock, block(dualCss, OPS_ROOT), block(dualCss, DARK), block(dualCss, OPS_DARK)),
};

// v5.2.0 (P-05): operations dark's hover and pressed steps, the muted fill, a card in the panel and
// the line moved (the dark tone ladder).
test('operations light and dark hold the values of wave 1 plan 3.1', () => {
  const table = {
    '--background': ['#f4f1ea', '#11100e'], '--sidebar': ['#f4f1ea', '#11100e'],
    '--card': ['#ffffff', '#191714'], '--popover': ['#ffffff', '#191714'], '--surface-raised': ['#ffffff', '#191714'],
    '--shell-panel': ['#ffffff', '#191714'], '--shell-edge': ['#e4ded0', '#2b2722'], '--sidebar-border': ['transparent', 'transparent'],
    '--sidebar-accent': ['#ffffff', '#191714'], '--border': ['#e4ded0', '#3d362d'],
    '--border-strong': ['#8a8172', '#7c705e'], '--input': ['#8a8172', '#7c705e'],
    '--secondary': ['#e9e3d6', '#2b2722'], '--secondary-hover': ['#e4ded0', '#322d26'], '--secondary-pressed': ['#d6cdb9', '#38322a'],
    '--muted': ['#f4f1ea', '#211e1a'], '--muted-foreground': ['#685f52', '#c4b9a8'],
    '--canvas-hover': ['#efe9dd', '#25221c'], '--canvas-pressed': ['#e4ded0', '#292423'],
    '--panel-hover': ['#f4f1ea', '#25221c'], '--panel-pressed': ['#e4ded0', '#292423'],
    '--interactive-hover': ['#efe9dd', '#25221c'], '--interactive-pressed': ['#e4ded0', '#292423'],
    '--panel-card': ['#f4f1ea', '#211e1a'], '--panel-card-field': ['#ffffff', '#191714'], '--interactive-selected': ['#f3ead9', '#382f25'],
    '--interactive-selected-border': ['#9e7545', '#dec5a6'], '--surface-sunken': ['#efe9dd', '#0c0b0a'],
    '--row-divider': ['#e4ded0', '#3d362d'], '--header-divider': ['#e4ded0', '#3d362d'], '--card-border': ['transparent', 'transparent'],
  };
  for (const [name, [light, dark]] of Object.entries(table)) {
    assert.equal(QUADRANT['operations light'](name)?.toLowerCase(), light, `${name} in operations light`);
    assert.equal(QUADRANT['operations dark'](name)?.toLowerCase(), dark, `${name} in operations dark`);
  }
  for (const [label, body] of operationsBlocks) {
    assert.deepEqual(['--surface-padding', '--focus-ring-width', '--content-max'].map((name) => varValue(body, name) ?? varValue(presentationBlock, name)), ['16px', '2px', '64rem'], label);
  }
  assert.equal(varValue(block(dualCss, OPS_ROOT), '--border-width'), undefined, '--border-width stays 1px (wave 1 plan 2.8)');
});

// Wave 5 slice 1 (W5-03, D-111, Δ-224 proposed): the board's column, card and card hover in the four
// quadrants. Light: the column is the muted fill, the card white, its hover halfway between the two.
// Dark: the card is one step above the column on the dark ladder, its hover one more.
test('the board tokens hold their values in every quadrant', () => {
  const table = {
    'presentation light': ['#f4f1ea', '#ffffff', '#faf8f5'],
    'presentation dark': ['#2b2722', '#322d26', '#38322a'],
    'operations light': ['#f4f1ea', '#ffffff', '#faf8f5'],
    'operations dark': ['#211e1a', '#27231f', '#2b2722'],
  };
  for (const [quadrant, [column, card, hover]] of Object.entries(table)) {
    const resolve = QUADRANT[quadrant];
    assert.equal(resolve('--board-column')?.toLowerCase(), column, `--board-column in ${quadrant}`);
    assert.equal(resolve('--board-card')?.toLowerCase(), card, `--board-card in ${quadrant}`);
    assert.equal(resolve('--board-card-hover')?.toLowerCase(), hover, `--board-card-hover in ${quadrant}`);
    assert.equal(resolve('--board-column')?.toLowerCase(), resolve('--muted')?.toLowerCase(), `--board-column follows --muted in ${quadrant}`);
  }
  for (const quadrant of ['presentation light', 'operations light']) {
    assert.equal(QUADRANT[quadrant]('--board-card'), QUADRANT[quadrant]('--card'), `--board-card follows --card in ${quadrant}`);
  }
  assert.match(presentationBlock, /--board-column:\s*var\(--muted\)/, 'the column aliases --muted, so a product that moves --muted moves it');
  assert.match(presentationBlock, /--board-card:\s*var\(--card\)/, 'the light card aliases --card');
});

// Presentation changes only where wave 1 plan 3.1 says: dark pressed (2.4), the dark field and
// control border (2.6), and the new roles, which alias what presentation already draws.
test('presentation keeps its look but for dark pressed and the dark field border', () => {
  const light = QUADRANT['presentation light'];
  const dark = QUADRANT['presentation dark'];
  assert.equal(dark('--interactive-pressed'), '#3e382f');
  assert.equal(dark('--input'), '#7c705e');
  assert.equal(dark('--border-strong'), '#7c705e');
  for (const resolve of [light, dark]) {
    for (const [role, alias] of [
      ['--secondary-hover', '--interactive-hover'], ['--secondary-pressed', '--interactive-pressed'],
      ['--canvas-hover', '--interactive-hover'], ['--canvas-pressed', '--interactive-pressed'],
      ['--panel-hover', '--interactive-hover'], ['--panel-pressed', '--interactive-pressed'],
      ['--panel-card', '--card'], ['--panel-card-field', '--background'], ['--row-divider', '--border'], ['--header-divider', '--border'], ['--card-border', '--border'],
    ]) assert.equal(resolve(role), resolve(alias), `${role} aliases ${alias} in presentation`);
    assert.equal(resolve('--shell-edge'), 'transparent');
  }
  assert.deepEqual([light('--destructive-hover'), dark('--destructive-hover')], ['#a83730', '#973c34']);
});

// --- Pointer and density (D-69, D-70; wave 1 plan 3.2 and 2.10) ---
// tokens/conditions.tokens.json, emitted after the operations blocks. The heights each condition
// gives, computed from the emitted CSS the way a browser would on one element.
const OPS_ROOTS = [':root[data-design="operations"]', '.design-operations'];
const densityForms = (roots, value) => roots.flatMap((root) => [`${root}[data-density="${value}"]`, `${root} [data-density="${value}"]`]).join(', ');
const FINE = '(min-width: 768px) and (pointer: fine)';
// D-11 amended (Δ-106): compact is also a product's default, data-density-default="compact" on
// <html> or on a named dense screen's root, and either yields to any data-density on <html>.
const productDefaultForms = (roots, value) =>
  roots.filter((root) => root.startsWith(':root')).flatMap((root) => [`${root}[data-density-default="${value}"]:not([data-density])`, `${root}:not([data-density]) [data-density-default="${value}"]`]);
const compactForms = (roots) => [densityForms(roots, 'compact'), ...productDefaultForms(roots, 'compact')].join(', ');

function ruleAfter(css, media, selectors) {
  const scope = media ? css.slice(css.indexOf(`@media ${media} {\n  ${selectors} {`)) : css;
  const start = media ? scope.indexOf(`@media ${media} {\n  ${selectors} {`) : scope.indexOf(`\n${selectors} {`);
  assert.notEqual(start, -1, `no rule for ${selectors}${media ? ` in @media ${media}` : ''}`);
  return Object.fromEntries([...block(scope.slice(start + (media ? `@media ${media} {\n`.length : 1)), selectors).matchAll(/(--[\w-]+):\s*([^;]+);/g)].map(([, name, value]) => [name, value.trim()]));
}

test('the pointer and density blocks hold the values of wave 1 plan 3.2, in both stylesheets', () => {
  for (const [css, roots] of [[dualCss, OPS_ROOTS], [functionalCss, [':root']]]) {
    assert.deepEqual(ruleAfter(css, FINE, roots.join(', ')), { '--control-height': '32px', '--control-height-compact': '32px', '--touch-target-min': '32px' });
    // Compact moves the row only; the cell padding follows it. The header and the controls read the
    // pointer, which no density moves since the floor went (Δ-142).
    assert.deepEqual(ruleAfter(css, FINE, compactForms(roots)), {
      '--row-height': '36px',
      '--cell-padding-y': 'max(0px, (var(--row-height) - var(--control-height)) / 2)',
    });
    // "default" writes the profile's own values back, for a documentation surface inside another density.
    assert.deepEqual(ruleAfter(css, null, densityForms(roots, 'default')), {
      '--row-height': '44px',
      '--cell-padding-y': 'max(0px, (var(--row-height) - var(--control-height)) / 2)',
    });
    assert.equal(ruleAfter(css, FINE, densityForms(roots, 'default'))['--control-height'], '32px');
  }
});

test('a product default yields to the person\'s choice, and only compact can be one (D-11 amended, Δ-106)', () => {
  for (const [css, roots] of [[dualCss, OPS_ROOTS], [functionalCss, [':root']]]) {
    const selectors = [...css.matchAll(/([^{}]+)\{[^{}]*\}/g)].map(([, selector]) => selector);
    const parts = selectors.flatMap((selector) => selector.split(',').map((part) => part.trim())).filter((part) => part.includes('data-density-default'));
    assert.deepEqual(parts, productDefaultForms(roots, 'compact'), 'compact is the one product default, on <html> or a screen root');
    // Every form is off while <html> carries data-density, so the person's choice wins.
    for (const part of parts) assert.match(part, /:not\(\[data-density\]\)/);
  }
});

test('comfortable and the floor are gone, and presentation reads no condition', () => {
  for (const css of [dualCss, functionalCss]) {
    assert.doesNotMatch(css, /data-density="comfortable"/);
    // Kaleb, 2026-12-12: "Yep remove floor" (Δ-142). A page that still sets it selects nothing and
    // keeps the profile's own values.
    assert.doesNotMatch(css, /data-density="floor"/);
    assert.doesNotMatch(css, /--row-height:\s*(56|60)px/);
    for (const [, selector, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      if (!/data-density/.test(selector)) continue;
      for (const part of selector.split(',')) {
        assert.match(part.trim(), css === dualCss ? /^(:root\[data-design="operations"\]|\.design-operations)/ : /^:root/, `${part.trim()} selects outside the operations profile`);
      }
      assert.doesNotMatch(body, /--(background|card|foreground|border|interactive)/, 'a density moves sizes, never colour');
    }
  }
  // The touch floor: on touch and below 768px the profile keeps 44 (ban 20; 'holds the 44px touch
  // floor' reads the profile blocks); only the fine pointer from md drops it.
  assert.equal(varValue(block(functionalCss, ':root'), '--control-height'), '44px');
});

// D-108 (Kaleb, GlobalVision Q2: "Yes, ECHELON follows it"): the task row reads --row-height, so it is
// 44 by default and 36 compact on a mouse from 768px, and keeps 44 on touch and below 768px.
test('the task row follows the app-wide density (D-108)', () => {
  const light = block(dualCss, '[data-scenario="task"] {');
  assert.equal(varValue(light, '--task-row-height'), 'var(--row-height)');
  const ops = { ...OPERATIONS_HOOKS };
  const mouseCompact = { ...ops, ...ruleAfter(dualCss, FINE, OPS_ROOTS.join(', ')), ...ruleAfter(dualCss, FINE, compactForms(OPS_ROOTS)) };
  const mouseDefault = { ...ops, ...ruleAfter(dualCss, FINE, OPS_ROOTS.join(', ')) };
  const taskRow = (vars) => varValue(light, '--task-row-height').replace(/var\((--[\w-]+)\)/, (_, name) => vars[name]);
  assert.equal(taskRow(mouseCompact), '36px', 'compact on a mouse');
  assert.equal(taskRow(mouseDefault), '44px', 'the default');
  assert.equal(taskRow(ops), '44px', 'touch and below 768px, compact or not');
});

// Every condition, computed: row, header, cell padding and control, as wave 1 plan 3.2 and 2.10 list them.
test('rows, headers, cell padding and controls come out as the plan computes them', () => {
  const ops = { ...Object.fromEntries(Object.entries(OPERATIONS_HOOKS)), '--control-height': '44px', '--touch-target-min': '44px' };
  const px = (value, vars) => {
    const resolved = value.replace(/var\((--[\w-]+)\)/g, (_, name) => px(vars[name], vars));
    if (/^-?[\d.]+px$/.test(resolved)) return resolved;
    const expression = resolved.replace(/px/g, '').replace(/max\(/g, 'Math.max(');
    return `${Function(`return (${expression})`)()}px`;
  };
  const layer = (media, selectors) => ruleAfter(dualCss, media, selectors);
  const conditions = {
    'mouse, default': [layer(FINE, OPS_ROOTS.join(', '))],
    'mouse, compact': [layer(FINE, OPS_ROOTS.join(', ')), layer(FINE, compactForms(OPS_ROOTS))],
    'touch, default': [],
    'touch, compact': [],
  };
  const expected = {
    'mouse, default': ['44px', '36px', '6px', '32px'],
    'mouse, compact': ['36px', '36px', '2px', '32px'],
    'touch, default': ['44px', '44px', '0px', '44px'],
    'touch, compact': ['44px', '44px', '0px', '44px'],
  };
  for (const [label, layers] of Object.entries(conditions)) {
    const vars = Object.assign({}, ops, ...layers);
    assert.deepEqual(['--row-height', '--table-head-height', '--cell-padding-y', '--control-height'].map((name) => px(vars[name], vars)), expected[label], label);
  }
});

test('emits functional typography helpers in the combined stylesheet', () => {
  assert.match(
    dualCss,
    /:root\[data-design="operations"\] \.ud-display,[^{]*\.design-operations \.ud-display[^{]*\{[^}]*font-size:var\(--text-display-fluid\)/,
  );
  assert.match(
    dualCss,
    /:root\[data-design="operations"\] \.ud-body,[^{]*\.design-operations \.ud-body[^{]*\{[^}]*font-size:0\.875rem/,
  );
});

// D-46: a page's title steps down one role on a narrow screen, the clamps UDesign Pages set by
// hand. The helpers read the fluid roles, so a title needs no inline size, and a consumer can
// still hold one by setting the role on the element. Operations' flat scale does not move.
test('publishes fluid title roles in every profile, and the title helpers read them', () => {
  assert.equal(varValue(presentationBlock, '--text-display-fluid'), 'clamp(var(--text-h1), 7vw, var(--text-display))');
  assert.equal(varValue(presentationBlock, '--text-h1-fluid'), 'clamp(var(--text-h2), 5vw, var(--text-h1))');
  for (const [label, body] of operationsBlocks) {
    assert.equal(varValue(body, '--text-display-fluid'), 'var(--text-display)', label);
    assert.equal(varValue(body, '--text-h1-fluid'), 'var(--text-h1)', label);
  }
  for (const [file, css] of [['tokens.css', dualCss], ['tokens-functional.css', functionalCss]]) {
    for (const step of ['display', 'h1']) {
      const helpers = [...css.matchAll(new RegExp(`([^{}]*\\.ud-${step}(?![\\w-])[^{}]*)\\{([^{}]*)\\}`, 'g'))];
      assert.ok(helpers.length > 0, `${file} has no .ud-${step} helper`);
      for (const [, selector, body] of helpers) {
        assert.match(body, new RegExp(`font-size:var\\(--text-${step}-fluid\\)`), `${file}: ${selector.trim()} sets a literal size`);
      }
    }
  }
});

test('resolves every token reference in every profile', () => {
  const functionalLight = deepMerge(baseTokens, functionalTokens);
  for (const [label, tree] of [
    ['brand light', baseTokens],
    ['brand dark', deepMerge(baseTokens, baseTokens.dark)],
    ['functional light', functionalLight],
    ['functional dark', deepMerge(functionalLight, deepMerge(baseTokens.dark, functionalTokens.dark))],
  ]) assertReferencesResolve(tree, label);
});

// D-45: react-remove-scroll-bar sets --removed-body-scroll-bar-size on <body> while a Select,
// Dialog or Sheet is open. Registered non-inherited, setting and clearing it restyles <body>
// alone instead of every element. Safe only while nothing reads it below <body>.
test('registers the scroll-lock property as non-inherited, and nothing here reads it', () => {
  for (const css of [dualCss, functionalCss]) {
    const rule = css.match(/@property --removed-body-scroll-bar-size\s*\{([^}]*)\}/)?.[1];
    assert.ok(rule, '@property --removed-body-scroll-bar-size is missing');
    assert.match(rule, /syntax:\s*"\*";/);
    assert.match(rule, /inherits:\s*false;/);
    assert.match(rule, /initial-value:\s*0px;/);
    assert.doesNotMatch(css, /var\(\s*--removed-body-scroll-bar-size/, 'the stylesheet reads a property that no longer inherits');
  }
  const source = fs.readFileSync(path.join(root, 'css/registry.css'), 'utf8').replace(/\r\n/g, '\n');
  assert.ok(dualCss.includes(source) && functionalCss.includes(source), 'the build must append css/registry.css to both compiled files');
});

test('generates token CSS deterministically', () => {
  execFileSync(process.execPath, ['scripts/build.mjs'], { cwd: root, stdio: 'pipe' });
  assert.equal(fs.readFileSync(path.join(root, 'dist/tokens.css'), 'utf8'), dualCss);
  assert.equal(fs.readFileSync(path.join(root, 'dist/tokens-functional.css'), 'utf8'), functionalCss);
});

// --- Motion (B1/B2/B4) and gamification scoping (B3) ---
// See udesign-docs standards/design/udesign-contract.md "Motion" and
// globalvision's docs/adr/0001-0002.

test('motion is byte-identical in the brand and functional profile blocks', () => {
  const brand = block(dualCss, ':root, :root[data-design="presentation"]');
  const functional = block(dualCss, ':root[data-design="operations"], .design-operations');
  assert.ok(brand, 'brand profile block not found');
  assert.ok(functional, 'functional profile block not found');
  // Derived, not listed: a hardcoded list silently stops covering any token
  // added after it was written, which is how a family drifts apart by profile.
  const names = [...new Set([...brand.matchAll(/(--motion-[a-z0-9-]+):/g)].map((m) => m[1]))];
  assert.ok(names.length >= 12, `expected the full motion family in the brand block, found ${names.length}`);
  for (const name of names) {
    const brandValue = brand.match(new RegExp(`${name}:\\s*([^;]+);`))?.[1];
    const functionalValue = functional.match(new RegExp(`${name}:\\s*([^;]+);`))?.[1];
    assert.ok(brandValue, `${name} missing from the brand block`);
    assert.equal(brandValue, functionalValue, `${name} diverges between brand and functional - B1 is wrong if this fails`);
  }
});

// The duration VOCABULARY is open: a component that needs an intent the system
// does not publish is the reason 22 of 24 components hardcoded their own values
// through v1.4.0. What is closed is the CEILING and the magnitude cap - see the
// contract's Motion section, which separates feedback presence from reaction
// magnitude. Do not re-freeze this to an exact set.
//
// 'ambient' and the loop family are continuous, non-interaction values: nobody
// waits on one period of a shimmer, so the interaction ceiling does not apply.
const INTERACTION_CEILING_MS = 400;
const NON_INTERACTION_DURATIONS = new Set(['ambient']);

test('every interaction duration stays at or under the ceiling', () => {
  for (const css of [dualCss, functionalCss]) {
    const durations = [...css.matchAll(/--motion-duration-([a-z0-9-]+):\s*(\d+)ms;/g)];
    assert.ok(durations.length > 0, 'no motion durations found');
    for (const [, intent, value] of durations) {
      if (NON_INTERACTION_DURATIONS.has(intent)) continue;
      assert.ok(
        Number(value) <= INTERACTION_CEILING_MS,
        `--motion-duration-${intent} is ${value}ms, past the ${INTERACTION_CEILING_MS}ms interaction ceiling`,
      );
    }
    assert.ok(
      durations.some(([, intent]) => intent === 'slow'),
      "'slow' is the named ceiling intent and must stay published",
    );
  }
});

test('the press family is published at bare :root, not behind data-game', () => {
  for (const css of [dualCss, functionalCss]) {
    for (const [, selector, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      if (!/--motion-press-scale:/.test(body)) continue;
      assert.doesNotMatch(
        selector,
        /data-game/,
        'press feedback is the floor for every application, not a gamification opt-in',
      );
    }
    const scale = Number(css.match(/--motion-press-scale:\s*([\d.]+);/)?.[1]);
    assert.ok(scale > 0.9 && scale < 1, `press scale ${scale} is outside the bounded range`);
  }
});

test('gamification custom properties never appear unscoped - the mechanical half of ADR-0001', () => {
  for (const css of [dualCss, functionalCss]) {
    let found = false;
    for (const [, selector, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      if (!/--moment-/.test(body)) continue;
      found = true;
      assert.match(selector, /data-game="on"/, `selector "${selector.trim()}" leaks a gamification token outside data-game="on"`);
    }
    assert.ok(found, 'expected at least one --moment- declaration to check');
  }
});

test('reduced motion zeroes duration and neutralizes moment scale by default', () => {
  for (const css of [dualCss, functionalCss]) {
    // The block itself, to its closing brace: the component rules after it may set
    // --interactive-pressed for their own surface (the work panel's ladder, W1-10).
    const start = css.indexOf('@media (prefers-reduced-motion: reduce)');
    assert.notEqual(start, -1, 'no prefers-reduced-motion block found');
    let depth = 0;
    let end = start;
    for (let i = css.indexOf('{', start); i < css.length; i += 1) {
      if (css[i] === '{') depth += 1;
      else if (css[i] === '}' && --depth === 0) { end = i + 1; break; }
    }
    const reduced = css.slice(start, end);
    assert.match(reduced, /--motion-duration-fast:\s*0ms;/);
    assert.match(reduced, /--motion-duration-emphasis:\s*0ms;/);
    assert.match(reduced, /--motion-duration-ambient:\s*0ms;/);
    assert.match(reduced, /--motion-loop-spin:\s*0ms;/);
    assert.match(reduced, /--motion-press-scale:\s*1;/);
    assert.match(reduced, /--motion-press-scale-subtle:\s*1;/);
    assert.match(reduced, /--moment-intensity-1-scale:\s*1;/);
    assert.match(reduced, /--moment-intensity-2-scale:\s*1;/);
    // Feedback survives motion removal: the delay that suppresses a spinner
    // flash is not motion, and the pressed colour is not motion either.
    assert.doesNotMatch(reduced, /--motion-delay-indicator:/);
    // W2-03: the tooltip waits for intent and the holds say how long something stays offered;
    // none of them moves anything, so none collapses.
    assert.doesNotMatch(reduced, /--motion-delay-tooltip:/);
    assert.doesNotMatch(reduced, /--undo-window:/);
    assert.doesNotMatch(reduced, /--toast-duration:/);
    assert.doesNotMatch(reduced, /--task-undo-window:/);
    assert.doesNotMatch(reduced, /--interactive-pressed:/);
    // Still scoped even inside the media query - see the prior test's guarantee.
    const gameRule = reduced.match(/:root\[data-game="on"\]\s*\{([^{}]*)\}/)?.[1];
    assert.ok(gameRule && /--moment-intensity-1-scale:\s*1;/.test(gameRule));
  }
});

// Item 1.10: a token's $description rides along as a trailing comment. A `;`
// inside one (press.scale has one) must not move where the value regex stops.
test('emits $description as a trailing comment without disturbing the value', () => {
  for (const css of [dualCss, functionalCss]) {
    assert.match(css, /--motion-duration-instant:\s*70ms;\s*\/\* Press compression, toggle flip\./);
    assert.equal(css.match(/--motion-press-scale:\s*([^;]+);/)?.[1], '0.97');
  }
});

// --- Scenarios (D-65) ---
// A scenario adapts one kind of surface. Its tokens exist only where a region opts in with
// data-scenario, as the moment family exists only behind data-game.
const TASK_TOKENS = [
  '--task-cat-day', '--task-cat-business', '--task-cat-ideas', '--task-cat-dev', '--task-cat-on',
  '--task-priority-high', '--task-overdue', '--task-tick', '--task-tick-on',
  '--task-radius', '--task-row-height', '--task-box', '--task-hit',
  '--task-hold', '--task-leave', '--task-undo-window', '--task-fade-reduced',
];
const TASK_DARK = [
  '--task-cat-day', '--task-cat-business', '--task-cat-ideas', '--task-cat-dev', '--task-cat-on',
  '--task-priority-high', '--task-tick', '--task-tick-on',
];

test('every task scenario token is emitted inside [data-scenario="task"]', () => {
  for (const css of [dualCss, functionalCss]) {
    const light = block(css, '[data-scenario="task"] {');
    assert.ok(light, 'the [data-scenario="task"] block is missing');
    for (const name of TASK_TOKENS) assert.match(light, new RegExp(`\\s${name}:`), `${name} missing from the scenario block`);
    const dark = block(css, ':root[data-theme="dark"] [data-scenario="task"]');
    assert.ok(dark, 'the dark task scenario block is missing');
    for (const name of TASK_DARK) assert.match(dark, new RegExp(`\\s${name}:`), `${name} missing from the dark scenario block`);
  }
});

test('task scenario tokens never appear outside a [data-scenario="task"] selector', () => {
  for (const css of [dualCss, functionalCss]) {
    let found = 0;
    for (const [, selector, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      if (!/--task-[a-z-]+\s*:/.test(body)) continue;
      found += 1;
      for (const part of selector.split(',')) {
        assert.match(part, /\[data-scenario="task"\]/, `selector "${part.trim()}" leaks a task scenario token`);
      }
    }
    assert.ok(found >= 3, `expected the light, dark and reduced-motion task blocks, found ${found}`);
  }
});

test('task scenario aliases follow the roles they name, and its timing is the motion roles', () => {
  for (const css of [dualCss, functionalCss]) {
    const light = block(css, '[data-scenario="task"] {');
    for (const [name, value] of [
      ['--task-overdue', 'var(--tone-warning-foreground)'],
      ['--task-hit', 'var(--touch-target-min)'],
      ['--task-hold', 'var(--motion-duration-fast)'],
      ['--task-leave', 'var(--motion-duration-standard)'],
      // D-69: the operations control corners, a literal (D-65, Δ-67).
      ['--task-radius', '6px'],
      // D-108 (amends D-65 rule 11): the row follows the app-wide density.
      ['--task-row-height', 'var(--row-height)'],
      ['--task-box', '20px'],
      ['--task-undo-window', '3s'],
      ['--task-fade-reduced', '120ms'],
    ]) assert.equal(light.match(new RegExp(`${name}:\\s*([^;]+);`))?.[1], value, name);
    const reduced = css.slice(css.lastIndexOf('@media (prefers-reduced-motion: reduce)'));
    const rule = reduced.match(/\[data-scenario="task"\]\s*\{([^{}]*)\}/)?.[1];
    assert.ok(rule, 'no reduced-motion rule for the task scenario');
    assert.match(rule, /--task-hold:\s*0ms;/);
    assert.match(rule, /--task-leave:\s*var\(--task-fade-reduced\);/);
    assert.doesNotMatch(rule, /--task-undo-window/, 'the undo window is a hold, not motion: it never collapses');
  }
});

// --- Wave 2 overlay tokens (W2-03, plan section 3.1) ---
// The tooltip's hover delay and the two holds publish once at :root, the same in both profiles and
// in the operations-only file, as every motion value does.
test('publishes the tooltip delay, the undo window and the toast time', () => {
  for (const css of [dualCss, functionalCss]) {
    const root = block(css, ':root');
    assert.equal(varValue(root, '--motion-delay-tooltip'), '400ms');
    assert.equal(varValue(root, '--undo-window'), '8s');
    assert.equal(varValue(root, '--toast-duration'), '5s');
    assert.equal(varValue(root, '--motion-delay-indicator'), '200ms');
  }
  assert.equal(baseTokens.motion.hold['undo-window'].$value.value, 8);
  assert.equal(baseTokens.motion.hold['toast-duration'].$value.value, 5);
  // The task tool's tick keeps its own 3s hold (D-65): the 8s window does not replace it.
  assert.match(dualCss, /--task-undo-window:\s*3s;/);
});

test('stacks toasts under modals, popovers over them and tooltips on top', () => {
  const root = block(dualCss, ':root');
  const z = (name) => Number(varValue(root, name));
  assert.ok(z('--z-sticky') < z('--z-toast'));
  assert.ok(z('--z-toast') < z('--z-modal'));
  assert.ok(z('--z-modal') < z('--z-popover'));
  assert.ok(z('--z-popover') < z('--z-tooltip'));
  // Operations draws the overlay edge with its ring; the border stays, transparent, for forced colours.
  const operations = block(dualCss, ':root[data-design="operations"], .design-operations');
  assert.equal(varValue(operations, '--overlay-border'), 'transparent');
  assert.equal(varValue(operations, '--kbd-border'), 'var(--border)');
});
