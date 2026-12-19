// The portable checker's rules (docs/checker-rules.md). Every rule is a cheap lexical
// check with no judgement: a rule that cries wolf gets switched off (plan 8, risk 3).
// ponytail: regexes and a tag scanner, not a parser. They miss exotic source (a `//`
// inside a regex literal hides the rest of that line) but never invent a finding.

// Every finding names its rule (AGENTS.md "Auditing").
const CITE = {
  'accent-repeated': 'ban 26',
  'div-onclick': 'AGENTS.md rule 2',
  'raw-motion': 'ban 19',
  'ud-primitive': 'ban 1',
  'em-dash': 'ban 14',
  'accent-colour-name': 'AGENTS.md rule 5',
  'profile-pin': 'AGENTS.md rule 6',
  shell: 'ban 27',
  'fill-as-text': 'ban 28',
  'toolbar-wrap': 'ban 30',
  'press-missing': 'ban 16',
  'spacing-role': 'ban 33',
  'tabs-as-choice': 'D-92',
};
// Rules that warn: a sign worth a look that the exit code leaves alone (v5.2.0). The bin prints them
// after the rule as "warning:"; a finding of any other rule fails the run.
const WARNINGS = new Set(['tabs-as-choice']);
// D-92 (v5.2.0, Q-03): a TabsList given equal columns or a fill of its own is a choice of a few views,
// which is ChoiceGroup variant="segmented"; the sections of a page are TabsList variant="underline".
// A class token, any variants before it: grid-cols-*, or bg-* other than transparent or none.
const TABS_AS_CHOICE = /(?<![\w-])(?:[\w-]+:)*!?(?:grid-cols-[^\s"'`]+|bg-(?!(?:transparent|none)(?![\w-]))[^\s"'`]+)/;

// Fill roles (DESIGN.md "Core roles"): each pairs with its own -foreground, never used as text.
const FILL = 'primary|secondary|muted|destructive|accent';
const FILL_CSS = new RegExp(`(?<![\\w-])color\\s*:\\s*["'\`]?var\\(--(${FILL})\\)`, 'g');
const FILL_TW = new RegExp(`(?<![\\w-])text-(?:\\[(?:color:)?var\\(--(${FILL})\\)\\]|(${FILL}))(?![\\w-])`, 'g');
// What each fill becomes as text (D-37): the accent's readable shade, the danger tone, the quiet ink.
const FILL_TEXT = { primary: '--primary-text', destructive: '--tone-danger-foreground', muted: '--muted-foreground', secondary: '--secondary-foreground', accent: '--accent-foreground' };
const fillMessage = (m) => `\`${m[0].replace(/["'`]/g, '').trim()}\` uses a fill role as text; write \`var(${FILL_TEXT[m[1] ?? m[2]]})\``;
// A shared primitive folder (seed spec R7): application code gets press feedback by using these.
const PRIMITIVES = /(?:^|[\\/])(?:components[\\/]ui|registry[\\/][\w-]+[\\/]ui)[\\/]/;
// The static classes of dist/tokens.css that carry their own :active rule. Only these lend a
// primitive its press, not any ud- class (tests/checker.test.mjs keeps the list in step with
// css/components.css).
export const PRESSED_CLASSES = [
  'ud-btn', 'ud-pressable', 'ud-nav-item', 'ud-table-sort', 'ud-native-select', 'ud-gallery-thumb', 'ud-gallery-whole', 'ud-gallery-view-close', 'ud-dialog-close', 'ud-choice', 'ud-checkbox', 'ud-alert-dismiss',
  // Wave 3.
  'ud-list-row-title', 'ud-list-group-toggle', 'ud-search-clear', 'ud-filter-chip-op', 'ud-filter-chip-value', 'ud-filter-chip-remove', 'ud-link-tabs-item', 'ud-toggle',
  // Wave 4, one line a slice so the slices that run at once never edit the same line. Slice 1 adds
  // none: ud-btn-wrap sits on ud-btn.
  // Wave 4 slice 2 (W4-09 to W4-16): its pressed classes here.
  // Wave 4 slice 3 (W4-17 to W4-21): its pressed classes here.
  'ud-breadcrumbs-menu',
  // Wave 4 slice 4 (W4-26): the timeline's hidden-events button.
  'ud-timeline-toggle',
  // Wave 4 slice 5 (W4-28 to W4-33): its pressed classes here.
  // Wave 5 slice 3 (W5-17): the board card's stretched title.
  'ud-board-card-title',
];
// The static classes whose stylesheet presses the buttons they hold, not the class itself
// (`.ud-pagination > button:active`, Δ-246). A file that wears one lends that press to its plain
// <button>s only: a Trigger, an Item, a Root or a role="button" still needs a press of its own
// (tests/checker.test.mjs keeps the list in step with css/components.css).
export const PRESSED_BUTTON_HOLDERS = ['ud-pagination'];
// The parts that take a press in a primitive file (ban 16, press-missing). Radix and Base UI name
// them alike: Trigger, Item, Close, Thumb; Base UI adds CheckboxItem, RadioItem, SubmenuTrigger and
// Option (W2-07). An overlay's own Trigger is left out (it wraps a Button), Menu and PreviewCard
// (Base UI) beside Radix's names.
const PRESSABLE = /<(?:button|\w*(?:Checkbox|Switch|Toggle)\w*\.Root|(?!(?:Tooltip|Popover|PreviewCard|HoverCard|Dialog|AlertDialog|Sheet|Drawer|DropdownMenu|ContextMenu|Menubar|Menu)\w*\.Trigger(?![\w.]))[A-Z]\w*\.(?:Trigger|SubmenuTrigger|Item|CheckboxItem|RadioItem|Option|Close|Thumb))(?![\w.])|role\s*=\s*["']button["']/g;
// A Base UI part that renders a component (render={<Button />}, render={(props) => <Button {...props} />})
// takes the press of that component, which the checker reads in its own file.
const RENDERS_COMPONENT = /\brender\s*=\s*\{\s*(?:\([^)]*\)\s*=>\s*\(?\s*)?<[A-Z]/;

/** The opening tag that starts at `start`, up to its closing `>` outside braces and quotes. */
function openingTag(code, start) {
  let depth = 0;
  let quote = '';
  for (let i = start + 1; i < code.length; i += 1) {
    const c = code[i];
    if (quote) {
      if (c === quote) quote = '';
    } else if (c === '"' || c === "'" || c === '`') quote = c;
    else if (c === '{') depth += 1;
    else if (c === '}') depth -= 1;
    else if (c === '>' && depth === 0) return code.slice(start, i + 1);
  }
  return code.slice(start);
}

/**
 * Where the first part that needs a press of its own starts, or -1. With `buttonsPressed` (the file
 * wears a class of PRESSED_BUTTON_HOLDERS) a plain <button> has its press from the stylesheet.
 */
function firstPressable(code, buttonsPressed = false) {
  for (const m of code.matchAll(PRESSABLE)) {
    if (m[0].startsWith('<') && RENDERS_COMPONENT.test(openingTag(code, m.index))) continue;
    if (buttonsPressed && m[0] === '<button') continue;
    return m.index;
  }
  return -1;
}

// A className that names one of `classes`: a string, or the first string of a cn() call.
const wears = (classes) => new RegExp(`className=\\{?(?:cn\\()?\\s*["'\`][^"'\`]*(?<![\\w-])(?:${classes.join('|')})(?![\\w-])`);
const WEARS_PRESS = wears(PRESSED_CLASSES);
const WEARS_BUTTON_PRESS = wears(PRESSED_BUTTON_HOLDERS);

const OPERATIONS = /^operations$/;
const PRESENTATION = /^presentation$/;
// Removed in v3 (D-07 aliases). They now match no profile, so the page renders unstyled.
const REMOVED = { brand: 'presentation', functional: 'operations' };
const removedName = (profile) => REMOVED[profile.toLowerCase()] && `\`${profile}\` is no longer a profile (removed in v3); write \`${REMOVED[profile.toLowerCase()]}\``;
const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr']);

const blank = (s) => s.replace(/[^\n]/g, ' ');
const blankAll = (text, re) => text.replace(re, blank);
const TOKENS_COPY = /UDesign design tokens[^\n]*Compiled from DTCG sources/;

// Blanks comments (and, with strings, string literals) while keeping every offset.
function blankJs(text, strings = false) {
  let out = '';
  for (let i = 0; i < text.length; ) {
    const c = text[i];
    const next = text[i + 1];
    let end;
    if (c === '/' && next === '/') {
      end = text.indexOf('\n', i);
      if (end < 0) end = text.length;
    } else if (c === '/' && next === '*') {
      end = text.indexOf('*/', i + 2);
      end = end < 0 ? text.length : end + 2;
    } else if (c === '"' || c === "'" || c === '`') {
      end = i + 1;
      while (end < text.length && text[end] !== c && (c === '`' || text[end] !== '\n')) end += text[end] === '\\' ? 2 : 1;
      end = Math.min(end + 1, text.length);
      out += strings ? c + blank(text.slice(i + 1, end - 1)) + text.slice(end - 1, end) : text.slice(i, end);
      i = end;
      continue;
    } else {
      out += c;
      i += 1;
      continue;
    }
    out += blank(text.slice(i, end));
    i = end;
  }
  return out;
}

// The text of a JSX or HTML tag starting at `start`, stopping at the first `>` outside braces.
function tagAt(code, start) {
  let depth = 0;
  for (let i = start + 1; i < code.length; i += 1) {
    if (code[i] === '{') depth += 1;
    else if (code[i] === '}') depth -= 1;
    else if (code[i] === '>' && depth === 0) return code.slice(start, i + 1);
  }
  return code.slice(start);
}

// The balanced `{...}` or `(...)` starting at `start`.
function balanced(code, start) {
  const open = code[start];
  const close = open === '{' ? '}' : ')';
  let depth = 0;
  for (let i = start; i < code.length; i += 1) {
    if (code[i] === open) depth += 1;
    else if (code[i] === close && --depth === 0) return code.slice(start, i + 1);
  }
  return code.slice(start);
}

// Ban 33: spacing off the roles (--space-1 to --space-8: 4, 8, 12, 16, 24 and 32px), from 8px up
// (Kaleb, 2026-10-26), read in class strings only: an HTML class attribute, or a JS string that
// reads as classes, so copy and URLs never count. Nothing under 8px is a finding, whatever the
// utility: the check watches the spacing between groups and sections, not a stack's 2 or 6px, a
// row's half step beside an icon or an icon's nudge. Calibrated on Boutique, GlobalVision and udesignpages
// (docs/checker-rules.md). Never read: CSS (a stylesheet, <style>, @apply, a style attribute or
// object); padding, which also carries geometry (room for an icon in a field, a list's indent); a
// negative margin, which aligns an edge; a value through var(); a primitive folder, where a
// component's own geometry lives.
const SPACING = /(?<![\w[-])((?:[\w-]+:|\[[^\]\s]*\]:)*)(-?)(gap-x|gap-y|gap|space-x|space-y|mx|my|mt|mr|mb|ml|ms|me|m)-(\[[^\]\s]+\]|\d+(?:\.\d+)?|px|auto)(?![\w.\]-])/g;
const SPACING_ROLES_PX = [0, 4, 8, 12, 16, 24, 32];
// A token of a class string: variants, then a utility or a class name, lower case outside the
// brackets that hold arbitrary values (set aside before this test). Copy and URLs fail it.
const CLASS_TOKEN = /^!?(?:[a-z0-9@*_&>~+.%/-]+:)*!?-?[a-z0-9_][a-z0-9_./%-]*!?$/;

