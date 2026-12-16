import StyleDictionary from 'style-dictionary';
import fs from 'fs';
import path from 'path';

// Maps token paths (dot-joined) to the exact CSS variable names this system
// has always used. Not a mechanical transform: some names are intentionally
// shorter than their path (color.accent.base -> --ud-accent) or renamed
// (role.border -> --border-color, to avoid colliding with the primitive
// concept "border"). Kept explicit so the compiled output is a byte-faithful
// successor to the hand-compiled CSS this package replaces.

const BRAND_VAR = {
  'color.accent.wash': '--ud-accent-wash',
  'color.accent.300': '--ud-accent-300',
  'color.accent.400': '--ud-accent-400',
  'color.accent.base': '--ud-accent',
  'color.accent.deep': '--ud-accent-deep',
  'color.accent.700': '--ud-accent-700',
  'color.cream': '--ud-cream',
  'color.ink': '--ud-ink',
  'color.white': '--ud-white',
};

const NEUTRAL_VAR = {
  'color.neutral.panel': '--ud-panel',
  'color.neutral.panel-2': '--ud-panel-2',
  'color.neutral.border': '--ud-border',
  'color.neutral.border-strong': '--ud-border-strong',
  'color.neutral.muted': '--ud-muted',
  'color.neutral.muted-soft': '--ud-muted-soft',
};

const STATUS_VAR = {
  'color.status.success': '--ud-success',
  'color.status.success-bg': '--ud-success-bg',
  'color.status.warning': '--ud-warning',
  'color.status.warning-bg': '--ud-warning-bg',
  'color.status.danger': '--ud-danger',
  'color.status.danger-bg': '--ud-danger-bg',
};

const ROLE_VAR = {
  background: '--background',
  foreground: '--foreground',
  card: '--card',
  'card-foreground': '--card-foreground',
  popover: '--popover',
  'popover-foreground': '--popover-foreground',
  backdrop: '--backdrop',
  'on-dark-photo': '--on-dark-photo',
  'on-light-photo': '--on-light-photo',
  primary: '--primary',
  'primary-foreground': '--primary-foreground',
  'primary-hover': '--primary-hover',
  'primary-pressed': '--primary-pressed',
  secondary: '--secondary',
  'secondary-foreground': '--secondary-foreground',
  'secondary-hover': '--secondary-hover',
  'secondary-pressed': '--secondary-pressed',
  muted: '--muted',
  'muted-foreground': '--muted-foreground',
  accent: '--accent',
  'accent-foreground': '--accent-foreground',
  border: '--border-color',
  'border-strong': '--border-strong',
  input: '--input',
  ring: '--ring',
  destructive: '--destructive',
  'destructive-foreground': '--destructive-foreground',
  'destructive-pressed': '--destructive-pressed',
  'destructive-hover': '--destructive-hover',
  sidebar: '--sidebar',
  'sidebar-foreground': '--sidebar-foreground',
  'sidebar-primary': '--sidebar-primary',
  'sidebar-primary-foreground': '--sidebar-primary-foreground',
  'sidebar-accent': '--sidebar-accent',
  'sidebar-accent-foreground': '--sidebar-accent-foreground',
  'sidebar-border': '--sidebar-border',
  'sidebar-ring': '--sidebar-ring',
  highlight: '--highlight',
  'primary-text': '--primary-text',
  client: '--client',
  // Wave 1 (D-69 to D-71): the two hover ladders, the work panel's rim, a card in the panel, and the
  // lines a table and a card read.
  'canvas-hover': '--canvas-hover',
  'canvas-pressed': '--canvas-pressed',
  'panel-hover': '--panel-hover',
  'panel-pressed': '--panel-pressed',
  'panel-card': '--panel-card',
  'panel-card-field': '--panel-card-field',
  'shell-edge': '--shell-edge',
  'row-divider': '--row-divider',
  'header-divider': '--header-divider',
  'card-border': '--card-border',
  // Wave 5 slice 1 (W5-03, D-111, Δ-224): the board's column and card, read by the Board and ud-board
  // (slice 3).
  'board-column': '--board-column',
  'board-card': '--board-card',
  'board-card-hover': '--board-card-hover',
};

const TONES = ['neutral', 'info', 'success', 'warning', 'danger', 'progress', 'brand'];
const TONE_ROLES = ['foreground', 'surface', 'border', 'solid', 'solid-foreground'];
const METRICS = ['positive', 'negative', 'neutral'];
const METRIC_ROLES = ['foreground', 'surface', 'border'];
const DATA_ROLES = ['1', '2', '3', '4', '5', '6', '7', '8', 'muted', 'grid', 'axis', 'tooltip', 'tooltip-foreground'];
const ENTITY_ROLES = ['foreground', 'surface', 'border', 'solid'];
const INTERACTION_ROLES = ['hover', 'pressed', 'selected', 'selected-foreground', 'selected-border', 'focus', 'disabled', 'disabled-foreground'];
const SURFACE_ROLES = ['raised', 'raised-foreground', 'sunken', 'sunken-foreground', 'overlay', 'overlay-foreground', 'console', 'console-foreground'];
const RESPONSIVE_VAR = {
  'touch-target-min': '--touch-target-min',
  'control-height': '--control-height',
  'control-height-compact': '--control-height-compact',
  'content-gutter-mobile': '--content-gutter-mobile',
  'dialog-inline-size-mobile': '--dialog-inline-size-mobile',
  'dialog-block-size-max': '--dialog-block-size-max',
  'safe-area-bottom': '--safe-area-bottom',
  'surface-padding': '--surface-padding',
};

