/**
 * The forced-state engine (ECH-527, workbench plan section 3.5).
 *
 * A matrix shows hover, pressed and focus on many cells at once, which a pointer and a keyboard
 * cannot do. So every stylesheet rule that targets `:hover`, `:active`, `:focus-visible`, `:focus`
 * or `:focus-within` gets a second selector in which the pseudo-class is replaced by an attribute
 * test:
 *
 *   .ud-btn-primary:hover
 *   -> .ud-btn-primary:hover, .ud-btn-primary:is([data-ud-force~="hover"], [data-ud-force-all~="hover"] *)
 *
 * - `data-ud-force="hover"` on an element puts that element in the state.
 * - `data-ud-force-all="hover"` on an ancestor (a matrix cell) puts everything inside it in the state.
 * - `:is()` takes the specificity of its strongest argument, one attribute, which equals the
 *   pseudo-class it replaces, and the rule keeps its place in its sheet. So a forced cell wins and
 *   loses exactly where the real state would.
 *
 * Ported from Storybook's pseudo-states addon (MIT, code/addons/pseudo-states/src/preview/
 * rewriteStyleSheet.ts), with attributes instead of classes so nothing collides with Tailwind's
 * scan, and with the rule rewritten in place (its selectorText) instead of deleted and inserted.
 *
 * Limits, each held by a unit test (tests/workbench/force-states.test.ts):
 * - A pseudo-class inside `:not()` is left as it is: a forced element still counts as "not hovered"
 *   there. Rewriting it would make the rule match every element that is not forced.
 * - A pseudo-class after a pseudo-element (`::-webkit-slider-thumb:hover`) is moved in front of the
 *   pseudo-element, the only place a selector may test it.
 * - User-agent styles are not rewritten (they are not in document.styleSheets). Our controls draw
 *   their own focus ring, so nothing is lost.
 * - Only same-origin sheets can be read. A sheet from another origin is skipped and counted.
 *
 * It runs in the showcase only. `data-ud-force` never appears in registry/ or dist/.
 */

export const FORCE_ATTR = 'data-ud-force';
export const FORCE_ALL_ATTR = 'data-ud-force-all';
export const FORCE_EVENT = 'ud-force-states:updated';

export const FORCED_PSEUDO_CLASSES = ['hover', 'active', 'focus-visible', 'focus', 'focus-within'] as const;
export type ForcedPseudoClass = (typeof FORCED_PSEUDO_CLASSES)[number];

const TARGETS = new Set<string>(FORCED_PSEUDO_CLASSES);

/** The selector that stands in for one pseudo-class. */
export const forcedForm = (state: ForcedPseudoClass): string =>
  `:is([${FORCE_ATTR}~="${state}"], [${FORCE_ALL_ATTR}~="${state}"] *)`;

const isIdentChar = (char: string) => /[A-Za-z0-9_-]/.test(char) || char.charCodeAt(0) > 127;

/** Reads a CSS escape at `start` (the backslash) and returns the index after it. */
function skipEscape(text: string, start: number): number {
  let index = start + 1;
  if (index >= text.length) return index;
  if (/[0-9a-fA-F]/.test(text[index])) {
    let digits = 0;
    while (index < text.length && digits < 6 && /[0-9a-fA-F]/.test(text[index])) {
      index += 1;
      digits += 1;
    }
    if (text[index] === ' ' || text[index] === '\t' || text[index] === '\n') index += 1;
    return index;
  }
  return index + 1;
}

/** Reads a quoted string at `start` (the quote) and returns the index after its closing quote. */
function skipString(text: string, start: number): number {
  const quote = text[start];
  let index = start + 1;
  while (index < text.length && text[index] !== quote) {
    index = text[index] === '\\' ? skipEscape(text, index) : index + 1;
  }
  return Math.min(text.length, index + 1);
}

function readIdent(text: string, start: number): number {
  let index = start;
  while (index < text.length) {
    if (text[index] === '\\') index = skipEscape(text, index);
    else if (isIdentChar(text[index])) index += 1;
    else break;
  }
  return index;
}

