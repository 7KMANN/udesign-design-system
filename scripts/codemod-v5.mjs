#!/usr/bin/env node
// The v5 codemod (W5-19, Δ-234 proposed; plan 3.8). Kaleb, on asChild: "Remove it; the codemod
// converts (Recommended)". It rewrites a consumer's use of this registry's parts from v4 (Radix,
// asChild) to v5 (Base UI, render), and reports what it cannot rewrite with the file, the line and
// the exact step.
//
//   node <checkout of udesign-design-system>/scripts/codemod-v5.mjs [--write] [--ui @/components/ui]
//     [--include-ui] [--report file] <paths…>
//
// - A dry run by default: it prints a diff per file and the report and writes nothing. --write
//   applies the changes. A second run changes nothing.
// - It reads TypeScript from the target project first, then from this repository, parses .tsx,
//   .jsx, .ts and .js, and splices the text by node positions, so the formatting outside each edit
//   is untouched.
// - It skips node_modules, .next, dist, build and out, and the ui folder unless --include-ui (those
//   files are added again from the registry, not rewritten).
// - It touches only elements whose local name is imported from <ui alias>/<item>, or from a relative
//   path ending in <ui folder>/<item>, where the item and the export are in V5_TABLE below.
// - The rewrites:
//   1. <X asChild …><C p>kids</C></X> becomes <X … render={<C p />}>kids</X>.
//   2. <X asChild><C p /></X> becomes <X render={<C p />} />.
//   3. <X asChild>{expr}</X> becomes <X render={expr} />.
//   4. Nested cases are done inside out.
//   5. On a Base UI button part (a Dialog or Sheet trigger or close, a Select trigger, a tab),
//      nativeButton={false} is added when the element in render is not button, Button or IconButton
//      (never a link on a Dialog or Sheet trigger or close: see "Not rewritten" below).
//   6. data-[state=open|closed|checked|unchecked|active|inactive|indeterminate]: in string className
//      values and string arguments of cn(…) on the Base UI parts (and on the element an asChild hands
//      them) become data-[open]:, data-[closed]:, data-[checked]:, data-[unchecked]:, data-[active]:,
//      not-data-[active]: and data-[indeterminate]:; on a trigger, open and closed become
//      data-[popup-open]: and not-data-[popup-open]:; on a SelectItem, checked and unchecked become
//      data-[selected]: and not-data-[selected]: (Base UI's Select item, Breaking 2; added on the
//      merge of slices 2 and 3).
//   7. <ResponsiveCollection> with no mount gains mount="both", v4's behaviour.
//   And TabsContent's forceMount becomes keepMounted (slice 1's Breaking line promised it).
// - Not rewritten: an asChild on a Dialog or Sheet trigger or close around a link (an <a>, an element
//   with href, a Link, NavLink or NavItem, or an element that hands one on through render or its own
//   asChild). Base UI gives a non-button trigger or close role="button", so render would turn the link
//   into a button. The asChild and its element are left as they came (the asChild then fails the type
//   check, so it cannot be missed) and the report gives the hand move: a controlled Sheet or Dialog
//   whose links close it in onClick, as examples/operations-queue.tsx does (Δ-239). A link in a Select
//   trigger, a tab or a tooltip trigger keeps its own role and is rewritten.
// - Exit code 0, or 2 when a file does not parse (that file is left alone).
//
// Never run it on another repository from a wave 5 session; slice 5 runs it on this repository's
// showcase/, examples/ and tests/ only.

import fs from "node:fs"
import path from "node:path"
import { createRequire } from "node:module"
import { fileURLToPath } from "node:url"