// Token hooks (ECH-527): what the registry and css/components.css read through a variable so a
// profile or an overlay can change it. Published at :root; every default is the old rendering.
// A key under `hook` that this map does not name fails the build (formatHooks), never drops.
const HOOK_VAR = {
  'sidebar-width': '--sidebar-width',
  'sidebar-border-width': '--sidebar-border-width',
  'toolbar-height': '--toolbar-height',
  'toolbar-padding-x': '--toolbar-padding-x',
  'shell-inset': '--shell-inset',
  'shell-radius': '--shell-radius',
  'shell-panel': '--shell-panel',
  'row-height': '--row-height',
  'table-head-height': '--table-head-height',
  'cell-padding-x': '--cell-padding-x',
  'cell-padding-y': '--cell-padding-y',
  'control-padding-x': '--control-padding-x',
  'control-padding-x-compact': '--control-padding-x-compact',
  'field-padding-x': '--field-padding-x',
  'field-padding-y': '--field-padding-y',
  'text-sm': '--text-sm',
  'text-sm-leading': '--text-sm-leading',
  'text-xs': '--text-xs',
  'text-xs-leading': '--text-xs-leading',
  // Surface hairlines only (card, alert, dialog and sheet edges, table lines). A control's
  // boundary keeps a literal 1px: a boundary that identifies a control must not be removable.
  'border-width': '--border-width',
  'focus-ring-width': '--focus-ring-width',
  'focus-ring-offset': '--focus-ring-offset',
  'nav-item-height': '--nav-item-height',
  'content-max': '--content-max',
  'peek-width': '--peek-width',
  // Wave 1 (D-69 to D-72): read by the components later slices change; each reader writes the
  // token's value as its fallback.
  'row-divider-width': '--row-divider-width',
  'badge-radius': '--badge-radius',
  'badge-height': '--badge-height',
  'badge-weight': '--badge-weight',
  'fw-heading': '--fw-heading',
  'tracking-display': '--tracking-display',
  'text-body-leading': '--text-body-leading',
  'sidebar-rail-width': '--sidebar-rail-width',
  'counter-height': '--counter-height',
  // Wave 2 (W2-03): the overlays' one edge, a keycap's edge, and the stacking order. Every reader
  // writes the default as its var() fallback.
  'overlay-border': '--overlay-border',
  'kbd-border': '--kbd-border',
  'z-sticky': '--z-sticky',
  'z-toast': '--z-toast',
  'z-modal': '--z-modal',
  'z-popover': '--z-popover',
  'z-tooltip': '--z-tooltip',
  // Wave 4 slice 1 (W4-04): the record page's property column, read by screens until RecordLayout.
  'record-side-width': '--record-side-width',
  // Wave 5 slice 1 (W5-03, Δ-224): a board column's width, read by the Board and ud-board (slice 3).
  'board-column-width': '--board-column-width',
};

const RADIUS_VAR = { sm: '--radius-sm', base: '--radius', lg: '--radius-lg', pill: '--radius-pill' };

// Operations conditions (D-69, D-70): tokens/conditions.tokens.json. Each group is emitted after the
// operations blocks, inside its media query and on its density attribute. A key names the custom
// property it sets, without the leading dashes, and must be a published one (CONDITION_NAMES).
const CONDITION_EXTENSION = 'com.udesign.condition';

// Motion: general-purpose, available at bare :root regardless of data-game -
// a loading spinner needs these as much as a gamification moment does.
const MOTION_DURATION_VAR = {
  instant: '--motion-duration-instant',
  fast: '--motion-duration-fast',
  standard: '--motion-duration-standard',
  emphasis: '--motion-duration-emphasis',
  slow: '--motion-duration-slow',
  ambient: '--motion-duration-ambient',
};
const MOTION_EASING_VAR = {
  standard: '--motion-easing-standard',
  fast: '--motion-easing-fast',
  enter: '--motion-easing-enter',
  exit: '--motion-easing-exit',
  emphasis: '--motion-easing-emphasis',
};
// Loop periods collapse under reduced motion the same way durations do.
const MOTION_LOOP_VAR = { spin: '--motion-loop-spin' };
// Press magnitude: a motion value, so it lives in this family and collapses to
// 1 under reduced motion. The pressed *color* is --interactive-pressed and does
// not collapse - that is what keeps the press legible without motion.
const MOTION_PRESS_VAR = { scale: '--motion-press-scale', 'scale-subtle': '--motion-press-scale-subtle' };
// Delay is deliberately absent from the reduced-motion collapse below: it
// suppresses a flash, it does not move anything.
const MOTION_DELAY_VAR = { indicator: '--motion-delay-indicator', tooltip: '--motion-delay-tooltip' };
// Holds (W2-03): how long something stays offered, an undo toast or a success toast. Not motion, so
// absent from the reduced-motion collapse too.
const MOTION_HOLD_VAR = { 'undo-window': '--undo-window', 'toast-duration': '--toast-duration' };

// Moment: gamification-exclusive (ADR-0001). Compiled only under
// [data-game="on"], never at bare :root - see formatMomentBlock.
const MOMENT_VAR = { 'intensity-1-scale': '--moment-intensity-1-scale', 'intensity-2-scale': '--moment-intensity-2-scale' };

function getPath(tree, dotted) {
  if (!tree || !dotted) return undefined;
  return dotted.split('.').reduce((node, key) => node?.[key], tree);
}

function dim(d) {
  if (!d) return '0px';
  return `${d.value}${d.unit}`;
}

function rgba(color) {
  if (!color || !color.components) return 'rgba(0,0,0,0)';
  const [r, g, b] = color.components.map((c) => Math.round(c * 255));
  return `rgba(${r},${g},${b},${color.alpha})`;
}

function cubicBezierCss(v) {
  if (!Array.isArray(v) || v.length !== 4) return 'ease';
  return `cubic-bezier(${v.join(', ')})`;
}

