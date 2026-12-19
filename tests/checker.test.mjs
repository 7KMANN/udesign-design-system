import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { PRESSED_BUTTON_HOLDERS, PRESSED_CLASSES, check } from '../bin/rules.mjs';

// Each rule has a snippet that must be flagged and one that must pass (docs/checker-rules.md).
const hits = (file, text) => check([{ file, text }]).map((f) => `${f.rule}:${f.line}`);
const divergent = fs.readFileSync(new URL('./fixtures/catalog-divergent.html', import.meta.url), 'utf8');

test('accent-repeated flags the divergent catalog once, citing ban 26', () => {
  const found = check([{ file: 'catalog-divergent.html', text: divergent }]).filter((f) => f.rule === 'accent-repeated');
  assert.equal(found.length, 1);
  assert.match(found[0].cite, /ban 26/);
  assert.equal(found[0].line, divergent.split('\n').findIndex((l) => l.includes('ud-btn ud-btn-primary')) + 1);
});

test('accent-repeated passes the same catalog with its real secondary CTAs', () => {
  const real = divergent.replaceAll('class="ud-btn ud-btn-primary"', 'class="ud-btn ud-btn-secondary"');
  assert.deepEqual(hits('index.html', real).filter((h) => h.startsWith('accent-repeated')), []);
});

// S2's acceptance test (plan Phase 3): pages built only from the shipped component classes,
// one per profile, report nothing. The catalog is the same page the real ones fail on ban 19.
test('pages built from the shipped component classes report zero findings', () => {
  for (const name of ['catalog-components.html', 'app-shell-components.html']) {
    const text = fs.readFileSync(new URL(`./fixtures/${name}`, import.meta.url), 'utf8');
    assert.deepEqual(check([{ file: name, text }]), [], name);
  }
});

// Plan Phase 5: the reference screens an agent copies. Zero findings, and each spends exactly
// one accent-filled control: a Button with no variant or variant="default", or ud-btn-primary.
test('each reference screen in examples/ reports zero findings and spends one accent', () => {
  const dir = new URL('../examples/', import.meta.url);
  const names = fs.readdirSync(dir).filter((n) => /\.(tsx|html)$/.test(n));
  assert.deepEqual(names.sort(), ['appearance-settings.tsx', 'operations-queue.tsx', 'presentation-order.tsx', 'static-catalog.html', 'task-tool-today.tsx']);
  // A ratified scenario sets its own emphasis budget (DESIGN.md "Scenarios"). The task tool
  // (D-65) adds no accent-filled control: its screen spends none.
  // The Appearance section (D-70, W1-14) applies each choice at once: no commit, no accent.
  const budget = { 'task-tool-today.tsx': 0, 'appearance-settings.tsx': 0 };
  for (const name of names) {
    const text = fs.readFileSync(new URL(name, dir), 'utf8');
    assert.deepEqual(check([{ file: name, text }]), [], name);
    const accents = name.endsWith('.html')
      ? text.match(/class="[^"]*\bud-btn-primary\b/g) ?? []
      : (text.match(/<Button\b(?:=>|[^>])*>/g) ?? []).filter((tag) => !/variant="(?!default")/.test(tag));
    assert.equal(accents.length, budget[name] ?? 1, `${name}: ${accents.join(' | ')}`);
  }
});

test('accent-repeated passes one accent in the hero and one in the footer', () => {
  const html = '<main><section class="hero"><a class="ud-btn ud-btn-primary">Go</a></section></main>\n<footer><a class="ud-btn ud-btn-primary">Go</a></footer>';
  assert.deepEqual(hits('a.html', html), []);
});

test('accent-repeated flags an accent Button inside a .map, and passes secondary or unmapped ones', () => {
  const tsx = [
    '<Button>Save</Button>',
    '{rows.map((r) => (',
    '  <Card key={r.id}>',
    '    <Button onClick={() => open(r)}>Open</Button>',
    '    <Button variant="secondary">Edit</Button>',
    '  </Card>',
    '))}',
  ].join('\n');
  assert.deepEqual(hits('a.tsx', tsx), ['accent-repeated:4']);
});