// A JS string that reads as classes: every token passes CLASS_TOKEN, none is a URL. An
// interpolation is a gap between tokens.
function classLike(text) {
  const tokens = text.replace(/\[[^\]\s]*\]/g, 'x').split(/\s+/).filter(Boolean);
  return tokens.length > 0 && tokens.every((token) => CLASS_TOKEN.test(token) && !token.includes('//'));
}

// The class strings of JS source, each with its offset: a string literal that reads as classes,
// and the strings inside a template's interpolations, where a class string is often chosen.
function* classStrings(code, offset = 0) {
  for (const m of code.matchAll(/"([^"\n]*)"|'([^'\n]*)'|`([^`]*)`/g)) {
    const at = offset + m.index + 1;
    let text = m[1] ?? m[2] ?? m[3];
    if (m[3] !== undefined) {
      for (const e of text.matchAll(/\$\{([^}]*)\}/g)) yield* classStrings(e[1], at + e.index + 2);
      text = text.replace(/\$\{[^}]*\}/g, (e) => ' '.repeat(e.length));
    }
    if (classLike(text)) yield [text, at];
  }
}

// The px a spacing value sets, or null for a role, auto, a hairline or a var().
function spacingPx(value) {
  if (value === 'auto' || value === 'px') return null;
  if (value.startsWith('[')) {
    const literal = value.slice(1, -1).match(/^(\d*\.?\d+)(px|rem)$/);
    if (!literal) return null;
    const px = Number(literal[1]) * (literal[2] === 'rem' ? 16 : 1);
    return SPACING_ROLES_PX.includes(px) ? null : px;
  }
  const px = Number(value) * 4;
  return SPACING_ROLES_PX.includes(px) ? null : px;
}