// The parts it knows, by registry item and export. The kinds:
// - slot: renders its own element through useRender (render replaces asChild).
// - trigger-button, button: a Base UI part whose element is a native <button> (rewrite 5);
//   a trigger also takes data-[popup-open] for open (rewrite 6).
// - trigger: a Base UI trigger whose element is not a native button.
// - part, popup: another Base UI part with an element of its own.
// - root: a Base UI root, which renders no element (asChild on it is reported).
// - plain: ours, not Base UI, with no asChild in v4; its data-state values stay ours.
// tests/components/codemod-v5.test.ts holds each item's exports equal to the registry file's.
export const V5_TABLE = {
  button: { Button: "slot" },
  badge: { Badge: "slot" },
  pressable: { Pressable: "slot" },
  skeleton: { Skeleton: "slot" },
  "nav-item": { NavItem: "slot", NavGroup: "plain", SidebarToggle: "plain" },
  "link-tabs": { LinkTab: "slot", LinkTabs: "plain" },
  dialog: {
    Dialog: "root",
    DialogTrigger: "trigger-button",
    DialogClose: "button",
    DialogPortal: "part",
    DialogOverlay: "popup",
    DialogContent: "popup",
    DialogTitle: "part",
    DialogDescription: "part",
    DialogHeader: "plain",
    DialogFooter: "plain",
  },
  sheet: {
    Sheet: "root",
    SheetTrigger: "trigger-button",
    SheetClose: "button",
    SheetPortal: "part",
    SheetOverlay: "popup",
    SheetContent: "popup",
    SheetTitle: "part",
    SheetDescription: "part",
    SheetHeader: "plain",
    SheetFooter: "plain",
  },
  select: {
    Select: "root",
    SelectTrigger: "trigger-button",
    SelectValue: "part",
    SelectContent: "popup",
    SelectGroup: "part",
    SelectLabel: "part",
    SelectItem: "part",
    SelectSeparator: "part",
    SelectScrollUpButton: "part",
    SelectScrollDownButton: "part",
  },
  tooltip: { TooltipProvider: "plain", Tooltip: "root", TooltipTrigger: "trigger", TooltipContent: "popup" },
  tabs: { Tabs: "root", TabsList: "part", TabsTrigger: "button", TabsContent: "part" },
  checkbox: { Checkbox: "part" },
  "task-check": { TaskCheck: "part" },
  switch: { Switch: "part" },
  slider: { Slider: "part" },
  "confirm-dialog": { ConfirmDialog: "root" },
  "responsive-collection": { ResponsiveCollection: "plain" },
}

const BASE_UI = new Set(["trigger-button", "button", "trigger", "part", "popup", "root"])
const TAKES_RENDER = new Set(["slot", "trigger-button", "button", "trigger", "part", "popup"])
const NATIVE_BUTTON = new Set(["trigger-button", "button"])
const TRIGGERS = new Set(["trigger-button", "trigger"])
// The slot parts that put content of their own inside the element (Button its spinner, Badge its icon,
// NavItem its icon and count): under render an element's own children replace it (Δ-239).
const OWN_CONTENT = new Set(["Button", "Badge", "NavItem"])
// The parts whose Base UI element gives a non-<button> role="button" (useButton): render would turn
// a link in them into a button, where Radix's asChild left it a link. A Select trigger (combobox), a
// tab (tab) and a tooltip trigger (no role) keep their own, so a link in them is rewritten as before.
const BUTTON_ROLE = new Set(["DialogTrigger", "DialogClose", "SheetTrigger", "SheetClose"])
// A link: an <a>, any element with href, or a component of one of these names.
const LINKS = new Set(["Link", "NavLink", "NavItem"])
const SKIPPED_DIRS = new Set(["node_modules", ".next", "dist", "build", "out", ".git"])
const CODE = /\.(tsx|jsx|ts|js|mjs|cjs)$/
const STYLES = /\.(css|scss)$/
const TESTS = /(^|\/)(tests?|__tests__|e2e)\/|\.(test|spec)\.[cm]?[jt]sx?$/

// Rewrite 6.
const STATES = { open: "data-[open]:", closed: "data-[closed]:", checked: "data-[checked]:", unchecked: "data-[unchecked]:", active: "data-[active]:", inactive: "not-data-[active]:", indeterminate: "data-[indeterminate]:" }
const TRIGGER_STATES = { ...STATES, open: "data-[popup-open]:", closed: "not-data-[popup-open]:" }
// A Select item: Radix wrote data-state="checked" on the chosen item, Base UI writes data-selected.
const SELECT_ITEM_STATES = { ...STATES, checked: "data-[selected]:", unchecked: "not-data-[selected]:" }
const STATE_CLASS = /(^|[\s:])data-\[state=(open|closed|checked|unchecked|active|inactive|indeterminate)\]:/g
export function mapStateClasses(value, trigger = false, selectItem = false) {
  const table = selectItem ? SELECT_ITEM_STATES : trigger ? TRIGGER_STATES : STATES
  return value.replace(STATE_CLASS, (_, before, state) => `${before}${table[state]}`)
}

// The Radix props Base UI has no equivalent of under the same name (plan 3.2).
const OVERLAY_ITEMS = new Set(["dialog", "sheet", "select", "tooltip", "confirm-dialog"])
const REMOVED = {
  onEscapeKeyDown: "use onOpenChange(open, details): check details.reason and call details.cancel() to keep it open",
  onPointerDownOutside: "use onOpenChange(open, details): check details.reason and call details.cancel() to keep it open",
  onInteractOutside: "use onOpenChange(open, details): check details.reason and call details.cancel() to keep it open",
  onOpenAutoFocus: "use initialFocus on the popup (an element ref, or false)",
  onCloseAutoFocus: "use finalFocus on the popup (an element ref, or false)",
  forceMount: "remove it: Base UI keeps a closed popup mounted with keepMounted on its Portal",
}
// The stock shadcn files whose parts still take asChild, and the registry part each moves to.
const STOCK = {
  "dropdown-menu": "Menu",
  "context-menu": "ContextMenu",
  popover: "Popover",
  collapsible: "Disclosure",
  sidebar: "AppShell and NavItem",
  breadcrumb: "Breadcrumbs",
  "alert-dialog": "ConfirmDialog",
  drawer: "Drawer",
  "navigation-menu": "LinkTabs",
}