/** Splits a selector list at its top-level commas, leaving commas in functions, brackets and strings. */
export function splitSelectorList(text: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  let index = 0;
  while (index < text.length) {
    const char = text[index];
    if (char === '\\') {
      index = skipEscape(text, index);
      continue;
    }
    if (char === '"' || char === "'") {
      index = skipString(text, index);
      continue;
    }
    if (char === '(' || char === '[') depth += 1;
    else if (char === ')' || char === ']') depth = Math.max(0, depth - 1);
    else if (char === ',' && depth === 0) {
      parts.push(text.slice(start, index).trim());
      start = index + 1;
    }
    index += 1;
  }
  const last = text.slice(start).trim();
  if (last) parts.push(last);
  return parts;
}

/**
 * Rewrites one complex selector: every forced pseudo-class outside `:not()` becomes its attribute
 * form. Returns null when the selector holds none.
 */
export function rewriteSelector(selector: string): string | null {
  let out = '';
  let changed = false;
  // One frame per open parenthesis: the function it belongs to, and where a pseudo-element began
  // in the output at that depth (a forced state after it is moved in front of it).
  const frames: { fn: string; pseudoElementAt: number }[] = [{ fn: '', pseudoElementAt: -1 }];
  let bracket = 0;
  let index = 0;

  while (index < selector.length) {
    const char = selector[index];
    const frame = frames[frames.length - 1];

    if (char === '\\') {
      const end = skipEscape(selector, index);
      out += selector.slice(index, end);
      index = end;
      continue;
    }
    if (char === '"' || char === "'") {
      const end = skipString(selector, index);
      out += selector.slice(index, end);
      index = end;
      continue;
    }
    if (char === '[') bracket += 1;
    if (char === ']') bracket = Math.max(0, bracket - 1);
    if (bracket > 0 || char === ']') {
      out += char;
      index += 1;
      continue;
    }
    if (char === ')') {
      if (frames.length > 1) frames.pop();
      out += char;
      index += 1;
      continue;
    }
    if (char === '(') {
      frames.push({ fn: '', pseudoElementAt: -1 });
      out += char;
      index += 1;
      continue;
    }
    if (char === ',') {
      frame.pseudoElementAt = -1;
      out += char;
      index += 1;
      continue;
    }
    if (/\s|>|\+|~/.test(char)) {
      // A combinator ends the compound; a pseudo-element cannot be followed by one anyway.
      frame.pseudoElementAt = -1;
      out += char;
      index += 1;
      continue;
    }
    if (char === ':' && selector[index + 1] === ':') {
      const end = readIdent(selector, index + 2);
      if (frame.pseudoElementAt < 0) frame.pseudoElementAt = out.length;
      out += selector.slice(index, end);
      index = end;
      if (selector[index] === '(') {
        frames.push({ fn: '::', pseudoElementAt: -1 });
        out += '(';
        index += 1;
      }
      continue;
    }
    if (char === ':') {
      const end = readIdent(selector, index + 1);
      const name = selector.slice(index + 1, end).toLowerCase();
      if (selector[end] === '(') {
        frames.push({ fn: name, pseudoElementAt: -1 });
        out += selector.slice(index, end + 1);
        index = end + 1;
        continue;
      }
      const insideNot = frames.some((entry) => entry.fn === 'not');
      if (TARGETS.has(name) && !insideNot) {
        const form = forcedForm(name as ForcedPseudoClass);
        if (frame.pseudoElementAt >= 0) {
          out = `${out.slice(0, frame.pseudoElementAt)}${form}${out.slice(frame.pseudoElementAt)}`;
          frame.pseudoElementAt += form.length;
        } else {
          out += form;
        }
        changed = true;
      } else {
        out += selector.slice(index, end);
      }
      index = end;
      continue;
    }
    out += char;
    index += 1;
  }

  return changed ? out : null;
}

/**
 * The new selector text for a rule: the original selectors, then the forced form of each one that
 * targets a state. Null when nothing targets a state, or when the rule was rewritten already.
 */
export function rewriteSelectorList(selectorText: string): string | null {
  if (selectorText.includes(FORCE_ALL_ATTR)) return null;
  const selectors = splitSelectorList(selectorText);
  const forced = selectors.map(rewriteSelector).filter((value): value is string => value !== null);
  return forced.length ? [...selectors, ...forced].join(', ') : null;
}

export interface ForceReport {
  /** Sheets read. */
  sheets: number;
  /** Sheets that could not be read (another origin, or not loaded yet). */
  unreadable: number;
  /** Rules that now carry a forced selector, across every sheet. */
  rules: number;
  /** Rules this run tried to rewrite and the browser refused. */
  failed: number;
}