function* spacingOffRole(classes) {
  for (const m of classes.matchAll(SPACING)) {
    const [whole, , negative, property, value] = m;
    if (negative) continue;
    // A whole token (Tailwind's ! allowed), not a piece of an arbitrary value or a path.
    const start = classes.slice(0, m.index).search(/\S*$/);
    const end = classes.slice(m.index).search(/\s|$/) + m.index;
    if (classes.slice(start, end).replace(/^!|!$/g, '') !== whole) continue;
    const px = spacingPx(value);
    if (px === null) continue;
    // Under 8px nothing counts, whatever the utility (Kaleb, 2026-10-26: the check watches the
    // spacing between groups and sections): a stack's 2 or 6px, a row's half step, an icon's nudge.
    if (px < 8) continue;
    yield [m.index, `\`${whole}\` is ${px}px, off the spacing roles; space with 4, 8, 12, 16, 24 or 32px (\`-1\`, \`-2\`, \`-3\`, \`-4\`, \`-6\`, \`-8\`, or \`var(--space-*)\`)`];
  }
}

const isAccentButton = (tag) => !/\bvariant\s*=/.test(tag) || /\bvariant\s*=\s*(\{\s*)?["']default["']/.test(tag);

function* rawMotion(code) {
  for (const m of code.matchAll(/(?<![\w-])((?:duration|delay)-\d+|(?:duration|delay)-\[(?!var\()[^\]]*\]|ease-(in-out|in|out|linear)|ease-\[cubic-bezier[^\]]*\])(?![\w-])/g)) {
    yield [m.index, `\`${m[1]}\`; use a --motion-* role`];
  }
  const decl = /(?<![\w-])(?:transition|animation|--animate-[\w-]+)(?:-duration|-timing-function|-delay|Duration|TimingFunction|Delay)?\s*:\s*["'`]?([^;{}\n"'`]*)/g;
  for (const m of code.matchAll(decl)) {
    const value = m[1].replace(/var\([^)]*\)/g, '');
    const duration = [...value.matchAll(/(?<![\w.-])(\d*\.?\d+)m?s\b/g)].some((d) => Number(d[1]) !== 0);
    // `linear` is exempt in an infinite loop: a rotation has no other correct curve, and no role names it.
    // So is a countdown over the task tool's undo window (D-65): a hold drawn as a draining bar,
    // not motion, and a countdown that eases misstates the time left.
    const countdown = /var\(\s*--task-undo-window\s*\)/.test(m[1]);
    const keywords = /(?<![\w-])(ease|ease-in|ease-out|ease-in-out|step-start|step-end)(?![\w-])/.test(value) || (/(?<![\w-])linear(?![\w-])/.test(value) && !/(?<![\w-])infinite(?![\w-])/.test(value) && !countdown);
    const easing = /cubic-bezier\(|steps\(/.test(value) || keywords;
    if (duration || easing) yield [m.index, `\`${m[0].trim()}\`; use --motion-* roles`];
  }
  // framer-motion: `transition={{ duration: 0.3, ease: "easeOut" }}`, seconds with no unit.
  for (const m of code.matchAll(/(?<![\w-])transition\s*(?:=\s*\{|:)\s*(?=\{)/g)) {
    const body = balanced(code, m.index + m[0].length);
    for (const d of body.matchAll(/(?<![\w-])(duration|delay)\s*:\s*(\d*\.?\d+)(?![\w.])/g)) {
      if (Number(d[2]) !== 0) yield [m.index, `\`${d[0]}\` in a motion transition; read the --motion-* role`];
    }
    if (/(?<![\w-])ease\s*:\s*["'`[]/.test(body)) yield [m.index, 'a literal `ease` in a motion transition; read the --motion-* role'];
  }
}

// A module script loaded from a file (<script type="module" src=...>): the page mounts an app.
const MODULE_SCRIPT = /<script\b(?=[^>]*\btype\s*=\s*["']?module\b)(?=[^>]*(?<![\w-])src\s*=)[^>]*>/i;

function checkHtml(text, add, tree, spacing) {
  const code = blankAll(blankAll(text, /<!--[\s\S]*?-->/g), /\/\*[\s\S]*?\*\//g);
  const markup = blankAll(code, /<(style|script)\b[\s\S]*?<\/\1\s*>/gi);

  const stack = [];
  const groups = new Map();
  let root;
  let shellAt = -1;
  let udMarkup = false;
  for (const m of markup.matchAll(/<(\/?)([a-zA-Z][\w-]*)([^>]*)>/g)) {
    const [, close, name, attrs] = m;
    const tag = name.toLowerCase();
    if (close) {
      const i = stack.findLastIndex((s) => s.tag === tag);
      if (i >= 0) stack.length = i;
      continue;
    }
    const classes = (attrs.match(/\bclass\s*=\s*["']([^"']*)["']/i)?.[1] ?? '').split(/\s+/).filter(Boolean);
    const profile = attrs.match(/\bdata-design\s*=\s*["']?([\w-]+)/i)?.[1];
    if (profile && tag === 'html') root = { profile, index: m.index };
    else if (profile) add('profile-pin', m.index, `\`data-design\` on <${tag}>; set it once, on <html>`);
    if (profile && tag === 'html' && removedName(profile)) add('profile-pin', m.index, removedName(profile));
    if (classes.includes('ud-app-shell') && shellAt < 0) shellAt = m.index;
    if (classes.some((c) => c.startsWith('ud-'))) udMarkup = true;
    if (classes.includes('ud-btn-primary')) {
      const where = stack.map((s) => s.id).join(' > ');
      groups.set(where, [...(groups.get(where) ?? []), m.index]);
    }
    if (!VOID.has(tag) && !attrs.endsWith('/')) stack.push({ tag, id: tag + classes.map((c) => `.${c}`).join('') });
  }
  for (const [where, at] of groups) {
    if (at.length > 1) {
      add('accent-repeated', at[0], `${at.length} accent-filled controls (ud-btn-primary) repeat under \`${where}\`; a repeated control is ud-btn-secondary`);
    }
  }
  // A page that only mounts a script (a module script and no ud- markup) draws its shell in React:
  // an operations one joins the React tree's check, as an <html> in a layout does (Δ-259). A
  // presentation one stays out: the tree cannot tell which page an <AppShell> belongs to (the status
  // page mounts both profiles), and its own markup holds no ud-app-shell.
  const mounts = !udMarkup && MODULE_SCRIPT.test(code);
  if (root && OPERATIONS.test(root.profile) && mounts) tree.roots.push({ add, index: root.index, profile: root.profile });
  else if (root && OPERATIONS.test(root.profile) && shellAt < 0) add('shell', root.index, `a \`${root.profile}\` document with no ud-app-shell`);
  if (root && PRESENTATION.test(root.profile) && shellAt >= 0) add('shell', shellAt, `a \`${root.profile}\` document composed in ud-app-shell`);

  for (const m of markup.matchAll(/\u2014|&mdash;|&#8212;/g)) add('em-dash', m.index, 'em-dash in interface copy; use a hyphen or a colon');
  if (spacing) {
    for (const m of markup.matchAll(/\bclass\s*=\s*(["'])([^"']*)\1/gi)) {
      const start = m.index + m[0].length - m[2].length - 1;
      for (const [index, message] of spacingOffRole(m[2])) add('spacing-role', start + index, message);
    }
  }
  return code;
}

function checkJs(text, add, tree, spacing) {
  const code = blankJs(text);

  for (const m of code.matchAll(/\.map\(/g)) {
    const body = balanced(code, m.index + 4);
    for (const b of body.matchAll(/<Button(?![\w.])/g)) {
      if (isAccentButton(tagAt(body, b.index))) {
        add('accent-repeated', m.index + 4 + b.index, 'an accent-filled Button inside .map(); a repeated control is `secondary`, or `ghost` in a row or toolbar');
      }
    }
  }

  for (const m of code.matchAll(/<(?:motion\.)?div(?![\w.-])/g)) {
    const tag = tagAt(code, m.index);
    const on = tag.search(/\bonClick\s*=\s*\{/);
    if (on < 0) continue;
    const handler = balanced(tag, tag.indexOf('{', on)).replace(/\s/g, '');
    if (!/^\{\(?\w+\)?=>\w+\.stopPropagation\(\)\}$/.test(handler)) add('div-onclick', m.index, 'a <div> or <motion.div> with onClick; a clickable card or item is Pressable, and a row that holds controls is a ListRow: its title is the one press, stretched over the row; its controls sit on top and work in place');
  }

  for (const m of code.matchAll(/<AppShellToolbar(?![\w.])/g)) {
    if (/(?<![\w:-])(?:(?:sm|md|lg|xl|2xl):)?flex-wrap(?![\w-])/.test(tagAt(code, m.index))) {
      add('toolbar-wrap', m.index, 'the toolbar wraps from md up; prefix it `max-md:flex-wrap` and move what does not fit into a menu');
    }
  }

  for (const m of code.matchAll(FILL_TW)) add('fill-as-text', m.index, fillMessage(m));

  for (const m of code.matchAll(/<TabsList(?![\w.])/g)) {
    if (TABS_AS_CHOICE.test(tagAt(code, m.index))) {
      add('tabs-as-choice', m.index, 'a TabsList with equal columns or a fill of its own is a choice of views: use ChoiceGroup variant="segmented", or TabsList variant="underline" for the sections of a page');
    }
  }

  if (spacing) {
    for (const [classes, at] of classStrings(code)) {
      for (const [index, message] of spacingOffRole(classes)) add('spacing-role', at + index, message);
    }
  }

  for (const m of code.matchAll(/(?<!\[)data-design\s*=/g)) {
    const tag = code.slice(0, m.index).match(/<([A-Za-z][\w.]*)[^<]*$/)?.[1];
    const profile = code.slice(m.index).match(/^data-design\s*=\s*["']([\w-]+)/)?.[1];
    if (tag === 'html' && profile) tree.roots.push({ add, index: m.index, profile });
    else if (tag) add('profile-pin', m.index, `\`data-design\` on <${tag}>; set it once, on <html>`);
    if (tag === 'html' && profile && removedName(profile)) add('profile-pin', m.index, removedName(profile));
  }
  for (const m of code.matchAll(/<AppShell(?![\w.])/g)) tree.shells.push({ add, index: m.index });

  for (const m of code.matchAll(/\bdataset\.design\s*=(?!=)|setAttribute\(\s*["']data-design/g)) {
    add('profile-pin', m.index, 'the profile switched at runtime; pin it once, on <html>');
  }

  // The character itself, or its escape in a string literal.
  for (const m of code.matchAll(/\u2014|\\u2014|\\u\{2014\}/g)) add('em-dash', m.index, 'em-dash in interface copy; use a hyphen or a colon');

  for (const m of blankJs(text, true).matchAll(/\b(?:const|let|var|function|class|type|interface|enum)\s+([A-Za-z_$][\w$]*)/g)) {
    const parts = m[1].replace(/([a-z0-9])([A-Z])/g, '$1_$2').toLowerCase().split(/[_$]+/);
    if (parts.includes('gold')) add('accent-colour-name', m.index, `\`${m[1]}\` names the accent by colour; call it the accent`);
  }
  return code;
}

export function check(files) {
  const findings = [];
  const tree = { roots: [], shells: [] };

  for (const { file, text } of files) {
    const lines = text.split('\n');
    const add = (rule, index, message) => {
      const line = text.slice(0, index).split('\n').length;
      if (/design-ok:/.test(lines[line - 1]) || /design-ok:/.test(lines[line - 2] ?? '')) return;
      if (findings.some((f) => f.file === file && f.line === line && f.rule === rule)) return;
      findings.push({ file, line, rule, cite: CITE[rule], level: WARNINGS.has(rule) ? 'warning' : 'error', message });
    };

    const ext = file.slice(file.lastIndexOf('.') + 1).toLowerCase();
    // A component's own geometry lives in its primitive folder; application code spaces on the roles.
    const spacing = !PRIMITIVES.test(file);
    let code;
    if (ext === 'html' || ext === 'htm') code = checkHtml(text, add, tree, spacing);
    else if (ext === 'css') code = blankAll(text, /\/\*[\s\S]*?\*\//g);
    else code = checkJs(text, add, tree, spacing);

    for (const [index, message] of rawMotion(code)) add('raw-motion', index, message);
    for (const m of code.matchAll(FILL_CSS)) add('fill-as-text', m.index, fillMessage(m));
    // group-active: counts. An overlay's Trigger is left out: it wraps a Button through asChild
    // (Radix) or render (Base UI). Base UI's parts count as Radix's do (W2-07): Trigger, Item,
    // CheckboxItem, RadioItem, SubmenuTrigger, Option, Close and Thumb. A part that renders a
    // component through render={<Button />} takes that component's press, checked in its own file.
    // A primitive that renders through a sibling's variants helper (toggleVariants from ./toggle)
    // gets its press from that file, which the checker reads on its own.
    // So does one that wears a static class of dist/tokens.css that carries its own press (the
    // gallery's ud-gallery-thumb): that stylesheet holds the press, and the design system tests it.
    // A class whose stylesheet presses the buttons it holds (ud-pagination) lends its press to the
    // file's plain <button>s, and to nothing else (Δ-246).
    const borrowsPress = /import\s*\{[^}]*\b\w+Variants\b[^}]*\}\s*from\s*["'](?:\.\/|@\/components\/ui\/)/.test(code)
      || WEARS_PRESS.test(code);
    if (PRIMITIVES.test(file) && ext !== 'css' && !borrowsPress && !/\bactive:|:active\b/.test(code)) {
      const el = firstPressable(code, WEARS_BUTTON_PRESS.test(code));
      if (el >= 0) add('press-missing', el, 'an interactive primitive with no `active:` treatment; give it --interactive-pressed or --motion-press-scale');
    }
    if (!TOKENS_COPY.test(text)) {
      for (const m of code.matchAll(/var\(--ud-[\w-]*/g)) add('ud-primitive', m.index, `\`${m[0]})\` is a primitive; use a semantic role`);
    }
    if (ext === 'css' || ext === 'html' || ext === 'htm') {
      for (const m of code.matchAll(/--[\w-]*?(?<![a-z])gold(?![a-z])[\w-]*/gi)) add('accent-colour-name', m.index, `\`${m[0]}\` names the accent by colour; call it the accent`);
    }
  }

  const operations = tree.roots.filter((r) => OPERATIONS.test(r.profile));
  if (!tree.shells.length) for (const r of operations) r.add('shell', r.index, `a \`${r.profile}\` app with no <AppShell> anywhere in the tree`);
  if (tree.roots.some((r) => PRESENTATION.test(r.profile))) {
    for (const s of tree.shells) s.add('shell', s.index, 'a presentation app composed in <AppShell>');
  }
  return findings;
}