test('div-onclick flags a clickable div, not a stopPropagation wrapper or a button', () => {
  const tsx = [
    '<div',
    '  className="card"',
    '  onClick={() => onRowClick(row)}',
    '>',
    '<div onClick={(e) => e.stopPropagation()}>',
    '<button onClick={save}>Save</button>',
    '<motion.div onClick={open} />',
  ].join('\n');
  assert.deepEqual(hits('a.tsx', tsx), ['div-onclick:1', 'div-onclick:7']);
});

test('raw-motion flags literal durations and easings in CSS', () => {
  const css = [
    '.a { transition: color 100ms ease; }',
    '.b { transition: color var(--motion-duration-fast) var(--motion-easing-standard); }',
    '.c { animation: spin 1s linear infinite; }',
    '.d { transition-timing-function: cubic-bezier(0.2, 0, 0, 1); }',
    '.e { transition-duration: 0ms; transition: opacity var(--motion-ease-out); }',
    '@theme { --animate-pop: pop 300ms ease-out; }',
    '@theme { --animate-spin: spin var(--motion-loop-spin) linear infinite; }',
  ].join('\n');
  assert.deepEqual(hits('a.css', css), ['raw-motion:6', 'raw-motion:1', 'raw-motion:3', 'raw-motion:4']);
});

// D-65: the task tool's undo window is a hold, drawn as a draining bar. A countdown runs linear;
// nothing else gets that pass, and the window's own token cannot carry a literal duration.
test('raw-motion passes a linear countdown over the task undo window, and only that', () => {
  const css = [
    '.timer { animation: drain var(--task-undo-window) linear forwards; }',
    '.fade { transition: opacity var(--task-leave) linear; }',
    '.late { animation: drain var(--task-undo-window) 3s linear forwards; }',
  ].join('\n');
  assert.deepEqual(hits('a.css', css), ['raw-motion:2', 'raw-motion:3']);
});

test('raw-motion flags Tailwind duration and easing utilities, not the token forms', () => {
  const tsx = [
    '<div className="transition-colors duration-200 ease-out" />',
    '<div className="duration-[var(--motion-duration-fast)] ease-[var(--motion-easing-standard)]" />',
    '<div style={{ transitionDuration: "150ms" }} />',
    '<div className="delay-150" />',
    '<div className="duration-[250ms]" />',
    '<div className="delay-[var(--motion-delay-indicator)]" />',
  ].join('\n');
  assert.deepEqual(hits('a.tsx', tsx), ['raw-motion:1', 'raw-motion:4', 'raw-motion:5', 'raw-motion:3']);
});

test('raw-motion flags framer-motion literals, not a zero or a token read', () => {
  const tsx = [
    '<motion.div transition={{ duration: 0.3 }} />',
    '<motion.div transition={{ duration: 0 }} />',
    'const t = { transition: { ease: "easeOut" } }',
    '<motion.div transition={{ duration: seconds("--motion-duration-fast") }} />',
  ].join('\n');
  assert.deepEqual(hits('a.tsx', tsx), ['raw-motion:1', 'raw-motion:3']);
});

test('fill-as-text flags a fill role used as text, not its foreground pair or a fill', () => {
  const tsx = [
    '<p className="text-destructive">Échec</p>',
    '<p className="text-destructive-foreground bg-[var(--destructive)]">OK</p>',
    '<a className="text-[var(--primary)]">Lien</a>',
    '<p className="text-[var(--tone-danger-foreground)]">OK</p>',
    '<p style={{ color: "var(--muted)" }}>Note</p>',
  ].join('\n');
  assert.deepEqual(hits('a.tsx', tsx), ['fill-as-text:1', 'fill-as-text:3', 'fill-as-text:5']);
  const css = '.a { color: var(--muted); }\n.b { background-color: var(--muted); color: var(--muted-foreground); }';
  assert.deepEqual(hits('a.css', css), ['fill-as-text:1']);
});