interface RuleContainer {
  cssRules: CSSRuleList;
  insertRule?: (rule: string, index?: number) => number;
  deleteRule?: (index: number) => void;
}

const isStyleRule = (rule: CSSRule): rule is CSSStyleRule => typeof (rule as CSSStyleRule).selectorText === 'string';

/** Rewrites a rule list in place, @media, @supports, @layer, @container and nested rules included. */
export function rewriteRules(container: RuleContainer, report: ForceReport): void {
  const rules = container.cssRules;
  for (let index = 0; index < rules.length; index += 1) {
    const rule = rules[index];
    if (isStyleRule(rule)) {
      const next = rewriteSelectorList(rule.selectorText);
      if (next !== null) {
        rule.selectorText = next;
        if (!rule.selectorText.includes(FORCE_ALL_ATTR) && container.insertRule && container.deleteRule) {
          // An engine whose selectorText is read-only: replace the rule at the same index.
          const body = rule.cssText.slice(rule.cssText.indexOf('{'));
          try {
            container.insertRule(`${next} ${body}`, index + 1);
            container.deleteRule(index);
          } catch {
            // left as it was
          }
        }
        const after = container.cssRules[index];
        if (after && isStyleRule(after) && after.selectorText.includes(FORCE_ALL_ATTR)) report.rules += 1;
        else report.failed += 1;
      } else if (rule.selectorText.includes(FORCE_ALL_ATTR)) {
        report.rules += 1;
      }
    }
    const nested = rule as unknown as Partial<RuleContainer> & { styleSheet?: CSSStyleSheet | null };
    if (nested.styleSheet) rewriteStyleSheet(nested.styleSheet, report);
    else if (nested.cssRules && nested.cssRules.length) rewriteRules(nested as RuleContainer, report);
  }
}

export function rewriteStyleSheet(sheet: CSSStyleSheet, report: ForceReport): void {
  let rules: CSSRuleList;
  try {
    rules = sheet.cssRules;
  } catch {
    report.unreadable += 1;
    return;
  }
  report.sheets += 1;
  rewriteRules({ cssRules: rules, insertRule: sheet.insertRule.bind(sheet), deleteRule: sheet.deleteRule.bind(sheet) }, report);
}

/** Rewrites every stylesheet of the document: the tokens link, a proposal link, Vite's style tags. */
export function rewriteDocument(doc: Document): ForceReport {
  const report: ForceReport = { sheets: 0, unreadable: 0, rules: 0, failed: 0 };
  for (const sheet of Array.from(doc.styleSheets)) rewriteStyleSheet(sheet, report);
  return report;
}

/**
 * Rewrites the document now and again whenever its stylesheets change: a link loads (the tokens or
 * a proposal switched), a link or style tag is added or removed, or Vite replaces a style tag's text.
 * Idempotent, so React's double mount is harmless. Returns the function that stops watching; rules
 * already rewritten stay, since they match nothing until an element carries the attribute.
 */
export function installForcedStates(doc: Document, onUpdate?: (report: ForceReport) => void): () => void {
  const view = doc.defaultView ?? window;
  let frame = 0;
  const run = () => {
    frame = 0;
    const report = rewriteDocument(doc);
    onUpdate?.(report);
    doc.dispatchEvent(new CustomEvent<ForceReport>(FORCE_EVENT, { detail: report }));
  };
  const schedule = () => {
    if (!frame) frame = view.requestAnimationFrame(run);
  };
  // load does not bubble, but a capturing listener on the document hears it from every link.
  const onLoad = (event: Event) => {
    const target = event.target as Element | null;
    if (target && (target.localName === 'link' || target.localName === 'style')) schedule();
  };
  doc.addEventListener('load', onLoad, true);
  const observer = new view.MutationObserver(schedule);
  observer.observe(doc.head, {
    childList: true,
    subtree: true,
    characterData: true,
    attributes: true,
    attributeFilter: ['href', 'media', 'disabled', 'rel'],
  });
  run();
  return () => {
    if (frame) view.cancelAnimationFrame(frame);
    doc.removeEventListener('load', onLoad, true);
    observer.disconnect();
  };
}

/** The pseudo-classes a matrix state forces on its cell. Real props cover disabled and pending. */
export const FORCED_BY_STATE: Record<string, ForcedPseudoClass[]> = {
  hover: ['hover'],
  pressed: ['active'],
  'focus-visible': ['focus-visible', 'focus', 'focus-within'],
};
