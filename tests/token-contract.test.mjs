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
const operationsBlocks = [
  ['dual operations', block(dualCss, ':root[data-design="operations"], .design-operations')],
  ['standalone operations', block(functionalCss, ':root')],
];

function varValue(body, name) {
  return body.match(new RegExp(`${name}:\\s*([^;]+);`))?.[1].trim();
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

test('operations draws hierarchy from structure: square corners, flat cards', () => {
  for (const [label, body] of operationsBlocks) {
    for (const name of ['--radius-sm', '--radius', '--radius-lg']) assert.equal(varValue(body, name), '0px', `${name} in ${label}`);
    for (const name of ['--shadow-1', '--shadow-2']) assert.equal(varValue(body, name), 'none', `${name} in ${label}`);
  }
  assert.notEqual(varValue(presentationBlock, '--radius'), '0px', 'presentation keeps its radius scale');
  assert.notEqual(varValue(presentationBlock, '--shadow-2'), 'none', 'presentation cards float on --shadow-2 (D-27)');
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

test('operations numbers are tabular mono; presentation numbers stay proportional', () => {
  for (const [label, body] of operationsBlocks) {
    assert.equal(varValue(body, '--font-numeric'), 'var(--font-data)', label);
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
};

test('publishes every token hook at :root with its default, in both stylesheets', () => {
  const sourceNames = Object.keys(baseTokens.hook).filter((key) => !key.startsWith('$')).map((key) => `--${key}`);
  assert.deepEqual(sourceNames.sort(), Object.keys(HOOK_DEFAULTS).sort(), 'the hook group and this contract list the same tokens');
  for (const [label, body] of [['tokens.css :root', presentationBlock], ['tokens-functional.css :root', block(functionalCss, ':root')]]) {
    for (const [name, value] of Object.entries(HOOK_DEFAULTS)) assert.equal(varValue(body, name), value, `${name} in ${label}`);
  }
  // The operations profile changes no hook: it inherits the :root values.
  assert.equal(Object.keys(functionalTokens.hook ?? {}).length, 0, 'operations overrides no hook today');
});

// A var() resolves where it is declared, so a nested .design-operations region declares the
// hooks that read another variable again: --cell-padding-y then follows its 12px --surface-padding.
test('the operations block declares again exactly the hooks whose default is a var()', () => {
  const operations = block(dualCss, ':root[data-design="operations"], .design-operations');
  const viaVar = Object.entries(HOOK_DEFAULTS).filter(([, value]) => value.startsWith('var('));
  assert.deepEqual(viaVar.map(([name]) => name).sort(), ['--cell-padding-y', '--nav-item-height', '--row-height', '--table-head-height', '--toolbar-height']);
  for (const [name, value] of Object.entries(HOOK_DEFAULTS)) {
    assert.equal(varValue(operations, name), value.startsWith('var(') ? value : undefined, `${name} in the operations block`);
  }
});

// data-density="compact" | "comfortable" | "floor" is a contract for overlays: until one defines
// it, the attribute selects nothing.
test('today\'s tokens define no density block', () => {
  for (const css of [dualCss, functionalCss]) assert.doesNotMatch(css, /data-density/);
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
    const reduced = css.slice(css.indexOf('@media (prefers-reduced-motion: reduce)'));
    assert.notEqual(reduced.indexOf('@media'), -1, 'no prefers-reduced-motion block found');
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
      ['--task-radius', '6px'],
      ['--task-row-height', '48px'],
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