test('toolbar-wrap flags a toolbar that wraps from md up, not one that wraps on phones', () => {
  const tsx = '<AppShellToolbar className="flex-wrap" />\n<AppShellToolbar className="max-md:flex-wrap" />\n<AppShellToolbar className="md:flex-wrap" />';
  assert.deepEqual(hits('a.tsx', tsx), ['toolbar-wrap:1', 'toolbar-wrap:3']);
});

test('press-missing flags a primitive with no active: treatment, only in a primitive folder', () => {
  const bare = 'export const X = () => <button className="px-2" />';
  assert.deepEqual(hits('components/ui/x.tsx', bare), ['press-missing:1']);
  assert.deepEqual(hits('app/page.tsx', bare), []);
  assert.deepEqual(hits('components/ui/y.tsx', '<button className="active:bg-[var(--interactive-pressed)]" />'), []);
  assert.deepEqual(hits('components/ui/z.tsx', '<span className="group-active:scale-95" /><SliderPrimitive.Thumb />'), []);
  assert.deepEqual(hits('components/ui/tooltip.tsx', '<TooltipPrimitive.Trigger {...props} />'), []);
  const borrowed = 'import { toggleVariants } from "@/components/ui/toggle"\n<ToggleGroupPrimitive.Item className={toggleVariants()} />';
  assert.deepEqual(hits('components/ui/toggle-group.tsx', borrowed), []);
  // The gallery's buttons wear the static skin, whose press dist/tokens.css carries.
  const skinned = '<div className={cn("ud-gallery", className)}>\n<button type="button" className="ud-gallery-thumb" />';
  assert.deepEqual(hits('components/ui/gallery.tsx', skinned), []);
  // W3-05: a list row's title and a group's fold button wear ud-list-row's skin, whose press it carries.
  assert.deepEqual(hits('components/ui/list-row.tsx', '<button type="button" className="ud-list-row-title" />\n<button className="ud-list-group-toggle" />'), []);
  // W3-08: the div-onclick message names the ListRow for a row that holds controls (D-86).
  assert.match(check([{ file: 'a.tsx', text: '<div onClick={open}>Row</div>' }])[0].message, /ListRow: its title is the one press, stretched over the row; its controls sit on top and work in place/);
  // Review M3: a static class with no press of its own lends none.
  assert.deepEqual(hits('components/ui/x.tsx', '<p className="ud-label">Taille</p>\n<button className="px-2" />'), ['press-missing:2']);
  assert.deepEqual(hits('components/ui/x.tsx', '<a className="ud-btn ud-btn-ghost" />\n<button className="px-2" />'), []);
});

// W2-07: Base UI's parts count as Radix's, and a part that renders a component takes its press.
test('press-missing reads Base UI parts and the render prop', () => {
  for (const part of ['MenuPrimitive.Item', 'MenuPrimitive.CheckboxItem', 'MenuPrimitive.RadioItem', 'MenuPrimitive.SubmenuTrigger', 'ComboboxPrimitive.Item', 'ListPrimitive.Option', 'PopoverPrimitive.Close', 'ComboboxPrimitive.Trigger']) {
    assert.deepEqual(hits('components/ui/x.tsx', `<${part} className="px-2" {...props} />`), ['press-missing:1'], part);
  }
  // An overlay's own Trigger wraps a Button, in Base UI as in Radix.
  for (const part of ['MenuPrimitive.Trigger', 'PopoverPrimitive.Trigger', 'PreviewCardPrimitive.Trigger', 'ContextMenuPrimitive.Trigger']) {
    assert.deepEqual(hits('components/ui/x.tsx', `<${part} data-slot="x" {...props} />`), [], part);
  }
  // A part rendering a component takes that component's press; one rendering a bare element does not.
  assert.deepEqual(hits('components/ui/x.tsx', '<MenuPrimitive.Item render={<Button variant="ghost" />} />'), []);
  assert.deepEqual(hits('components/ui/x.tsx', '<MenuPrimitive.Close render={(props) => <IconButton {...props} label="Fermer" />} />'), []);
  assert.deepEqual(hits('components/ui/x.tsx', '<MenuPrimitive.Item render={<div />} />'), ['press-missing:1']);
  // The first part without one is reported, past a part that has one.
  assert.deepEqual(hits('components/ui/x.tsx', '<MenuPrimitive.Close render={<Button />} />\n<MenuPrimitive.Item />'), ['press-missing:2']);
  assert.deepEqual(hits('components/ui/x.tsx', '<MenuPrimitive.Item className="active:bg-[var(--interactive-pressed)]" />'), []);
});