// A token's $description as a trailing CSS comment. No `{`, `}`, `;`, or `*/`
// survive, so the contract tests' block() and value regexes still parse it.
function descriptionComment(token) {
  const description = token && token.$description;
  if (!description) return '';
  const safe = description
    .replace(/\*\//g, '* /')
    .replace(/[{}]/g, '')
    .replace(/;/g, ',');
  return ` /* ${safe} */`;
}

const GENERIC_FONT_KEYWORDS = new Set(['serif', 'sans-serif', 'monospace', 'cursive', 'fantasy', 'system-ui']);
function fontFamilyCss(list) {
  if (!list || !Array.isArray(list)) return 'sans-serif';
  return list.map((f) => (GENERIC_FONT_KEYWORDS.has(f) ? f : `'${f}'`)).join(', ');
}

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

function semanticEntries() {
  const entries = [];
  for (const [key, name] of Object.entries(ROLE_VAR)) entries.push([`role.${key}`, name]);
  for (const tone of TONES) {
    for (const role of TONE_ROLES) entries.push([`tone.${tone}.${role}`, `--tone-${tone}-${role}`]);
  }
  for (const metric of METRICS) {
    for (const role of METRIC_ROLES) entries.push([`metric.${metric}.${role}`, `--metric-${metric}-${role}`]);
  }
  for (const role of DATA_ROLES) entries.push([`data.${role}`, `--data-${role}`]);
  for (let entity = 1; entity <= 4; entity += 1) {
    for (const role of ENTITY_ROLES) entries.push([`entity.${entity}.${role}`, `--entity-${entity}-${role}`]);
  }
  for (const role of INTERACTION_ROLES) entries.push([`interactive.${role}`, `--interactive-${role}`]);
  for (const role of SURFACE_ROLES) entries.push([`surface.${role}`, `--surface-${role}`]);
  return entries;
}

const SEMANTIC_ENTRIES = semanticEntries();
const PATH_TO_VAR = Object.fromEntries([
  ...Object.entries(BRAND_VAR).map(([tokenPath, cssVar]) => [tokenPath, cssVar]),
  ...Object.entries(NEUTRAL_VAR).map(([tokenPath, cssVar]) => [tokenPath, cssVar]),
  ...Object.entries(STATUS_VAR).map(([tokenPath, cssVar]) => [tokenPath, cssVar]),
  ...SEMANTIC_ENTRIES,
]);

function cssTokenValue(token) {
  if (!token || token.$value === undefined) return undefined;
  const value = token.$value;
  if (typeof value === 'string' && value.startsWith('{') && value.endsWith('}')) {
    const referencedVariable = PATH_TO_VAR[value.slice(1, -1)];
    if (referencedVariable) return `var(${referencedVariable})`;
  }
  return value?.hex || value;
}

// Semantic families that surface $description (motion is emitted separately).
// ponytail: tone and interactive carry no per-token descriptions yet, so this emits nothing until one is written.
const DESCRIPTION_COMMENT_PREFIXES = ['tone.', 'interactive.'];

function formatSemanticGroups(t) {
  const lines = ['  /* Semantic roles */'];
  for (const [tokenPath, cssVariable] of SEMANTIC_ENTRIES) {
    const token = getPath(t, tokenPath);
    const value = cssTokenValue(token);
    if (value !== undefined) {
      const comment = DESCRIPTION_COMMENT_PREFIXES.some((prefix) => tokenPath.startsWith(prefix))
        ? descriptionComment(token)
        : '';
      lines.push(`  ${cssVariable}: ${value};${comment}`);
    }
    if (tokenPath === 'role.border' && value !== undefined) lines.push('  --border: var(--border-color);');
  }
  return lines.join('\n');
}

function formatResponsive(t) {
  const lines = ['  /* Responsive contracts */'];
  for (const [key, cssVariable] of Object.entries(RESPONSIVE_VAR)) {
    const token = t.responsive?.[key];
    if (!token || token.$value === undefined) continue;
    const value = token.$value;
    lines.push(`  ${cssVariable}: ${typeof value === 'object' ? dim(value) : value};`);
  }
  return lines.join('\n');
}

function hookValue(token) {
  const value = token.$value;
  if (value && typeof value === 'object' && 'value' in value && 'unit' in value) return dim(value);
  if (typeof value === 'number') return String(value);
  if (typeof value === 'string' && /^\{[^{}]+\}$/.test(value)) {
    const [family, key] = value.slice(1, -1).split('.');
    const name = family === 'responsive' ? RESPONSIVE_VAR[key] : family === 'hook' ? HOOK_VAR[key] : undefined;
    if (!name) throw new Error(`hook token references ${value}, which has no published custom property`);
    return `var(${name})`;
  }
  if (typeof value === 'string') return value;
  throw new Error(`hook token has a value the build cannot write: ${JSON.stringify(value)}`);
}

// The hooks at :root, each with what reads it. A block that re-declares a profile's values
// (.design-operations) declares again the hooks whose default is a var(), since a var()
// resolves where it is declared: --cell-padding-y must follow that block's --surface-padding.
// `overrides` (a profile block): the profile's own hook values, then every other hook whose value
// is a var(), so it resolves in this block. Without it, every hook (the :root blocks).
function formatHooks(hooks, { overrides } = {}) {
  const named = (group) => Object.keys(group ?? {}).filter((key) => !key.startsWith('$'));
  const unnamed = [...named(hooks), ...named(overrides)].filter((key) => !HOOK_VAR[key]);
  if (unnamed.length) throw new Error(`hook tokens missing from HOOK_VAR in build.mjs: ${[...new Set(unnamed)].join(', ')}`);
  const lines = [overrides
    ? '  /* Token hooks: this profile\'s own values, and every hook whose value is a var(), declared again so it resolves in this block */'
    : '  /* Token hooks (ECH-527) */'];
  for (const [key, cssVariable] of Object.entries(HOOK_VAR)) {
    const own = overrides?.[key];
    const token = own ?? hooks?.[key];
    if (!token || token.$value === undefined) throw new Error(`hook token ${key} is missing from the token source`);
    const value = hookValue(token);
    if (overrides && !own && !value.includes('var(')) continue;
    lines.push(`  ${cssVariable}: ${value};${descriptionComment(token)}`);
  }
  return lines.join('\n');
}

// A shadow token: one layer, or an array of layers (DTCG), written as one box-shadow list.
// A single layer with no blur or no opacity is `none` (operations' flat cards); a list of layers
// always draws, since a 0-blur layer there is a ring.
function shadowCss(value) {
  const layer = (s) => `${dim(s.offsetX)} ${dim(s.offsetY)} ${dim(s.blur)} ${dim(s.spread)} ${rgba(s.color)}`;
  if (Array.isArray(value)) return value.map(layer).join(', ');
  if (value.color?.alpha === 0 || (value.blur && value.blur.value === 0)) return 'none';
  return layer(value);
}

function formatShadows(shadowSource) {
  const L = [];
  for (const [key, token] of Object.entries(shadowSource ?? {})) {
    if (key.startsWith('$') || !token || !token.$value) continue;
    L.push(`  --shadow-${key}: ${shadowCss(token.$value)};`);
  }
  return L;
}

function formatVarsBlock(t, baseTree, selector, { emitPrimitives = false, emitStructure = false, shadows, hooks } = {}) {
  const L = [];
  L.push(`${selector} {`);

  if (emitPrimitives) {
    L.push('  /* Primitives: brand */');
    for (const [path, name] of Object.entries(BRAND_VAR)) {
      const node = getPath(t, path);
      if (node && node.$value) {
        L.push(`  ${name}: ${node.$value.hex || node.$value};`);
      }
    }
    L.push('');
    L.push('  /* Primitives: warm stone neutrals (never slate) */');
    for (const [path, name] of Object.entries(NEUTRAL_VAR)) {
      const node = getPath(t, path);
      if (node && node.$value) {
        L.push(`  ${name}: ${node.$value.hex || node.$value};`);
      }
    }
    L.push('');
    L.push('  /* Primitives: status */');
    for (const [path, name] of Object.entries(STATUS_VAR)) {
      const node = getPath(t, path);
      if (node && node.$value) {
        L.push(`  ${name}: ${node.$value.hex || node.$value};`);
      }
    }
    L.push('');
  }

  L.push(formatSemanticGroups(t));

  if (emitPrimitives) {
    L.push('  /* --client overrides per page: :root{ --client:#E23A2E } */');
  }

  if (!emitStructure) {
    // A dark block carries structure only where its profile sets its own elevation (operations dark).
    if (shadows) {
      L.push('');
      L.push('  /* Elevation */');
      L.push(...formatShadows(shadows));
    }
    // And the hooks its profile moves in dark only (operations dark's --overlay-border, Δ-108).
    const own = Object.keys(hooks ?? {}).filter((key) => !key.startsWith('$'));
    if (own.length) {
      const unnamed = own.filter((key) => !HOOK_VAR[key]);
      if (unnamed.length) throw new Error(`dark hook tokens missing from HOOK_VAR in build.mjs: ${unnamed.join(', ')}`);
      L.push('');
      L.push("  /* Token hooks: this theme's own values */");
      for (const key of own) L.push(`  ${HOOK_VAR[key]}: ${hookValue(hooks[key])};${descriptionComment(hooks[key])}`);
    }
    L.push('}');
    return L.join('\n');
  }

  L.push('');
  L.push('  /* Type */');
  const fontDisplay = t.font?.family?.display?.$value || baseTree.font.family.display.$value;
  const fontBody = t.font?.family?.body?.$value || baseTree.font.family.body.$value;
  const fontData = t.font?.family?.data?.$value || baseTree.font.family.data.$value;
  L.push(`  --font-display: ${fontFamilyCss(fontDisplay)};`);
  L.push(`  --font-body: ${fontFamilyCss(fontBody)};`);
  L.push(`  --font-data: ${fontFamilyCss(fontData)};`);
  // D-19 item 4: figures resolve through one pair, so a component marks a number
  // once and each profile decides proportional or tabular mono.
  const numericRef = (t.font?.family?.numeric || baseTree.font.family.numeric).$value.slice(1, -1);
  L.push(`  --font-numeric: var(--font-${numericRef.split('.').pop()});`);
  L.push(`  --font-numeric-variant: ${(t.font?.['numeric-variant'] || baseTree.font['numeric-variant']).$value};`);
  // The scale as variables, so components reach it too, not only the .ud-* helpers (Δ-12).
  for (const step of ['display', 'h1', 'h2', 'h3', 'body']) {
    const token = t.typography?.[step] || baseTree.typography[step];
    L.push(`  --text-${step}: ${dim(token.$value.fontSize)};`);
  }
  // D-46: a title's size on any screen. Declared in every block that declares the scale,
  // since a var() resolves where it is declared: .design-operations needs its own.
  for (const step of FLUID_STEPS) {
    const token = t.fluid?.[step] || baseTree.fluid[step];
    L.push(`  --text-${step}-fluid: ${token.$value};`);
  }

  if (emitPrimitives) {
    const weightLine = Object.entries(baseTree.font.weight)
      .filter(([key]) => !key.startsWith('$'))
      .map(([key, token]) => `--fw-${key}:${token.$value}`)
      .join('; ');
    L.push(`  ${weightLine};`);
  }

  L.push('');
  L.push('  /* Radius */');
  for (const [key, name] of Object.entries(RADIUS_VAR)) {
    const rTok = t.radius?.[key] || baseTree.radius[key];
    if (rTok && rTok.$value) {
      L.push(`  ${name}: ${dim(rTok.$value)};`);
    }
  }

  if (emitPrimitives) {
    L.push('');
    L.push('  /* Space */');
    const spaceLine = Object.entries(baseTree.space)
      .filter(([key]) => !key.startsWith('$'))
      .map(([key, token]) => `--space-${key}:${dim(token.$value)}`)
      .join('; ');
    L.push(`  ${spaceLine};`);
  }

  L.push('');
  L.push('  /* Elevation */');
  L.push(...formatShadows(t.shadow || baseTree.shadow));

  L.push('');
  L.push('  /* Motion: read from baseTree only, never from t - the structural');
  L.push('     enforcement of "identical in both profiles" (contract Motion section).');
  L.push('     tokens/functional.tokens.json has no motion key to override this with. */');
  for (const [key, name] of Object.entries(MOTION_DURATION_VAR)) {
    const token = baseTree.motion.duration[key];
    if (token && token.$value) L.push(`  ${name}: ${dim(token.$value)};${descriptionComment(token)}`);
  }
  for (const [key, name] of Object.entries(MOTION_EASING_VAR)) {
    const token = baseTree.motion.easing[key];
    if (token && token.$value) L.push(`  ${name}: ${cubicBezierCss(token.$value)};${descriptionComment(token)}`);
  }
  for (const [key, name] of Object.entries(MOTION_DELAY_VAR)) {
    const token = baseTree.motion.delay?.[key];
    if (token && token.$value) L.push(`  ${name}: ${dim(token.$value)};${descriptionComment(token)}`);
  }
  for (const [key, name] of Object.entries(MOTION_HOLD_VAR)) {
    const token = baseTree.motion.hold?.[key];
    if (token && token.$value) L.push(`  ${name}: ${dim(token.$value)};${descriptionComment(token)}`);
  }
  for (const [key, name] of Object.entries(MOTION_LOOP_VAR)) {
    const token = baseTree.motion.loop?.[key];
    if (token && token.$value) L.push(`  ${name}: ${dim(token.$value)};${descriptionComment(token)}`);
  }
  for (const [key, name] of Object.entries(MOTION_PRESS_VAR)) {
    const token = baseTree.motion.press?.[key];
    if (token && token.$value !== undefined) L.push(`  ${name}: ${token.$value};${descriptionComment(token)}`);
  }

  // Not behind emitPrimitives: the dual operations block must be able to emit
  // its own responsive values (--surface-padding), or the fork silently drops.
  L.push('');
  L.push(formatResponsive(t));

  // Every block that carries structure: the full set where primitives are (:root); in the
  // operations block its own values and the var() defaults again, so .design-operations resolves
  // them there.
  L.push('');
  L.push(emitPrimitives
    ? formatHooks(t.hook ?? baseTree.hook)
    : formatHooks(baseTree.hook, { overrides: t.hook ?? {} }));

  L.push('}');
  return L.join('\n');
}

function formatMomentBlock(baseTree, selector) {
  const L = [];
  L.push(`${selector} {`);
  L.push('  /* Gamification-exclusive (ADR-0001). Inert without data-game="on": */');
  L.push('  /* this block is the only place these two custom properties are emitted. */');
  for (const [key, name] of Object.entries(MOMENT_VAR)) {
    const token = baseTree.moment[key];
    if (token && token.$value !== undefined) L.push(`  ${name}: ${token.$value};`);
  }
  L.push('}');
  return L.join('\n');
}

// Scenarios (D-65): each group under `scenario` compiles only under its own
// [data-scenario] attribute, never at bare :root, as the moment family stays behind
// data-game. Its dark values sit under `dark.scenario` and combine with the dark selectors.
// A reference compiles to the var() of the role it names, so an alias keeps following
// the profile and the theme it is read in.
function scenarioReferenceVar(reference) {
  if (PATH_TO_VAR[reference]) return PATH_TO_VAR[reference];
  const [family, group, key] = reference.split('.');
  if (family === 'motion' && group === 'duration' && MOTION_DURATION_VAR[key]) return MOTION_DURATION_VAR[key];
  if (family === 'responsive' && RESPONSIVE_VAR[group]) return RESPONSIVE_VAR[group];
  if (family === 'radius' && RADIUS_VAR[group]) return RADIUS_VAR[group];
  // D-108: a scenario value may follow a token hook, such as the task row's --row-height.
  if (family === 'hook' && key === undefined && HOOK_VAR[group]) return HOOK_VAR[group];
  throw new Error(`scenario token references {${reference}}, which has no published custom property`);
}

function scenarioValue(token) {
  const value = token.$value;
  if (typeof value === 'string' && /^\{[^{}]+\}$/.test(value)) return `var(${scenarioReferenceVar(value.slice(1, -1))})`;
  if (value && typeof value === 'object' && value.hex) return value.hex;
  if (value && typeof value === 'object' && 'value' in value && 'unit' in value) return `${value.value}${value.unit}`;
  if (typeof value === 'string' || typeof value === 'number') return String(value);
  throw new Error(`scenario token has a value the build cannot write: ${JSON.stringify(value)}`);
}

function scenarioEntries(group, prefix, entries = []) {
  for (const [key, node] of Object.entries(group ?? {})) {
    if (key.startsWith('$') || !node || typeof node !== 'object') continue;
    const name = `${prefix}-${key}`;
    if ('$value' in node) entries.push([name, node]);
    else scenarioEntries(node, name, entries);
  }
  return entries;
}

const DARK_SELECTORS = [':root[data-theme="dark"]', '.dark'];

function formatScenarioBlocks(baseTree) {
  const L = [];
  for (const [scenario, group] of Object.entries(baseTree.scenario ?? {})) {
    if (scenario.startsWith('$')) continue;
    const scope = `[data-scenario="${scenario}"]`;
    const entries = scenarioEntries(group, `--${scenario}`);
    L.push(`${scope} {`);
    L.push(`  /* Scenario "${scenario}": inert without data-scenario="${scenario}" on a region root. */`);
    for (const [name, token] of entries) L.push(`  ${name}: ${scenarioValue(token)};${descriptionComment(token)}`);
    L.push('}');
    const dark = scenarioEntries(baseTree.dark?.scenario?.[scenario], `--${scenario}`);
    if (dark.length) {
      L.push('');
      L.push(`${DARK_SELECTORS.flatMap((selector) => [`${selector} ${scope}`, `${selector}${scope}`]).join(', ')} {`);
      for (const [name, token] of dark) L.push(`  ${name}: ${scenarioValue(token)};`);
      L.push('}');
    }
    // Reduced motion: a hold reads a motion role and collapses with it; a leave keeps
    // one short opacity fade instead of 0ms (D-65 departure 7).
    const names = new Set(entries.map(([name]) => name));
    const hold = `--${scenario}-hold`;
    const leave = `--${scenario}-leave`;
    const fade = `--${scenario}-fade-reduced`;
    if (names.has(hold) || (names.has(leave) && names.has(fade))) {
      L.push('');
      L.push('@media (prefers-reduced-motion: reduce) {');
      L.push(`  ${scope} {`);
      if (names.has(hold)) L.push(`    ${hold}: 0ms;`);
      if (names.has(leave) && names.has(fade)) L.push(`    ${leave}: var(${fade});`);
      L.push('  }');
      L.push('}');
    }
    L.push('');
  }
  return L.join('\n').trimEnd();
}

// --- Operations conditions (D-69, D-70) -------------------------------------------------------
// The custom properties a condition may set, and where the operations profile's own value of each
// comes from: the "default" density block writes that value back on an element that asks for the
// default inside a region that set another density.
const TYPE_STEP_VAR = { 'text-display': 'display', 'text-h1': 'h1', 'text-h2': 'h2', 'text-h3': 'h3', 'text-body': 'body' };
const FLUID_VAR = { 'text-display-fluid': 'display', 'text-h1-fluid': 'h1' };

function operationsValue(key, tree) {
  if (HOOK_VAR[key]) return hookValue(tree.hook[key]);
  if (RESPONSIVE_VAR[key]) return dim(tree.responsive[key].$value);
  if (TYPE_STEP_VAR[key]) return dim(tree.typography[TYPE_STEP_VAR[key]].$value.fontSize);
  if (FLUID_VAR[key]) return tree.fluid[FLUID_VAR[key]].$value;
  throw new Error(`condition token ${key} names no published custom property`);
}

function conditionGroups(conditionsTree) {
  return Object.entries(conditionsTree?.condition ?? {})
    .filter(([key]) => !key.startsWith('$'))
    .map(([name, group]) => {
      const where = group.$extensions?.[CONDITION_EXTENSION] ?? {};
      const values = Object.entries(group).filter(([key]) => !key.startsWith('$')).map(([key, token]) => {
        const value = token.$value;
        const css = value && typeof value === 'object' ? dim(value) : String(value);
        return [key, css];
      });
      return { name, media: where.media, density: where.density, productDefault: where['product-default'] === true, values };
    });
}

/**
 * The condition blocks, after the operations profile blocks. `roots` select the operations
 * profile (`:root[data-design="operations"]` and `.design-operations` in the dual file, `:root` in
 * the operations-only file). A density is written on the root, or on a descendant where a
 * documentation surface shows one (rule 6). Every hook whose operations value reads a moved
 * property is declared again in each density block, so it resolves on that element.
 */
function formatConditionBlocks(conditionsTree, operationsTree, roots) {
  const groups = conditionGroups(conditionsTree);
  if (!groups.length) return '';
  for (const group of groups) for (const [key] of group.values) operationsValue(key, operationsTree);
  const densityForms = (density) => roots.flatMap((root) => [`${root}[data-density="${density}"]`, `${root} [data-density="${density}"]`]);
  // A product's own default (D-11 amended, Δ-106): data-density-default on <html> for the whole
  // app, or on a named dense screen's root. Either yields to any data-density on <html>, which is
  // the person's explicit Appearance choice. Products only, so the documentation root
  // (.design-operations) gets none.
  const productDefaultForms = (density) =>
    roots
      .filter((root) => root.startsWith(':root'))
      .flatMap((root) => [`${root}[data-density-default="${density}"]:not([data-density])`, `${root}:not([data-density]) [data-density-default="${density}"]`]);
  const moved = [...new Set(groups.filter((group) => group.density).flatMap((group) => group.values.map(([key]) => key)))];
  const derived = Object.keys(HOOK_VAR)
    .filter((key) => !moved.includes(key))
    .map((key) => [key, hookValue(operationsTree.hook[key])])
    .filter(([, value]) => moved.some((key) => value.includes(`var(--${key})`)));
  const rule = (selectors, values, indent = '') => [
    `${indent}${selectors.join(', ')} {`,
    ...values.map(([key, value]) => `${indent}  --${key}: ${value};`),
    `${indent}}`,
  ];
  const wrap = (media, lines) => (media ? [`@media ${media} {`, ...lines.map((line) => `  ${line}`), '}'] : lines);
  const L = ['/* Operations conditions (D-69, D-70): tokens/conditions.tokens.json. Presentation reads none. */'];
  // The pointer: on the profile root, where the profile's own values sit.
  for (const group of groups.filter((g) => !g.density)) {
    L.push(...wrap(group.media, rule(roots, group.values)));
  }
  // "default" asks for the profile's own values back, then the pointer's, inside a region that set
  // another density. Products set one density on <html>, so this matters only on documentation surfaces.
  const fine = groups.find((group) => !group.density && group.media);
  L.push(...rule(densityForms('default'), [...moved.map((key) => [key, operationsValue(key, operationsTree)]), ...derived]));
  if (fine) L.push(...wrap(fine.media, rule(densityForms('default'), fine.values)));
  // Each density re-declares the derived hooks once: in its block without a media query when it
  // has one (it applies everywhere, so the media blocks after it resolve there too), else in each.
  const unconditional = new Set(groups.filter((g) => g.density && !g.media).map((g) => g.density));
  for (const group of groups.filter((g) => g.density)) {
    const values = [...group.values, ...(group.media && unconditional.has(group.density) ? [] : derived)];
    const selectors = [...densityForms(group.density), ...(group.productDefault ? productDefaultForms(group.density) : [])];
    L.push(...wrap(group.media, rule(selectors, values)));
  }
  return L.join('\n');
}

function formatReducedMotionBlock(motionSelector, gameSelector) {
  // Two separate rules, not one shared selector list: --moment-intensity-*
  // must stay strictly inside a [data-game="on"] selector even here, or B3's
  // "no unscoped gamification custom property" guarantee has a reduced-motion
  // hole. --motion-duration-* is general-purpose, so it keeps the broad list.
  const L = [];
  L.push('@media (prefers-reduced-motion: reduce) {');
  L.push(`  ${motionSelector} {`);
  L.push('    /* B4: bakes the reduced-motion path into the compiled tokens so any');
  L.push('       consumer - a moment, a loading spinner, anything - gets it for free. */');
  for (const name of Object.values(MOTION_DURATION_VAR)) L.push(`    ${name}: 0ms;`);
  for (const name of Object.values(MOTION_LOOP_VAR)) L.push(`    ${name}: 0ms;`);
  L.push('    /* Press scale collapses; --interactive-pressed does not. A control');
  L.push('       still darkens on press with motion removed. */');
  for (const name of Object.values(MOTION_PRESS_VAR)) L.push(`    ${name}: 1;`);
  L.push('  }');
  L.push(`  ${gameSelector} {`);
  for (const name of Object.values(MOMENT_VAR)) L.push(`    ${name}: 1;`);
  L.push('  }');
  L.push('}');
  return L.join('\n');
}

// The title steps whose helper reads a fluid role (D-46) rather than a literal size, so a
// title follows the screen with no inline style, and a consumer can still set the role.
const FLUID_STEPS = ['display', 'h1'];

function formatTypographyHelpers(t, baseTree, scopes = []) {
  const L = [];
  L.push('/* Typography helpers */');
  const typoSource = t.typography || baseTree.typography;
  for (const [key, token] of Object.entries(typoSource)) {
    if (key.startsWith('$') || !token || !token.$value) continue;
    const v = token.$value;
    const fontVar = key === 'body' ? '--font-body' : key === 'data' ? '--font-data' : '--font-display';
    const weightName = Object.entries(baseTree.font.weight)
      .filter(([k]) => !k.startsWith('$'))
      .find(([, w]) => {
        const wVal = typeof v.fontWeight === 'string' && v.fontWeight.startsWith('{')
          ? getPath(baseTree, v.fontWeight.slice(1, -1)).$value
          : v.fontWeight;
        return w.$value === wVal;
      })?.[0] || 'regular';

    const extra = key === 'label' ? ';color:var(--muted-foreground)' : '';
    const comment = key === 'label' ? ' /* Sentence case, no uppercase or tracking */' : '';
    const selector = scopes.length
      ? scopes.map((scope) => `${scope} .ud-${key}`).join(',')
      : `.ud-${key}`;
    const size = FLUID_STEPS.includes(key) ? `var(--text-${key}-fluid)` : dim(v.fontSize);
    // The display step reads the profile's --tracking-display hook (D-69, W1-27), with the
    // helper's own value as its fallback, so a page on older tokens looks the same.
    const tracking = key === 'display' ? `var(--tracking-display,${dim(v.letterSpacing)})` : dim(v.letterSpacing);
    L.push(
      `${selector}{font-family:var(${fontVar});font-weight:var(--fw-${weightName});font-size:${size};line-height:${v.lineHeight};letter-spacing:${tracking}${extra}}${comment}`
    );
  }
  return L.join('\n');
}

// The static-HTML component layer (plan Phase 3) ships inside the compiled tokens,
// so a page that links them gets the classes. Hand-written: see css/components.css.
const readConditions = () => (fs.existsSync(path.resolve('tokens/conditions.tokens.json'))
  ? JSON.parse(fs.readFileSync(path.resolve('tokens/conditions.tokens.json'), 'utf8'))
  : {});
const componentLayer = () => fs.readFileSync(path.resolve('css/components.css'), 'utf8').replace(/\r\n/g, '\n');
// What the React registry needs from the stylesheet, such as the scroll-lock property
// registration (DESIGN.md "Choosing a select"). Hand-written: see css/registry.css.
const registryLayer = () => fs.readFileSync(path.resolve('css/registry.css'), 'utf8').replace(/\r\n/g, '\n');

StyleDictionary.registerFormat({
  name: 'ud/css-dual',
  format: () => {
    const baseTree = JSON.parse(fs.readFileSync(path.resolve('tokens/udesign.tokens.json'), 'utf8'));
    let functionalTree = {};
    if (fs.existsSync(path.resolve('tokens/functional.tokens.json'))) {
      functionalTree = JSON.parse(fs.readFileSync(path.resolve('tokens/functional.tokens.json'), 'utf8'));
    }
    const conditionsTree = readConditions();
    const brandDarkTree = deepMerge(baseTree, baseTree.dark);
    const functionalBaseTree = deepMerge(baseTree, functionalTree);
    const functionalDarkTree = deepMerge(functionalBaseTree, deepMerge(baseTree.dark, functionalTree.dark));

    const L = [];
    L.push('/*');
    L.push(' * UDesign design tokens (presentation and operations profiles). Compiled from DTCG sources.');
    L.push(' * Do not hand-edit this file: edit the token source, css/components.css or css/registry.css, and run `npm run build`.');
    L.push(' */');
    
    // D-07: presentation and operations. The brand/functional aliases were removed after v2.1.0 (v3).
    L.push(formatVarsBlock(baseTree, baseTree, ':root, :root[data-design="presentation"]', { emitPrimitives: true, emitStructure: true }));
    L.push('');
    L.push(formatVarsBlock(functionalTree, baseTree, ':root[data-design="operations"], .design-operations', { emitStructure: true }));
    L.push('');
    L.push(formatVarsBlock(brandDarkTree, baseTree, ':root[data-theme="dark"], .dark', {}));
    L.push('');
    L.push(formatVarsBlock(
      functionalDarkTree,
      baseTree,
      ':root[data-design="operations"][data-theme="dark"], :root[data-design="operations"].dark, .design-operations[data-theme="dark"], .design-operations.dark, .dark .design-operations',
      { shadows: functionalTree.dark?.shadow, hooks: functionalTree.dark?.hook },
    ));
    L.push('');
    L.push(formatConditionBlocks(conditionsTree, functionalBaseTree, [':root[data-design="operations"]', '.design-operations']));
    L.push('');
    L.push(formatMomentBlock(baseTree, ':root[data-game="on"]'));
    L.push('');
    L.push(formatReducedMotionBlock(
      ':root, :root[data-design="presentation"], :root[data-design="operations"], .design-operations',
      ':root[data-game="on"]',
    ));
    L.push('');
    L.push(formatScenarioBlocks(baseTree));
    L.push('');
    L.push(formatTypographyHelpers(baseTree, baseTree));
    L.push('');
    L.push(formatTypographyHelpers(functionalBaseTree, baseTree, [':root[data-design="operations"]', '.design-operations']));
    L.push('');
    L.push(componentLayer());
    L.push('');
    L.push(registryLayer());

    return L.join('\n');
  },
});

StyleDictionary.registerFormat({
  name: 'ud/css-functional-only',
  format: () => {
    const baseTree = JSON.parse(fs.readFileSync(path.resolve('tokens/udesign.tokens.json'), 'utf8'));
    const functionalTree = JSON.parse(fs.readFileSync(path.resolve('tokens/functional.tokens.json'), 'utf8'));
    
    const mergedTree = deepMerge(baseTree, functionalTree);
    const darkTree = deepMerge(mergedTree, deepMerge(baseTree.dark, functionalTree.dark));

    const L = [];
    L.push('/* Standalone UDesign operations tokens: the operations profile at :root. */');
    L.push(formatVarsBlock(mergedTree, baseTree, ':root', { emitPrimitives: true, emitStructure: true }));
    L.push('');
    L.push(formatVarsBlock(darkTree, baseTree, ':root[data-theme="dark"], .dark', { shadows: functionalTree.dark?.shadow, hooks: functionalTree.dark?.hook }));
    L.push('');
    L.push(formatConditionBlocks(readConditions(), mergedTree, [':root']));
    L.push('');
    L.push(formatMomentBlock(baseTree, ':root[data-game="on"]'));
    L.push('');
    L.push(formatReducedMotionBlock(':root', ':root[data-game="on"]'));
    L.push('');
    L.push(formatScenarioBlocks(baseTree));
    L.push('');
    L.push(formatTypographyHelpers(mergedTree, baseTree));
    L.push('');
    L.push(componentLayer());
    L.push('');
    L.push(registryLayer());
    return L.join('\n');
  },
});

const sd = new StyleDictionary({
  source: ['tokens/**/*.json'],
  usesDtcg: true,
  log: { verbosity: 'silent' },
  platforms: {
    css: {
      files: [
        { destination: 'dist/tokens.css', format: 'ud/css-dual' },
        { destination: 'dist/tokens-functional.css', format: 'ud/css-functional-only' }
      ],
    },
  },
});

await sd.hasInitialized;
await sd.buildAllPlatforms();

// Print scenario (D-66): the Python kit with both token files, so a skill vendoring dist/print/udprint at a
// release tag reads its own copies and never reaches outside its folder.
const printOut = path.resolve('dist/print/udprint');
fs.rmSync(path.resolve('dist/print'), { recursive: true, force: true });
fs.cpSync(path.resolve('print/udprint'), printOut, {
  recursive: true,
  filter: (src) => !src.includes('__pycache__') && !src.endsWith('.pyc'),
});
fs.copyFileSync(path.resolve('print/print.tokens.json'), path.join(printOut, 'print.tokens.json'));
fs.copyFileSync(path.resolve('tokens/udesign.tokens.json'), path.join(printOut, 'udesign.tokens.json'));

// Static batch 2 (wave 2, W2-31, D-83): the generators' Python helpers, which write the markup of
// dist/ud-static.js's parts. A generator copies dist/py/udstatic whole, beside its copies of
// dist/tokens.css and dist/ud-static.js, at the same release tag.
const pyOut = path.resolve('dist/py/udstatic');
fs.rmSync(path.resolve('dist/py'), { recursive: true, force: true });
fs.cpSync(path.resolve('py/udstatic'), pyOut, {
  recursive: true,
  filter: (src) => !src.includes('__pycache__') && !src.endsWith('.pyc'),
});