function loadTypeScript(roots) {
  for (const root of roots) {
    try {
      return createRequire(path.join(root, "package.json"))("typescript")
    } catch {
      // Not in that project; the next one.
    }
  }
  return createRequire(import.meta.url)("typescript")
}

function projectRoot(start) {
  let dir = path.resolve(start)
  if (fs.existsSync(dir) && fs.statSync(dir).isFile()) dir = path.dirname(dir)
  for (;;) {
    if (fs.existsSync(path.join(dir, "package.json"))) return dir
    const up = path.dirname(dir)
    if (up === dir) return path.resolve(start)
    dir = up
  }
}

/** The ui folder's path inside a project, from the alias: "@/components/ui" is "components/ui". */
function uiFolder(alias) {
  const parts = alias.replace(/\\/g, "/").split("/").filter(Boolean)
  if (parts.length > 1 && /^[@~#]/.test(parts[0])) parts.shift()
  return parts.join("/")
}

function walk(target, options, files) {
  const stat = fs.statSync(target)
  const posix = target.replace(/\\/g, "/")
  const inUi = !options.includeUi && options.uiFolder && (`${posix}/`.includes(`/${options.uiFolder}/`) || posix.endsWith(`/${options.uiFolder}`))
  if (stat.isDirectory()) {
    if (SKIPPED_DIRS.has(path.basename(target)) || inUi) return
    for (const name of fs.readdirSync(target).sort()) walk(path.join(target, name), options, files)
    return
  }
  if (inUi) return
  if (CODE.test(target) || STYLES.test(target)) files.push(target)
}

/** Which registry part a module specifier names: { item } when it is <alias>/<item> or …/<ui folder>/<item>. */
function itemOf(specifier, options) {
  const alias = options.ui.replace(/\/$/, "")
  if (specifier.startsWith(`${alias}/`)) return specifier.slice(alias.length + 1).replace(/\.[jt]sx?$/, "")
  if (specifier.startsWith(".")) {
    const parts = specifier.replace(/\.[jt]sx?$/, "").split("/")
    const folder = options.uiFolder.split("/").pop()
    if (parts.length >= 2 && parts[parts.length - 2] === folder) return parts[parts.length - 1]
  }
  return null
}

function lineDiff(before, after, name) {
  const a = before.split("\n")
  const b = after.split("\n")
  let start = 0
  while (start < a.length && start < b.length && a[start] === b[start]) start += 1
  let endA = a.length - 1
  let endB = b.length - 1
  while (endA >= start && endB >= start && a[endA] === b[endB]) {
    endA -= 1
    endB -= 1
  }
  const x = a.slice(start, endA + 1)
  const y = b.slice(start, endB + 1)
  const out = [`--- ${name}`, `+++ ${name}`]
  // A longest common subsequence over the changed middle, so far-apart edits read as separate lines.
  if (x.length * y.length <= 4_000_000) {
    const table = Array.from({ length: x.length + 1 }, () => new Int32Array(y.length + 1))
    for (let i = x.length - 1; i >= 0; i -= 1) for (let j = y.length - 1; j >= 0; j -= 1) table[i][j] = x[i] === y[j] ? table[i + 1][j + 1] + 1 : Math.max(table[i + 1][j], table[i][j + 1])
    const lines = []
    let i = 0
    let j = 0
    while (i < x.length || j < y.length) {
      if (i < x.length && j < y.length && x[i] === y[j]) {
        lines.push({ mark: " ", text: x[i], old: start + i + 1 })
        i += 1
        j += 1
      } else if (j < y.length && (i === x.length || table[i][j + 1] >= table[i + 1][j])) {
        lines.push({ mark: "+", text: y[j] })
        j += 1
      } else {
        lines.push({ mark: "-", text: x[i], old: start + i + 1 })
        i += 1
      }
    }
    let last = -10
    lines.forEach((line, index) => {
      if (line.mark === " ") return
      const near = lines.slice(Math.max(0, index - 2), index).filter((item) => item.mark === " ")
      if (index - last > 3) {
        const first = lines.slice(Math.max(0, index - 2), index + 1).find((item) => item.old)
        out.push(`@@ line ${first?.old ?? start + 1} @@`)
        for (const item of near) out.push(` ${item.text}`)
      }
      out.push(`${line.mark}${line.text}`)
      last = index
    })
    return out.join("\n")
  }
  out.push(`@@ line ${start + 1} @@`)
  for (const line of x) out.push(`-${line}`)
  for (const line of y) out.push(`+${line}`)
  return out.join("\n")
}

function applyEdits(text, edits) {
  const unique = new Map()
  for (const edit of edits) if (!unique.has(`${edit.start}:${edit.end}`)) unique.set(`${edit.start}:${edit.end}`, edit)
  const sorted = [...unique.values()].sort((a, b) => b.start - a.start || b.end - a.end)
  let out = text
  let floor = Infinity
  for (const edit of sorted) {
    // Two edits over one range: the outer one waits for the next pass (they never overlap by design).
    if (edit.end > floor) continue
    out = out.slice(0, edit.start) + edit.text + out.slice(edit.end)
    floor = edit.start
  }
  return out
}

/** Transforms one source text. Returns { text, report, parseError }. */
export function transformSource(ts, text, fileName, options) {
  const report = []
  const rel = fileName
  const posix = rel.replace(/\\/g, "/")
  const lineOf = (source, pos) => source.getLineAndCharacterOfPosition(pos).line + 1
  const textLines = text.split("\n")
  const textReport = (pattern, step) => {
    textLines.forEach((line, index) => {
      if (pattern.test(line)) report.push({ file: rel, line: index + 1, step })
    })
  }

  if (STYLES.test(fileName)) {
    textReport(/\[data-state[=\]]/, "[data-state=…] in CSS: write the migrated part's attribute instead ([data-open], [data-closed], [data-checked], [data-unchecked], [data-indeterminate], [data-active], [data-popup-open] on a trigger, [data-selected] on a Select item)")
    textReport(/data-scroll-locked|--removed-body-scroll-bar-size/, "Radix's scroll lock is gone (data-scroll-locked, --removed-body-scroll-bar-size): Base UI locks the scroll itself; delete this or point it at the dialog's own state")
    return { text, report, parseError: null }
  }

  const kind = /\.tsx$/.test(fileName) ? ts.ScriptKind.TSX : /\.ts$/.test(fileName) ? ts.ScriptKind.TS : /\.(jsx|js)$/.test(fileName) ? ts.ScriptKind.JSX : ts.ScriptKind.JS
  const parse = (source) => ts.createSourceFile(fileName, source, ts.ScriptTarget.Latest, true, kind)
  let sf = parse(text)
  const diagnostics = sf.parseDiagnostics ?? []
  if (diagnostics.length > 0) {
    const first = diagnostics[0]
    const message = ts.flattenDiagnosticMessageText(first.messageText, "\n")
    return { text, report, parseError: `${rel}:${first.start === undefined ? 1 : lineOf(sf, first.start)}: ${message}` }
  }

  if (TESTS.test(posix)) textReport(/data-state/, "data-state in a test: if it reads a migrated part, read its new attribute (data-checked, data-unchecked, data-indeterminate, data-active, data-open, data-closed, data-popup-open on a trigger, or data-selected on a Select item)")
  textReport(/data-scroll-locked|--removed-body-scroll-bar-size/, "Radix's scroll lock is gone (data-scroll-locked, --removed-body-scroll-bar-size): Base UI locks the scroll itself; delete this or point it at the dialog's own state")
  textReport(/(group|peer)-data-\[state=/, "group-data-[state=…] or peer-data-[state=…]: the codemod does not follow it to the part; if that part migrated, write group-data-[checked]: (or its new attribute) by hand")

  // data-state read in a string outside a test (a selector a page's key handler or a query reads):
  // reported on every line that no other step names (fix list item 11). A test file's lines are
  // reported above already.
  const stateStrings = []
  if (!TESTS.test(posix)) {
    const findStrings = (node) => {
      if ((ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node) || ts.isTemplateHead(node) || ts.isTemplateMiddle(node) || ts.isTemplateTail(node)) && /data-state\b/.test(node.text)) {
        if (!ts.isImportDeclaration(node.parent) && !ts.isExportDeclaration(node.parent)) stateStrings.push(lineOf(sf, node.getStart(sf)))
      }
      ts.forEachChild(node, findStrings)
    }
    findStrings(sf)
  }

  // The names this file imports from the ui folder, the table's and the others'.
  const imports = (source) => {
    const map = new Map()
    for (const statement of source.statements) {
      if (!ts.isImportDeclaration(statement) || !ts.isStringLiteral(statement.moduleSpecifier)) continue
      const specifier = statement.moduleSpecifier.text
      const item = itemOf(specifier, options)
      const bindings = statement.importClause?.namedBindings
      if (!bindings || !ts.isNamedImports(bindings)) continue
      for (const element of bindings.elements) {
        const exported = (element.propertyName ?? element.name).text
        const local = element.name.text
        const kindOf = item ? V5_TABLE[item]?.[exported] : undefined
        map.set(local, { specifier, item, exported, kind: kindOf ?? null })
      }
    }
    return map
  }

  const tagName = (node) => (ts.isJsxElement(node) ? node.openingElement.tagName : node.tagName)
  const attributesOf = (node) => (ts.isJsxElement(node) ? node.openingElement.attributes : node.attributes).properties
  const attribute = (node, name) => attributesOf(node).find((item) => ts.isJsxAttribute(item) && item.name.getText() === name)
  const isElement = (node) => ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node)
  const meaningful = (node) => (ts.isJsxElement(node) ? node.children.filter((child) => !(ts.isJsxText(child) && child.containsOnlyTriviaWhiteSpaces)) : [])
  const unwrap = (expression) => {
    let node = expression
    while (node && ts.isParenthesizedExpression(node)) node = node.expression
    return node
  }

  /** "static" for asChild or asChild={true}; "dynamic" for any other value; null without it. */
  const asChildOf = (node) => {
    const attr = attribute(node, "asChild")
    if (!attr) return null
    if (!attr.initializer) return "static"
    if (ts.isJsxExpression(attr.initializer) && attr.initializer.expression?.kind === ts.SyntaxKind.TrueKeyword) return "static"
    return "dynamic"
  }

  /** The one element or expression an asChild hands its props to, or why it cannot be rewritten. */
  const childOf = (node) => {
    const children = meaningful(node)
    if (children.length !== 1) return { why: children.length === 0 ? "no child" : "several children" }
    const [child] = children
    if (isElement(child)) return { child }
    if (ts.isJsxExpression(child)) {
      const expression = unwrap(child.expression)
      if (!expression) return { why: "a comment as its child" }
      if (ts.isConditionalExpression(expression) || (ts.isBinaryExpression(expression) && [ts.SyntaxKind.AmpersandAmpersandToken, ts.SyntaxKind.BarBarToken, ts.SyntaxKind.QuestionQuestionToken].includes(expression.operatorToken.kind))) return { why: "a conditional child" }
      return { child, expression: child.expression }
    }
    return { why: ts.isJsxFragment(child) ? "a fragment as its child" : "text as its child" }
  }

  /** The link's tag when the element is a link, or hands a link on through render or a static asChild; else null. */
  const linkIn = (node, names) => {
    const tag = tagName(node).getText()
    if (tag === "a" || attribute(node, "href") || LINKS.has(names.get(tag)?.exported ?? tag.split(".").pop())) return tag
    const render = attribute(node, "render")?.initializer
    const inner = render && ts.isJsxExpression(render) ? unwrap(render.expression) : null
    if (inner && isElement(inner)) return linkIn(inner, names)
    if (asChildOf(node) !== "static") return null
    const { child } = childOf(node)
    return child && isElement(child) ? linkIn(child, names) : null
  }
  /** On a part in BUTTON_ROLE, the link its asChild hands it (left as it was and reported), or null. */
  const linkKept = (node, entry, names) => {
    if (!entry?.kind || !BUTTON_ROLE.has(entry.exported)) return null
    const { child } = childOf(node)
    return child && isElement(child) ? linkIn(child, names) : null
  }

  const nativeButtonTag = (node, names) => {
    const tag = tagName(node).getText()
    if (tag === "button") return true
    const entry = names.get(tag)
    if (entry && ((entry.item === "button" && entry.exported === "Button") || (entry.item === "icon-button" && entry.exported === "IconButton"))) return true
    return !entry && (tag === "Button" || tag === "IconButton")
  }

  // Pass A: the reports, rewrite 6, rewrite 7 and keepMounted, all on the text as it came.
  const names = imports(sf)
  const edits = []
  const classEdits = (node, trigger, selectItem = false) => {
    const attr = attribute(node, "className")
    if (!attr?.initializer) return
    const literals = []
    const init = attr.initializer
    if (ts.isStringLiteral(init)) literals.push(init)
    else if (ts.isJsxExpression(init) && init.expression) {
      const expression = unwrap(init.expression)
      if (ts.isStringLiteral(expression) || ts.isNoSubstitutionTemplateLiteral(expression)) literals.push(expression)
      else if (ts.isCallExpression(expression) && ts.isIdentifier(expression.expression) && expression.expression.text === "cn") {
        for (const arg of expression.arguments) if (ts.isStringLiteral(arg) || ts.isNoSubstitutionTemplateLiteral(arg)) literals.push(arg)
      }
    }
    for (const literal of literals) {
      const start = literal.getStart(sf) + 1
      const end = literal.end - 1
      const value = text.slice(start, end)
      const mapped = mapStateClasses(value, trigger, selectItem)
      if (mapped !== value) edits.push({ start, end, text: mapped })
      if (/data-state|\[state=/.test(mapped.replace(/(group|peer)-data-\[state=[^\]]*\]/g, ""))) {
        report.push({ file: rel, line: lineOf(sf, literal.getStart(sf)), step: `a data-state selector on ${tagName(node).getText()} the codemod cannot map: write the part's new attribute by hand` })
      }
    }
  }

  const selectReport = (node) => {
    if (attribute(node, "items")) return
    let blocked = null
    const visit = (child) => {
      if (blocked) return
      if (isElement(child)) {
        const entry = names.get(tagName(child).getText())
        if (entry?.item === "select") {
          if (["SelectContent", "SelectGroup", "Select"].includes(entry.exported) && ts.isJsxElement(child)) child.children.forEach(visit)
          return
        }
        blocked = child
        return
      }
      if (ts.isJsxFragment(child)) return child.children.forEach(visit)
      if (ts.isJsxText(child)) return
      if (ts.isJsxExpression(child)) {
        if (!child.expression) return
        const found = []
        const find = (inner) => {
          if (isElement(inner) || ts.isJsxFragment(inner)) {
            found.push(inner)
            return
          }
          ts.forEachChild(inner, find)
        }
        find(child.expression)
        if (found.length === 0) blocked = child
        found.forEach(visit)
      }
    }
    if (ts.isJsxElement(node)) node.children.forEach(visit)
    if (blocked) {
      const what = isElement(blocked) ? `<${tagName(blocked).getText()}>` : `{${blocked.expression?.getText(sf) ?? ""}}`
      report.push({ file: rel, line: lineOf(sf, node.getStart(sf)), step: `a Select whose items it cannot see (${what}, line ${lineOf(sf, blocked.getStart(sf))}): pass items={[{ value, label }]} to Select so its trigger shows the chosen label` })
    }
  }

  const visitA = (node) => {
    if (isElement(node)) {
      const tag = tagName(node).getText()
      const entry = names.get(tag)
      const own = entry?.kind ?? null
      const asChild = asChildOf(node)
      const line = lineOf(sf, node.getStart(sf))

      const selectItem = entry?.item === "select" && entry.exported === "SelectItem"
      // A link in a Close or a trigger keeps its asChild, and its element is left as it came.
      const link = asChild === "static" ? linkKept(node, entry, names) : null
      if (own && BASE_UI.has(own)) classEdits(node, TRIGGERS.has(own), selectItem)
      if (asChild === "static" && own && BASE_UI.has(own) && TAKES_RENDER.has(own) && !link) {
        const { child } = childOf(node)
        if (child && isElement(child)) classEdits(child, TRIGGERS.has(own), selectItem)
      }

      if (asChild && !own) {
        const stock = entry?.item && STOCK[entry.item]
        const from = entry ? ` from "${entry.specifier}"` : ""
        report.push({ file: rel, line, step: stock ? `asChild on ${tag}${from}: not a registry part yet; it moves to render when ${entry.item} moves to the registry's ${stock}` : `asChild on ${tag}${from}: not a part of this registry; leave it or move it by hand` })
      } else if (asChild && own && !TAKES_RENDER.has(own)) {
        report.push({ file: rel, line, step: `asChild on ${tag}: ${own === "root" ? "a root renders no element of its own" : "it never took asChild"}; move the element out by hand` })
      } else if (asChild === "dynamic") {
        report.push({ file: rel, line, step: `a dynamic asChild on ${tag}: write render={condition ? <Element /> : undefined} by hand` })
      } else if (asChild === "static") {
        const { why, child, expression } = childOf(node)
        if (why) report.push({ file: rel, line, step: `asChild on ${tag} with ${why}: choose the element for render={…} by hand` })
        // Base UI gives a non-button Close or trigger role="button" (Δ-239: examples/operations-queue.tsx's
        // phone nav). Left as it was, the asChild fails the type check, so it cannot be missed.
        else if (link) {
          const root = entry.exported.replace(/(Trigger|Close)$/, "")
          const close = entry.exported.endsWith("Close")
          report.push({ file: rel, line, step: `asChild on ${tag} around a link (<${link}>): render would turn the link into a button (role="button"), so it is left as it was; move it by hand: a controlled ${root} (open and onOpenChange) whose ${close ? "links close it" : "link opens it"} in onClick, with no ${tag} around ${close ? "them, as examples/operations-queue.tsx does" : "it, the way examples/operations-queue.tsx controls its Sheet"}` })
        } else if (expression && NATIVE_BUTTON.has(own) && !attribute(node, "nativeButton")) report.push({ file: rel, line, step: `render on ${tag} is an expression: add nativeButton={false} if it does not render a <button>; if it renders a link on a Dialog or Sheet trigger or close, do not: the link would become role="button"; use a controlled Dialog or Sheet whose links close it in onClick instead` })
        // Rule 3 keeps the expression whole, its children too, and an element's own children win over
        // the part's under render: a Badge's icon, a Button's spinner, a NavItem's icon and count
        // would be dropped (slice 5, Δ-239). Found on this repository's DueDate.
        else if (expression && own === "slot" && OWN_CONTENT.has(entry.exported)) report.push({ file: rel, line, step: `render on ${tag} is an expression: if that element has children of its own, move them inside ${tag} (render={<a … />}>{children}</${tag}>), or ${tag}'s own icon, spinner or count is replaced by them` })
        void child
      }

      if (own && entry && OVERLAY_ITEMS.has(entry.item)) {
        for (const [prop, step] of Object.entries(REMOVED)) {
          const attr = attribute(node, prop)
          if (attr) report.push({ file: rel, line: lineOf(sf, attr.getStart(sf)), step: `${prop} on ${tag}: ${step}` })
        }
      }
      if (entry?.item === "tabs" && entry.exported === "TabsContent") {
        const attr = attribute(node, "forceMount")
        if (attr) edits.push({ start: attr.name.getStart(sf), end: attr.name.end, text: "keepMounted" })
      }
      if (entry?.item === "slider" && entry.exported === "Slider") {
        const commit = attribute(node, "onValueCommit")
        if (commit) report.push({ file: rel, line: lineOf(sf, commit.getStart(sf)), step: "onValueCommit on Slider: rename it onValueCommitted (still an array; Base UI's details come second)" })
        const inverted = attribute(node, "inverted")
        if (inverted) report.push({ file: rel, line: lineOf(sf, inverted.getStart(sf)), step: "inverted on Slider is gone: reverse the values (max - value) where you read and write them" })
      }
      if (entry?.item === "select" && entry.exported === "Select") selectReport(node)
      if (entry?.item === "responsive-collection" && entry.exported === "ResponsiveCollection" && !attribute(node, "mount")) {
        const name = tagName(node)
        edits.push({ start: name.end, end: name.end, text: ' mount="both"' })
      }
    }
    ts.forEachChild(node, visitA)
  }
  visitA(sf)
  let out = applyEdits(text, edits)

  // Pass B: rewrites 1 to 5, the innermost asChild first, parsed again after each round.
  for (let round = 0; round < 50; round += 1) {
    sf = parse(out)
    const local = imports(sf)
    const candidates = []
    const find = (node) => {
      if (isElement(node)) {
        const entry = local.get(tagName(node).getText())
        if (entry?.kind && TAKES_RENDER.has(entry.kind) && asChildOf(node) === "static" && !childOf(node).why && !linkKept(node, entry, local)) candidates.push({ node, entry })
      }
      ts.forEachChild(node, find)
    }
    find(sf)
    const innermost = candidates.filter(({ node }) => !candidates.some((other) => other.node !== node && other.node.getStart(sf) >= node.getStart(sf) && other.node.end <= node.end))
    if (innermost.length === 0) break
    const roundEdits = innermost.map(({ node, entry }) => {
      const open = node.openingElement
      const attr = attribute(node, "asChild")
      const head = out.slice(open.getStart(sf), attr.getFullStart()) + out.slice(attr.end, open.attributes.end)
      const tail = out.slice(open.attributes.end, open.end)
      const selfTail = tail.trim() === ">" && tail.length === 1 ? " />" : tail.replace(/>$/, "/>")
      const { child, expression } = childOf(node)
      const native = NATIVE_BUTTON.has(entry.kind) && !attribute(node, "nativeButton") && !expression && !nativeButtonTag(child, local) ? " nativeButton={false}" : ""
      let replacement
      if (expression) {
        replacement = `${head}${native} render={${out.slice(expression.getStart(sf), expression.end)}}${selfTail}`
      } else if (ts.isJsxSelfClosingElement(child)) {
        replacement = `${head}${native} render={${out.slice(child.getStart(sf), child.end)}}${selfTail}`
      } else {
        const inner = child.openingElement
        const element = `${out.slice(inner.getStart(sf), inner.attributes.end)} />`
        // The children keep their text; the line before the part's closing tag takes its indent.
        const closingIndent = out.slice(0, node.closingElement.getStart(sf)).match(/\n[ \t]*$/)?.[0] ?? ""
        const kids = out.slice(inner.end, child.closingElement.getStart(sf)).replace(/\n[ \t]*$/, closingIndent)
        replacement = kids.trim() === "" ? `${head}${native} render={${element}}${selfTail}` : `${head}${native} render={${element}}${tail}${kids}${out.slice(node.closingElement.getStart(sf), node.closingElement.end)}`
      }
      return { start: node.getStart(sf), end: node.end, text: replacement }
    })
    out = applyEdits(out, roundEdits)
  }

  for (const line of new Set(stateStrings)) {
    if (report.some((entry) => entry.file === rel && entry.line === line)) continue
    report.push({
      file: rel,
      line,
      step: 'data-state in a string (a selector): if it reads a migrated part, read its new attribute. A closed Select keeps its list box mounted and hidden, so :not([data-state="closed"]) becomes :not([hidden]) or [data-open]; a tab\'s [data-state="active"] becomes [data-active]; a box\'s [data-state="checked"] becomes [data-checked]',
    })
  }
  report.sort((a, b) => a.line - b.line)

  return { text: out, report, parseError: null }
}

/** Runs the codemod. Returns { changed, report, errors, diffs }. */
export function run({ paths, write = false, ui = "@/components/ui", includeUi = false, cwd = process.cwd() }) {
  const roots = [projectRoot(paths[0] ? path.resolve(cwd, paths[0]) : cwd), cwd]
  const ts = loadTypeScript(roots)
  const options = { ui, includeUi, uiFolder: uiFolder(ui) }
  const files = []
  for (const target of paths) walk(path.resolve(cwd, target), options, files)
  const changed = []
  const report = []
  const errors = []
  const diffs = []
  for (const file of files) {
    const rel = path.relative(cwd, file).replace(/\\/g, "/")
    const text = fs.readFileSync(file, "utf8")
    const result = transformSource(ts, text, rel, options)
    if (result.parseError) {
      errors.push(result.parseError)
      continue
    }
    report.push(...result.report)
    if (result.text !== text) {
      changed.push(rel)
      diffs.push(lineDiff(text, result.text, rel))
      if (write) fs.writeFileSync(file, result.text)
    }
  }
  report.sort((a, b) => (a.file < b.file ? -1 : a.file > b.file ? 1 : a.line - b.line))
  return { changed, report, errors, diffs, files: files.length }
}

function main(argv) {
  const args = { paths: [], write: false, ui: "@/components/ui", includeUi: false, report: null }
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index]
    if (arg === "--write") args.write = true
    else if (arg === "--include-ui") args.includeUi = true
    else if (arg === "--ui") args.ui = argv[++index]
    else if (arg.startsWith("--ui=")) args.ui = arg.slice(5)
    else if (arg === "--report") args.report = argv[++index]
    else if (arg.startsWith("--report=")) args.report = arg.slice(9)
    else if (arg === "--help" || arg === "-h") {
      console.log("node scripts/codemod-v5.mjs [--write] [--ui @/components/ui] [--include-ui] [--report file] <paths…>")
      return 0
    } else args.paths.push(arg)
  }
  if (args.paths.length === 0) {
    console.error("codemod-v5: name the files or folders to convert, e.g. node scripts/codemod-v5.mjs src")
    return 2
  }
  const result = run(args)
  if (!args.write) for (const diff of result.diffs) console.log(`${diff}\n`)
  const lines = result.report.map((entry) => `${entry.file}:${entry.line}: ${entry.step}`)
  console.log(`codemod-v5: ${result.files} files read, ${result.changed.length} ${args.write ? "changed" : "would change (a dry run: run again with --write)"}`)
  for (const file of result.changed) console.log(`  ${args.write ? "changed" : "would change"} ${file}`)
  if (lines.length) {
    console.log(`\nBy hand (${lines.length}):`)
    for (const line of lines) console.log(`  ${line}`)
  }
  for (const error of result.errors) console.error(`codemod-v5: cannot parse ${error}`)
  if (args.report) {
    const body = [`# codemod-v5 report`, ``, `${result.changed.length} files ${args.write ? "changed" : "would change"}; ${lines.length} hand edits; ${result.errors.length} files not parsed.`, ``, ...result.changed.map((file) => `- ${args.write ? "changed" : "would change"} ${file}`), ``, `## By hand`, ``, ...lines.map((line) => `- ${line}`), ...(result.errors.length ? [``, `## Not parsed`, ``, ...result.errors.map((error) => `- ${error}`)] : []), ``].join("\n")
    fs.writeFileSync(path.resolve(args.report), body)
  }
  return result.errors.length ? 2 : 0
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  process.exitCode = main(process.argv.slice(2))
}