// The classes that lend a press are the ones css/components.css gives an :active rule of their own
// (a variant such as ud-btn-primary rides on ud-btn): no more, no fewer.
test('press-missing lends a press only through the classes the stylesheet presses', () => {
  const css = fs.readFileSync(new URL('../css/components.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const pressed = new Set();
  for (const [, selectors] of css.matchAll(/([^{}]+)\{[^}]*\}/g)) {
    for (const selector of selectors.split(',')) {
      const subject = selector.trim().split(/\s+|>|\+|~/).filter(Boolean).at(-1) ?? '';
      if (!subject.includes(':active')) continue;
      const own = /^\.(ud-[\w-]+)/.exec(subject)?.[1];
      if (own) pressed.add(own);
    }
  }
  const covered = (cls) => PRESSED_CLASSES.some((listed) => cls === listed || cls.startsWith(`${listed}-`));
  assert.deepEqual([...pressed].filter((cls) => !covered(cls)), [], 'a class the stylesheet presses is missing from PRESSED_CLASSES');
  assert.deepEqual(PRESSED_CLASSES.filter((cls) => !pressed.has(cls)), [], 'PRESSED_CLASSES names a class the stylesheet does not press');
});

// Δ-246: a class whose stylesheet presses the buttons it holds (`.ud-pagination > button:active`)
// lends that press to a plain <button> in a file that wears it, and to nothing else. The registry's
// Pagination, in a consumer's components/ui, failed ban 16 at its page-number button before this.
test('press-missing lends ud-pagination\'s press to the buttons it holds, and only to them', () => {
  const pager = 'return (\n<nav className={cn("ud-pagination", className)}>\n<button type="button" />';
  assert.deepEqual(hits('components/ui/pagination.tsx', pager), []);
  // A part or a role="button" is no plain button: it still needs a press of its own.
  assert.deepEqual(hits('components/ui/x.tsx', '<nav className="ud-pagination">\n<MenuPrimitive.Item />'), ['press-missing:2']);
  assert.deepEqual(hits('components/ui/x.tsx', '<nav className="ud-pagination">\n<div role="button" />'), ['press-missing:2']);
  // The stylesheet presses a button inside ud-pagination: a part's class alone, or a lookalike, lends none.
  assert.deepEqual(hits('components/ui/x.tsx', '<button className="ud-pagination-prev" />'), ['press-missing:1']);
  assert.deepEqual(hits('components/ui/x.tsx', '<nav className="ud-pager">\n<button />'), ['press-missing:2']);
  // Application code is untouched: press-missing reads the primitive folders only, as before.
  assert.deepEqual(hits('app/page.tsx', '<nav className="ud-pagination">\n<MenuPrimitive.Item />'), []);
});

// The holders are the classes css/components.css presses a held <button> by: no more, no fewer.
test('press-missing lends a held button its press only through the classes the stylesheet presses it by', () => {
  const css = fs.readFileSync(new URL('../css/components.css', import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  const holders = new Set();
  for (const [, selectors] of css.matchAll(/([^{}]+)\{[^}]*\}/g)) {
    for (const selector of selectors.split(',')) {
      const compounds = selector.trim().split(/\s*[>+~]\s*|\s+/).filter(Boolean);
      const subject = compounds.at(-1) ?? '';
      if (!/^button(?![\w-])/.test(subject) || !subject.includes(':active')) continue;
      const holder = compounds.slice(0, -1).reverse().map((compound) => /\.(ud-[\w-]+)/.exec(compound)?.[1]).find(Boolean);
      if (holder) holders.add(holder);
    }
  }
  assert.deepEqual([...holders].sort(), [...PRESSED_BUTTON_HOLDERS].sort());
});

// Δ-246: the registry's own parts, installed as a consumer installs them (components/ui), pass the
// checker that consumer runs. Pagination's page-number <button> was a ban 16 finding here.
test('every registry part, laid out in a consumer\'s components/ui, reports zero findings', () => {
  const dir = new URL('../registry/new-york/ui/', import.meta.url);
  const files = fs
    .readdirSync(dir)
    .filter((name) => /\.(tsx?|css)$/.test(name))
    .map((name) => ({ file: `components/ui/${name}`, text: fs.readFileSync(new URL(name, dir), 'utf8') }));
  assert.ok(files.some((f) => f.file === 'components/ui/pagination.tsx'), 'the registry ships pagination.tsx');
  assert.deepEqual(check(files).map((f) => `${f.file}:${f.line} ${f.rule}`), []);
});

// Ban 33 (D-50): spacing off the roles, read in class strings. Calibrated on Boutique and
// GlobalVision (docs/checker-rules.md). Kaleb, 2026-10-26: from 8px up, so a stack under 8px
// (2 or 6px) passes, as a row's half step and an icon's nudge did.
test('spacing-role flags a gap, a stack or a margin off the spacing roles, from 8px up', () => {
  const tsx = [
    '<p className="mt-5 max-w-[52ch]">Texte</p>',
    '<div className="grid gap-8 md:grid-cols-[1fr_2fr] md:gap-12">',
    '<ol className="grid gap-5">',
    '<div className="space-y-2.5">',
    '<div className="grid gap-2.5"><label /><input /></div>',
    '<div className="flex flex-col gap-5">',
    '<div className="gap-[18px] grid">',
    '<p className="text-xs text-muted-foreground mt-2.5">Meta</p>',
    '<section className="mb-10">',
    '<span className="m-2.5">x</span>',
  ].join('\n');
  assert.deepEqual(hits('app/page.tsx', tsx), ['spacing-role:1', 'spacing-role:2', 'spacing-role:3', 'spacing-role:4', 'spacing-role:5', 'spacing-role:6', 'spacing-role:7', 'spacing-role:8', 'spacing-role:9', 'spacing-role:10']);
  // A class string chosen inside a template's interpolation is read too.
  assert.deepEqual(hits('app/page.tsx', 'const c = `grid ${open ? "gap-5" : "gap-2"}`'), ['spacing-role:1']);
  const [finding] = check([{ file: 'app/page.tsx', text: '<div className="grid gap-8 md:gap-12" />' }]);
  assert.equal(finding.cite, 'ban 33');
  assert.match(finding.message, /`md:gap-12` is 48px/);
  const html = ['<div class="grid gap-5">', '<p>gap-5 in copy is not a class</p>', '</div>'].join('\n');
  assert.deepEqual(hits('a.html', html), ['spacing-role:1']);
});

test('spacing-role leaves the roles, alignment, geometry and the primitive folders alone', () => {
  const tsx = [
    '<div className="grid gap-1 gap-2 gap-3 gap-4 gap-6 gap-8 gap-0 space-y-4 mt-6 mb-8 m-0 mx-auto mt-auto gap-px">',
    '<span className="flex items-center gap-1.5"><Icon /> Label</span>',
    '<Info className="mt-0.5 size-4 shrink-0" />',
    '<Button className="-ml-2 -mt-2.5 gap-1.5">',
    '<Input className="pl-9 pr-14 py-2.5" />',
    '<ul className="list-disc pl-5">',
    '<div className="grid gap-[var(--space-4)] mt-[var(--surface-padding)] gap-x-1.5">',
    '<div className="flex flex-wrap gap-1.5">',
    '// mt-5 in a comment',
  ].join('\n');
  assert.deepEqual(hits('app/page.tsx', tsx), []);
  // Stacks under 8px: 2px and 6px, in a grid, a column, space-y and on text (Kaleb, 2026-10-26).
  const stacks = [
    '<div className="space-y-1.5">',
    '<div className="grid gap-1.5"><label /><input /></div>',
    '<div className="flex flex-col gap-0.5">',
    '<div className="space-y-0.5 gap-y-0.5">',
    '<p className="text-xs text-muted-foreground mt-0.5 mb-1.5">Meta</p>',
    '<div className="rounded-lg bg-[var(--muted)] p-2 mt-0.5"><Icon /></div>',
    // Nothing under 8px is a finding, whatever the utility (re-review N2): a margin on every side too.
    '<span className="m-1.5">x</span>',
    '<span className="m-0.5 rounded-full">x</span>',
  ].join('\n');
  assert.deepEqual(hits('app/page.tsx', stacks), []);
  // Review M4: copy, a URL and an arbitrary value are not class strings, whatever they hold.
  const copy = [
    'const msg = "Commande m-5 prête"',
    'const src = "https://cdn.example.com/m-5/a.png"',
    '<div className="bg-[url(/img/m-5/a.png)] grid" />',
    "const label = 'Step mt-5 of 6'",
  ].join('\n');
  assert.deepEqual(hits('app/page.tsx', copy), []);
  assert.deepEqual(hits('components/ui/dialog.tsx', '<div className="grid gap-5 mt-12" />'), []);
  assert.deepEqual(hits('registry/new-york/ui/x.tsx', '<div className="grid gap-5" />'), []);
  assert.deepEqual(hits('app/page.tsx', '<div className="grid gap-5" /> {/* design-ok: matches the print sheet */}'), []);
});

test('ud-primitive flags var(--ud-*) in consumer source but not in a synced copy of the tokens', () => {
  assert.deepEqual(hits('a.css', '.a { color: var(--ud-stone-9); }'), ['ud-primitive:1']);
  const tokens = '/*\n * UDesign design tokens (Dual Style: Brand & Functional). Compiled from DTCG sources.\n */\n:root { --card: var(--ud-cream); }';
  assert.deepEqual(hits('udesign-tokens.css', tokens), []);
});

test('em-dash flags interface copy, not comments', () => {
  const html = '<!-- a — b -->\n<style>/* a — b */</style>\n<p>Polos — T-Shirts</p>\n<p>Polos &mdash; T-Shirts</p>';
  assert.deepEqual(hits('a.html', html), ['em-dash:3', 'em-dash:4']);
  const tsx = '// fetches — no polling\n/* also — fine */\nconst msg = "Échec — réessayez";\n<p>A — B</p>';
  assert.deepEqual(hits('a.tsx', tsx), ['em-dash:3', 'em-dash:4']);
  assert.deepEqual(hits('b.ts', 'const a = "x \\u2014 y";\nconst b = `x \\u{2014} y`;'), ['em-dash:1', 'em-dash:2']);
});

test('accent-colour-name flags an identifier or custom property named gold, not a product colour', () => {
  const tsx = 'const GOLD = "var(--primary)"\nconst colours = ["Athletic Gold"]\n// the gold ring marks wins';
  assert.deepEqual(hits('a.tsx', tsx), ['accent-colour-name:1']);
  assert.deepEqual(hits('a.css', ':root { --gold-deep: #000; }'), ['accent-colour-name:1']);
  assert.deepEqual(hits('a.html', '<p>Couleur : Gold</p>'), []);
});

test('profile-pin flags data-design off the root and runtime switching', () => {
  assert.deepEqual(hits('a.html', '<html data-design="presentation">\n<div data-design="operations"></div>'), ['profile-pin:2']);
  const tsx = [
    '<html lang="fr" data-design="operations">',
    '<section data-design="presentation">',
    'document.documentElement.dataset.design = next',
    'root.setAttribute("data-design", next)',
  ].join('\n');
  assert.deepEqual(hits('a.tsx', tsx).filter((h) => h.startsWith('profile-pin')), ['profile-pin:2', 'profile-pin:3', 'profile-pin:4']);
});

test('shell flags an operations document outside ud-app-shell and a presentation one inside it', () => {
  assert.deepEqual(hits('a.html', '<html data-design="operations">\n<body><div class="ud-app-shell"></div>'), []);
  assert.deepEqual(hits('a.html', '<html data-design="operations">\n<body><div class="x"></div>'), ['shell:1']);
  assert.deepEqual(hits('a.html', '<html data-design="presentation">\n<body><div class="ud-app-shell"></div>'), ['shell:2']);
  assert.deepEqual(hits('a.html', '<html data-design="presentation">\n<body><div class="ud-page-canvas"></div>'), []);
});

test('profile-pin flags the profile names removed in v3, which now match nothing', () => {
  assert.deepEqual(hits('a.html', '<html data-design="functional">\n<body><div class="ud-app-shell"></div>'), ['profile-pin:1']);
  assert.deepEqual(hits('a.html', '<html data-design="brand">\n<body><div class="ud-page-canvas"></div>'), ['profile-pin:1']);
  assert.deepEqual(hits('app/layout.tsx', '<html lang="fr" data-design="functional">\n<AppShell />'), ['profile-pin:1']);
});

test('shell looks across the whole React tree for AppShell', () => {
  const layout = { file: 'app/layout.tsx', text: '<html data-design="operations">' };
  const page = { file: 'app/page.tsx', text: 'return <AppShell>{children}</AppShell>' };
  assert.deepEqual(check([layout]).map((f) => `${f.rule}:${f.file}:${f.line}`), ['shell:app/layout.tsx:1']);
  assert.deepEqual(check([layout, page]), []);
  const brand = { file: 'app/layout.tsx', text: '<html data-design="presentation">' };
  assert.deepEqual(check([brand, page]).map((f) => `${f.rule}:${f.file}:${f.line}`), ['shell:app/page.tsx:1']);
});

test('shell leaves a page that only mounts a script to the React tree (Δ-259)', () => {
  const admin = { file: 'admin.html', text: '<html data-design="operations">\n<body><div id="root"></div>\n<script type="module" src="/src/admin.tsx"></script></body></html>' };
  const app = { file: 'src/admin.tsx', text: 'return <AppShell>{children}</AppShell>' };
  assert.deepEqual(check([admin, app]), []);
  assert.deepEqual(check([admin]).map((f) => `${f.rule}:${f.file}:${f.line}`), ['shell:admin.html:1']);
});

// The status page's shape: a presentation mount page beside the operations admin. The tree cannot
// tell which page an <AppShell> belongs to, so a presentation mount page stays out of it.
test('shell leaves a presentation mount page beside an operations one alone (Δ-259)', () => {
  const site = { file: 'index.html', text: '<html data-design="presentation">\n<body><div id="root"></div>\n<script type="module" src="/src/main.tsx"></script></body></html>' };
  const admin = { file: 'admin.html', text: '<html data-design="operations">\n<body><div id="root"></div>\n<script type="module" src="/src/admin.tsx"></script></body></html>' };
  const app = { file: 'src/admin.tsx', text: 'return <AppShell>{children}</AppShell>' };
  assert.deepEqual(check([site, admin, app]), []);
});

test('shell still reads a page with ud- markup and a script by its markup (Δ-259)', () => {
  assert.deepEqual(hits('a.html', '<html data-design="operations">\n<body><div class="ud-card"></div><script type="module" src="/a.js"></script>'), ['shell:1']);
});

// v5.2.0 (Q-03): a TabsList drawn as a choice of views (equal columns, or a fill of its own) is a
// segmented ChoiceGroup in disguise (D-92). A warning: it prints and leaves the exit code alone.
test('tabs-as-choice warns on a TabsList with grid-cols-* or a background, citing D-92', () => {
  const found = check([{ file: 'a.tsx', text: 'const a = 1\n<TabsList className="bg-muted/50 border w-full grid grid-cols-2">\n<TabsList className={cn("md:grid-cols-3", x)}>\n' }]);
  assert.deepEqual(found.map((f) => `${f.rule}:${f.line}:${f.level}`), ['tabs-as-choice:2:warning', 'tabs-as-choice:3:warning']);
  assert.equal(found[0].cite, 'D-92');
  assert.match(found[0].message, /ChoiceGroup variant="segmented"/);
  assert.deepEqual(hits('a.tsx', '<TabsList variant="underline" aria-label="Sections">\n<TabsList className="w-full bg-transparent">\n<TabsList className="max-w-full">'), []);
  assert.deepEqual(hits('a.tsx', '<TabsList className="grid grid-cols-2"> {/* design-ok: a wizard\'s steps */}'), []);
});

test('the bin prints a warning and exits 0 when it finds only warnings', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'udesign-check-'));
  fs.writeFileSync(path.join(dir, 'tabs.tsx'), '<TabsList className="grid grid-cols-2">\n');
  const bin = new URL('../bin/udesign-check.mjs', import.meta.url);
  const out = execFileSync(process.execPath, [fileURLToPath(bin), dir], { encoding: 'utf8' });
  assert.match(out, /tabs\.tsx:1 {2}D-92 {2}tabs-as-choice {2}warning: /);
  assert.match(out, /udesign-check: 0 finding\(s\) and 1 warning\(s\) in 1 file\(s\)/);
});

test('design-ok: <reason> on the line or the line above suppresses a finding', () => {
  const css = '/* design-ok: third-party widget timing */\n.a { transition: color 100ms ease; }\n.b { transition: color 90ms ease; } /* design-ok: same */';
  assert.deepEqual(hits('a.css', css), []);
});

test('the bin prints file:line, the cite and the rule, and exits 1 on findings', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'udesign-check-'));
  fs.writeFileSync(path.join(dir, 'a.css'), '.a { transition: color 100ms ease; }\n');
  fs.mkdirSync(path.join(dir, 'node_modules'));
  fs.writeFileSync(path.join(dir, 'node_modules', 'b.css'), '.b { color: var(--ud-x); }\n');
  // Test data is not interface copy.
  fs.writeFileSync(path.join(dir, 'c.test.ts'), 'expect(label("Café — été")).toBe(0)\n');
  const bin = new URL('../bin/udesign-check.mjs', import.meta.url);
  const run = (target) => {
    try {
      return { code: 0, out: execFileSync(process.execPath, [fileURLToPath(bin), target], { encoding: 'utf8' }) };
    } catch (error) {
      return { code: error.status, out: error.stdout };
    }
  };
  const dirty = run(dir);
  assert.equal(dirty.code, 1);
  assert.match(dirty.out, /a\.css:1 {2}ban 19 {2}raw-motion {2}/);
  assert.doesNotMatch(dirty.out, /node_modules|c\.test\.ts/);
  fs.writeFileSync(path.join(dir, 'a.css'), '.a { transition: color var(--motion-duration-fast); }\n');
  assert.equal(run(dir).code, 0);
});
