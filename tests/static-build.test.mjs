import assert from "node:assert/strict"
import { execFileSync, spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import test from "node:test"
import { fileURLToPath } from "node:url"
import { JSDOM } from "jsdom"

// dist/ud-static.js, the static parts' one script (wave 2, W2-25 to W2-31, D-83): built from
// js/static/*.ts and the React twins' cores, a sibling of dist/ud-gallery.js (D-54). The generators'
// Python helpers (py/udstatic, copied to dist/py/udstatic) write the same markup.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const built = fs.readFileSync(path.join(root, "dist/ud-static.js"), "utf8")
const cases = JSON.parse(fs.readFileSync(path.join(root, "py/tests/cases.json"), "utf8")).cases

// Wave 2 open issue 6: dist/ud-static.min.js, the same code minified, with its source map, built by
// the same script beside the readable file, which stays as it was.
const minified = fs.readFileSync(path.join(root, "dist/ud-static.min.js"), "utf8")
const minifiedMap = fs.readFileSync(path.join(root, "dist/ud-static.min.js.map"), "utf8")

test("dist/ud-static.js, dist/ud-static.min.js and its map are the build of their sources", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ud-static-"))
  try {
    execFileSync(process.execPath, ["scripts/build-static.mjs", dir], { cwd: root, stdio: "pipe" })
    assert.equal(fs.readFileSync(path.join(dir, "ud-static.js"), "utf8"), built, "dist/ud-static.js is stale; run npm run build")
    assert.equal(fs.readFileSync(path.join(dir, "ud-static.min.js"), "utf8"), minified, "dist/ud-static.min.js is stale; run npm run build")
    assert.equal(fs.readFileSync(path.join(dir, "ud-static.min.js.map"), "utf8"), minifiedMap, "dist/ud-static.min.js.map is stale, or depends on where it is built")
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
})

test("the minified copy: one banner line, a third of the size, es2019, and a source map that names and holds the sources", () => {
  const lines = minified.split("\n").filter(Boolean)
  assert.match(lines[0], /^\/\* UDesign static parts, minified: .*ud-static\.js.* Do not edit\. \*\/$/, "the banner says what it is and where its documentation is")
  assert.equal(lines.at(-1), "//# sourceMappingURL=ud-static.min.js.map")
  assert.ok(lines.length <= 3, "minified: the banner, the code, the map's address")
  assert.ok(minified.length < built.length / 2, `minified: ${minified.length} bytes against ${built.length}`)
  assert.doesNotMatch(minified, /\?\?|\?\./, "lowered to es2019: no ?? and no ?.")
  assert.doesNotMatch(minified, /from\s*["']react|require\(["']react|React\.createElement|jsx-runtime/, "no React")
  assert.doesNotMatch(minified, /new Swiper|fetch\(|XMLHttpRequest/, "no Swiper and no network")
  const map = JSON.parse(minifiedMap)
  assert.equal(map.version, 3)
  assert.equal(map.file, "ud-static.min.js")
  assert.ok(map.sources.includes("js/static/index.ts"), "sources named from the repository root")
  assert.ok(map.sources.includes("registry/new-york/ui/undo-core.ts"), "the shared cores are in it")
  assert.ok(map.sources.every((source) => !source.startsWith("..") && !path.isAbsolute(source)), "no path outside the repository, none of this machine's")
  assert.equal(map.sourcesContent.length, map.sources.length, "each source's text, so a copied map still shows the code")
  map.sources.forEach((source, i) => assert.equal(map.sourcesContent[i].replace(/\r\n/g, "\n"), fs.readFileSync(path.join(root, source), "utf8").replace(/\r\n/g, "\n"), source))
  assert.match(map.mappings, /^;/, "the banner line maps to nothing, so the code's lines map where they are")
})

test("one readable file: the banner, no React, no Swiper, no network, and the gallery stays its own file", () => {
  assert.ok(built.startsWith("/* UDesign static parts"), "the banner is the source's opening comment")
  assert.match(built, /Do not edit\./)
  assert.doesNotMatch(built, /from\s*["']react|require\(["']react|React\.createElement|jsx-runtime/, "no React in the static script")
  assert.doesNotMatch(built, /new Swiper|fetch\(|XMLHttpRequest/, "no Swiper and no network")
  assert.doesNotMatch(built, /\?\?|\?\./, "lowered to es2019: no ?? and no ?.")
  assert.ok(built.split("\n").length > 500, "readable, not minified")
  assert.ok(fs.existsSync(path.join(root, "dist/ud-gallery.js")), "dist/ud-gallery.js stays separate")
  assert.doesNotMatch(built, /udGallery/)
})

test("the package's build line builds it, and the build copies the Python helpers", () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"))
  assert.match(pkg.scripts.build, /node scripts\/build-static\.mjs/)
  assert.match(pkg.scripts["test:contracts"], /tests\/static-build\.test\.mjs/)
  const out = path.join(root, "dist/py/udstatic")
  for (const name of fs.readdirSync(path.join(root, "py/udstatic")).filter((file) => file.endsWith(".py"))) {
    assert.equal(fs.readFileSync(path.join(out, name), "utf8"), fs.readFileSync(path.join(root, "py/udstatic", name), "utf8"), `dist/py/udstatic/${name} is stale; run npm run build`)
  }
  assert.ok(!fs.existsSync(path.join(out, "__pycache__")), "no bytecode in the copy")
})

// A page with the script. jsdom has no showModal and no popover: the dialog gets a small stand-in
// (the browser's own is checked in tests/e2e/static-catalog.spec.ts), and the toasts take the list
// fallback a browser without popover takes.
function page(body, { lang = "fr-CA", platform, clipboard, script = built } = {}) {
  const dom = new JSDOM(`<!doctype html><html lang="${lang}"><body>${body}</body></html>`, { runScripts: "outside-only", url: "https://example.test/", pretendToBeVisual: true })
  const { window } = dom
  const proto = window.HTMLDialogElement.prototype
  proto.showModal = function showModal() {
    this.open = true
  }
  proto.close = function close(value) {
    if (!this.open) return
    if (value !== undefined) this.returnValue = value
    this.open = false
    this.dispatchEvent(new window.Event("close"))
  }
  if (!("returnValue" in proto)) Object.defineProperty(proto, "returnValue", { value: "", writable: true })
  if (platform) Object.defineProperty(window.navigator, "platform", { value: platform })
  if (clipboard !== undefined) Object.defineProperty(window.navigator, "clipboard", { value: clipboard })
  window.eval(script)
  // jsdom fires DOMContentLoaded after this returns, and the script mounts then; the tests run at
  // once, so they mount now (a part mounts once, so the later mount changes nothing).
  window.udStatic.mount(window.document)
  return window
}

const tick = (window, ms = 0) => new Promise((resolve) => window.setTimeout(resolve, ms))
const key = (window, target, k, extra = {}) => target.dispatchEvent(new window.KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true, ...extra }))

test("mounts the page's parts on DOMContentLoaded by itself", async () => {
  const dom = new JSDOM(`<!doctype html><html lang="fr"><body><input class="ud-checkbox" type="checkbox" data-indeterminate="true" aria-label="Tout"></body></html>`, { runScripts: "outside-only", url: "https://example.test/" })
  assert.equal(dom.window.document.readyState, "loading")
  dom.window.eval(built)
  assert.equal(dom.window.document.querySelector(".ud-checkbox").indeterminate, false, "not before the page is parsed")
  await new Promise((resolve) => dom.window.document.addEventListener("DOMContentLoaded", resolve))
  await tick(dom.window)
  assert.equal(dom.window.document.querySelector(".ud-checkbox").indeterminate, true)
  assert.ok(dom.window.document.querySelector(".ud-toast-region[role=status]"), "a page with no region gets one at mount")
})

test("exposes udStatic with mount, open, close, toast, undo, redo and markup for every part", () => {
  const window = page("")
  const api = window.udStatic
  for (const name of ["mount", "open", "close", "toast", "undo", "redo"]) assert.equal(typeof api[name], "function", name)
  assert.deepEqual(Object.keys(api.markup).sort(), ["appearance", "breadcrumbs", "checkbox", "choiceGroup", "codeBlock", "confirm", "copyButton", "descriptionList", "dialog", "filterAdd", "filterBar", "filterChip", "kbd", "listRow", "metricCard", "metricGroup", "pagination", "productTile", "sheet", "swatchPicker", "toastRegion"])
  for (const name of ["message", "success", "info", "warning", "error", "undo", "dismiss"]) assert.equal(typeof api.toast[name], "function", `toast.${name}`)
})

/** An API's shape: each key with its type, functions' own keys too (toast.success), down to the leaves. */
function shape(value, depth = 0) {
  if (value === null || (typeof value !== "object" && typeof value !== "function") || depth > 3) return typeof value
  const keys = Object.keys(value).sort()
  return { type: typeof value, keys: Object.fromEntries(keys.map((key) => [key, shape(value[key], depth + 1)])) }
}

test("ud-static.min.js exposes the same udStatic as ud-static.js: the same API, the same markup, the same behaviour", async () => {
  const readable = page("")
  const small = page("", { script: minified })
  assert.deepEqual(shape(small.udStatic), shape(readable.udStatic), "the same keys, each the same kind")
  for (const name of ["mount", "open", "close", "toast", "undo"]) assert.equal(typeof small.udStatic[name], "function", name)
  // Every part's markup, byte for byte, for each shared case (py/tests/cases.json).
  cases.forEach((item, i) => assert.equal(small.udStatic.markup[item.js](item.options), readable.udStatic.markup[item.js](item.options), `case ${i}: markup.${item.js}`))
  // It mounts and runs the parts as the readable file does.
  const body = `<input class="ud-checkbox" type="checkbox" data-indeterminate="true" aria-label="Tout">${window_region()}`
  for (const window of [page(body), page(body, { script: minified })]) {
    assert.equal(window.document.querySelector(".ud-checkbox").indeterminate, true)
    const undone = []
    window.udStatic.toast.undo("Commande archivée", () => undone.push("archive"))
    const action = window.document.querySelector(".ud-toast .ud-toast-action")
    assert.equal(action.firstChild.textContent, "Annuler")
    action.click()
    await tick(window, 5)
    assert.deepEqual(undone, ["archive"])
  }
})

test("the Python helpers write the same bytes as udStatic.markup for every shared case", (t) => {
  const python = ["python", "python3", "py"].find((cmd) => spawnSync(cmd, ["--version"], { encoding: "utf8" }).status === 0)
  if (!python) {
    t.skip("Python is not installed: the byte comparison of py/udstatic needs it (py/tests runs alone too)")
    return
  }
  const run = spawnSync(python, ["-B", "py/tests/render_cases.py"], { cwd: root, encoding: "utf8" })
  assert.equal(run.status, 0, run.stderr)
  const fromPython = JSON.parse(run.stdout)
  const window = page("")
  assert.equal(fromPython.length, cases.length)
  cases.forEach((item, i) => {
    const fromScript = window.udStatic.markup[item.js](item.options)
    assert.equal(fromPython[i], fromScript, `case ${i}: ${item.py} and markup.${item.js} differ`)
  })
  assert.deepEqual([...new Set(cases.map((item) => item.js))].sort(), Object.keys(window.udStatic.markup).sort(), "every part has a shared case")
})

test("ChoiceGroup: one Tab stop, the arrows, Home and End choose, the keys stop at the group, and a change event", () => {
  const window = page("<form></form>")
  const doc = window.document
  doc.querySelector("form").innerHTML = window.udStatic.markup.choiceGroup({ choices: [{ value: "S", label: "S" }, { value: "M", label: "M" }, { value: "L", label: "L", disabled: true }, { value: "XL", label: "XL" }], value: "M", label: "Taille", name: "taille" })
  window.udStatic.mount(doc)
  const radios = [...doc.querySelectorAll('[role="radio"]')]
  assert.deepEqual(radios.map((radio) => radio.tabIndex), [-1, 0, -1, -1], "the chosen choice is the one Tab stop")
  const seen = []
  doc.addEventListener("keydown", (event) => seen.push(event.key))
  const changes = []
  doc.querySelector(".ud-choice-group").addEventListener("change", (event) => changes.push(event.detail.value))
  radios[1].focus()
  key(window, radios[1], "ArrowRight")
  assert.equal(doc.activeElement, radios[3], "the arrow skips the choice that cannot be had")
  assert.equal(radios[3].getAttribute("aria-checked"), "true")
  key(window, radios[3], "ArrowRight")
  assert.equal(doc.activeElement, radios[0], "and wraps")
  key(window, radios[0], "End")
  assert.equal(doc.activeElement, radios[3])
  key(window, radios[3], "Home")
  assert.equal(doc.activeElement, radios[0])
  assert.deepEqual(seen, [], "a listener on the page, such as a gallery's, never sees the keys")
  assert.deepEqual(changes, ["XL", "S", "XL", "S"])
  assert.equal(doc.querySelector('input[type="hidden"][name="taille"]').value, "S", "the hidden input posts the value")
  key(window, radios[0], "ArrowRight", { shiftKey: true })
  assert.deepEqual(seen, ["ArrowRight"], "a key held with a modifier goes on to the page")
  radios[1].click()
  assert.equal(radios[1].getAttribute("aria-checked"), "true")
  assert.deepEqual(radios.map((radio) => radio.tabIndex), [-1, 0, -1, -1])
  assert.equal(radios[2].getAttribute("aria-label"), "L, indisponible")
})

test("ChoiceGroup written by hand: the script works out the columns, the one stop and the unavailable words", () => {
  const window = page(`<div class="ud-choice-group" data-variant="button"><div class="ud-choice-group-items" role="radiogroup" data-slot="choice-group-items" data-variant="button" aria-label="Taille"><button class="ud-choice" type="button" role="radio" aria-checked="false">S</button><button class="ud-choice" type="button" role="radio" aria-checked="false" data-unavailable="true" disabled>M</button><button class="ud-choice" type="button" role="radio" aria-checked="false">L</button></div></div>`, { lang: "en" })
  const doc = window.document
  const items = doc.querySelector(".ud-choice-group-items")
  assert.equal(items.style.getPropertyValue("--choice-columns-1"), "1")
  assert.equal(items.style.getPropertyValue("--choice-columns-4"), "3")
  assert.equal(doc.querySelector(".ud-choice-group").style.getPropertyValue("--choice-intrinsic"), "9.25rem")
  assert.deepEqual([...doc.querySelectorAll('[role="radio"]')].map((radio) => radio.getAttribute("tabindex")), ["0", "-1", "-1"])
  assert.equal(doc.querySelectorAll('[role="radio"]')[1].getAttribute("aria-label"), "M, unavailable")
})

test("Dialog: an opener opens it, data-ud-close closes it, the focus goes back, and a held dialog stays", () => {
  const window = page(`<button id="opener" type="button" data-ud-open="adresse">Changer</button>`)
  const doc = window.document
  doc.body.insertAdjacentHTML("beforeend", window.udStatic.markup.dialog({ id: "adresse", title: "Adresse", footer: '<button class="ud-btn ud-btn-outline" type="button" data-ud-close>Annuler</button>' }))
  window.udStatic.mount(doc.body)
  const dialog = doc.getElementById("adresse")
  const opener = doc.getElementById("opener")
  opener.focus()
  opener.click()
  assert.equal(dialog.open, true)
  assert.ok(dialog.querySelector(":scope > .ud-toast-slot[role=status]"), "the open dialog holds a toast slot")
  dialog.querySelector(".ud-dialog-footer [data-ud-close]").focus()
  dialog.setAttribute("data-ud-held", "")
  dialog.querySelector(".ud-dialog-close").click()
  assert.equal(dialog.open, true, "held while an action runs (D-40)")
  const cancel = new window.Event("cancel", { cancelable: true })
  dialog.dispatchEvent(cancel)
  assert.equal(cancel.defaultPrevented, true, "Escape is held too")
  dialog.removeAttribute("data-ud-held")
  let closed = 0
  doc.addEventListener("ud-closed", () => (closed += 1))
  dialog.querySelector(".ud-dialog-close").click()
  assert.equal(dialog.open, false)
  assert.equal(doc.activeElement, opener, "the focus goes back to the opener")
  assert.equal(closed, 1)
  assert.equal(window.udStatic.open("adresse"), true)
  assert.equal(window.udStatic.close("adresse"), true)
})

test("Dialog: a press on the backdrop closes a dialog, never a confirm", () => {
  const window = page("")
  const doc = window.document
  doc.body.insertAdjacentHTML("beforeend", window.udStatic.markup.dialog({ id: "a", title: "A" }) + window.udStatic.markup.confirm({ id: "c", title: "Supprimer 3 commandes" }))
  window.udStatic.mount(doc.body)
  const outside = (el) => el.dispatchEvent(new window.MouseEvent("click", { bubbles: true, clientX: 900, clientY: 5 }))
  window.udStatic.open("a")
  outside(doc.getElementById("a"))
  assert.equal(doc.getElementById("a").open, false)
  window.udStatic.open("c")
  outside(doc.getElementById("c"))
  assert.equal(doc.getElementById("c").open, true, "a confirm closes only by a button or Escape")
  doc.getElementById("c").dispatchEvent(new window.MouseEvent("click", { bubbles: true, clientX: 0, clientY: 0 }))
  assert.equal(doc.getElementById("c").open, true, "a keyboard click reports 0, 0: not the backdrop")
})

test("Confirm: waitUntil holds it with the confirm pending, it closes on success and shows the error inline on failure", async () => {
  const window = page("")
  const doc = window.document
  doc.body.insertAdjacentHTML("beforeend", window.udStatic.markup.confirm({ id: "c", title: "Supprimer 3 commandes", description: "Elles ne reviendront pas." }))
  window.udStatic.mount(doc.body)
  const dialog = doc.getElementById("c")
  assert.equal(dialog.getAttribute("role"), "alertdialog")
  const confirm = dialog.querySelector('[type="submit"]')
  assert.match(confirm.className, /ud-btn-destructive/)
  assert.equal(dialog.querySelector("[data-ud-close]").hasAttribute("autofocus"), true, "Cancel takes the focus")

  let fail
  dialog.addEventListener("ud-confirm", (event) => event.detail.waitUntil(new Promise((_, reject) => (fail = reject))), { once: true })
  window.udStatic.open("c")
  confirm.click()
  assert.equal(dialog.hasAttribute("data-ud-held"), true)
  assert.equal(confirm.getAttribute("aria-busy"), "true")
  assert.equal(window.udStatic.close("c"), false, "held while pending")
  fail(new Error("Le serveur ne répond pas."))
  await tick(window)
  assert.equal(dialog.open, true, "a refusal keeps it open")
  assert.equal(dialog.querySelector(".ud-dialog-error[role=alert] .ud-alert-title").textContent, "L'action a échoué")
  assert.equal(dialog.querySelector(".ud-dialog-error .ud-alert-description").textContent, "Le serveur ne répond pas.")
  assert.equal(dialog.querySelector(".ud-dialog-error").nextElementSibling.className, "ud-dialog-footer")

  let done
  dialog.addEventListener("ud-confirm", (event) => event.detail.waitUntil(new Promise((resolve) => (done = resolve))), { once: true })
  confirm.click()
  assert.equal(dialog.querySelector(".ud-dialog-error"), null, "a new try clears the error")
  done()
  await tick(window)
  assert.equal(dialog.open, false)
  assert.equal(dialog.returnValue, "confirm")
})

test("Toast: the region is in the page before the first toast, a toast shows its tone in words, an error stays", async () => {
  const window = page(window_region())
  const doc = window.document
  const region = doc.querySelector(".ud-toast-region")
  assert.equal(region.getAttribute("role"), "status")
  assert.equal(region.children.length, 0)
  window.udStatic.toast.success("Lien copié", { description: "Collez-le dans le courriel." })
  const toast = region.querySelector(".ud-toast")
  assert.equal(toast.querySelector(".ud-toast-title").textContent, "Lien copié")
  assert.equal(toast.querySelector(".ud-toast-icon").getAttribute("aria-label"), "Succès")
  assert.equal(toast.querySelector(".ud-toast-close").getAttribute("aria-label"), "Fermer")
  assert.equal(toast.hasAttribute("popover"), false, "no popover in this browser: the region is the list")
  window.udStatic.toast.error("Envoi impossible")
  assert.equal(region.querySelectorAll(".ud-toast").length, 2)
  for (let i = 0; i < 3; i += 1) window.udStatic.toast(`Note ${i}`)
  await tick(window, 5)
  assert.equal(region.querySelectorAll(".ud-toast").length, 3, "three at once: the oldest leave")
  window.udStatic.toast.dismiss()
  await tick(window, 5)
  assert.equal(region.querySelectorAll(".ud-toast").length, 0)
})

function window_region() {
  return '<div class="ud-toast-region" role="status" aria-label="Notifications"></div>'
}

// Wave 5 slice 4 (W5-24, W3-36, Δ-238): redo, the static twin of the Toaster's. toast.undo's redo
// makes a change redoable: Ctrl or Cmd+Shift+Z, or Ctrl+Y, outside a field, applies it again and says
// "Rétabli : <titre>"; a new change empties the redo stack; an entry with no redo is never redone.
test("Toast redo: Ctrl+Shift+Z and Ctrl+Y redo what was undone, never in a field, and a new change empties the redo", async () => {
  const window = page(window_region())
  const doc = window.document
  const log = []
  window.udStatic.toast.undo("Prix modifié", () => log.push("undo price"), { redo: () => log.push("redo price") })
  key(window, doc.body, "z", { ctrlKey: true })
  await tick(window, 5)
  assert.deepEqual(log, ["undo price"])
  assert.equal(window.udStatic.undoStack.canRedo, true)

  doc.body.insertAdjacentHTML("beforeend", '<input id="field">')
  key(window, doc.getElementById("field"), "z", { ctrlKey: true, shiftKey: true })
  await tick(window, 5)
  assert.deepEqual(log, ["undo price"], "Ctrl+Shift+Z in a field is the field's own")

  key(window, doc.body, "z", { ctrlKey: true, shiftKey: true })
  await tick(window, 5)
  assert.deepEqual(log, ["undo price", "redo price"])
  const said = [...doc.querySelectorAll(".ud-toast .ud-toast-title")].at(-1).textContent
  assert.equal(said, "Rétabli\u00a0: Prix modifié")
  assert.equal(window.udStatic.undoStack.canRedo, false)

  // Undone again, then redone with Ctrl+Y and udStatic.redo().
  key(window, doc.body, "z", { ctrlKey: true })
  await tick(window, 5)
  key(window, doc.body, "y", { ctrlKey: true })
  await tick(window, 5)
  assert.deepEqual(log, ["undo price", "redo price", "undo price", "redo price"])
  assert.equal(window.udStatic.undo(), true)
  await tick(window, 5)
  assert.equal(window.udStatic.redo(), true)
  await tick(window, 5)
  assert.equal(log.at(-1), "redo price")

  // A new change empties the redo stack; a change with no redo is never redone.
  window.udStatic.undo()
  await tick(window, 5)
  window.udStatic.toast.undo("Tâche déplacée", () => log.push("undo move"))
  assert.equal(window.udStatic.undoStack.canRedo, false)
  key(window, doc.body, "z", { ctrlKey: true })
  await tick(window, 5)
  assert.equal(window.udStatic.redo(), false)
  assert.equal(log.at(-1), "undo move")
})

test("Toast undo on a Mac: the action's title says ⌘Z (P-18)", () => {
  const window = page(window_region(), { platform: "MacIntel" })
  window.udStatic.toast.undo("Commande archivée", () => undefined)
  const action = window.document.querySelector(".ud-toast .ud-toast-action")
  assert.equal(action.getAttribute("title"), "⌘Z")
  assert.equal(action.querySelector(".ud-kbd"), null)
})

test("Toast undo: Annuler undoes, Ctrl+Z undoes after the toast closed, never in a field, and a hold sends its change when it ends", async () => {
  const window = page(window_region())
  const doc = window.document
  const undone = []
  window.udStatic.toast.undo("Commande archivée", () => undone.push("archive"))
  const toast = doc.querySelector(".ud-toast")
  const action = toast.querySelector(".ud-toast-action")
  assert.equal(action.firstChild.textContent, "Annuler")
  assert.equal(action.getAttribute("aria-keyshortcuts"), "Control+Z Meta+Z")
  // v5.2.0 (P-18): no keycaps on the action, which cost the toast's text its line; the shortcut is
  // heard (aria-keyshortcuts) and shown on hover (title), in the platform's words.
  assert.equal(action.querySelector(".ud-kbd-group, .ud-kbd"), null, "no keycaps on the action")
  assert.equal(action.getAttribute("title"), "Ctrl+Z")
  action.click()
  await tick(window, 5)
  assert.deepEqual(undone, ["archive"])
  assert.equal(doc.querySelector(".ud-toast .ud-toast-title").textContent, "Annulé")

  window.udStatic.toast.dismiss()
  window.udStatic.toast.undo("Tâche déplacée", () => undone.push("move"))
  window.udStatic.toast.dismiss()
  await tick(window, 5)
  doc.body.insertAdjacentHTML("beforeend", '<input id="field">')
  key(window, doc.getElementById("field"), "z", { ctrlKey: true })
  assert.deepEqual(undone, ["archive"], "Ctrl+Z in a field is the field's own")
  key(window, doc.body, "z", { ctrlKey: true })
  await tick(window, 5)
  assert.deepEqual(undone, ["archive", "move"], "Ctrl+Z after the toast closed")

  const sent = []
  window.udStatic.toast.undo("Tâche faite", () => undone.push("tick"), { hold: true, onCommit: () => sent.push("tick") })
  const held = [...doc.querySelectorAll(".ud-toast")].at(-1)
  assert.equal(held.getAttribute("data-scenario"), "task")
  assert.ok(held.querySelector(".ud-toast-countdown"), "a hold drains a bar")
  assert.deepEqual(sent, [], "nothing is sent while the hold runs")
  held.querySelector(".ud-toast-close").click()
  assert.deepEqual(sent, ["tick"], "closing ends the hold and sends")
})

// v5.1.0 (Δ-279 proposed): the static twin of toast.undo's reason. A failed undo or redo says the
// caller's words under "Impossible d'annuler"; undefined, or a reason that throws, keeps the title.
test("Toast undo: a failed undo says the caller's reason (Δ-279)", async () => {
  const window = page(window_region())
  const doc = window.document
  const seen = []
  const failure = new window.Error("verrou")
  window.udStatic.toast.undo(
    "Statut : Prêt",
    () => {
      throw failure
    },
    { reason: (error) => (seen.push(error), "Maya l'a déjà expédiée") },
  )
  doc.querySelector(".ud-toast .ud-toast-action").click()
  await tick(window, 5)
  const failed = [...doc.querySelectorAll(".ud-toast")].find((toast) => toast.querySelector(".ud-toast-title").textContent === "Impossible d'annuler")
  assert.ok(failed, "Impossible d'annuler shows")
  assert.equal(failed.getAttribute("data-tone"), "danger")
  assert.equal(failed.querySelector(".ud-toast-description").textContent, "Maya l'a déjà expédiée")
  assert.equal(seen[0], failure, "the reason reads what was thrown")

  window.udStatic.toast.dismiss()
  await tick(window, 5)
  window.udStatic.toast.undo("Prix : 12,50 $", () => Promise.reject(new window.Error("verrou")), { reason: () => undefined })
  key(window, doc.body, "z", { ctrlKey: true })
  await tick(window, 5)
  assert.equal([...doc.querySelectorAll(".ud-toast-description")].at(-1).textContent, "Prix : 12,50 $", "undefined keeps the title")

  window.udStatic.toast.dismiss()
  await tick(window, 5)
  window.udStatic.toast.undo("Prix : 13,00 $", () => {}, {
    redo: () => Promise.reject(new window.Error("verrou")),
    reason: () => {
      throw new window.Error("oops")
    },
  })
  key(window, doc.body, "z", { ctrlKey: true })
  await tick(window, 5)
  key(window, doc.body, "z", { ctrlKey: true, shiftKey: true })
  await tick(window, 5)
  const redo = [...doc.querySelectorAll(".ud-toast")].at(-1)
  assert.equal(redo.querySelector(".ud-toast-title").textContent, "Impossible de rétablir")
  assert.equal(redo.querySelector(".ud-toast-description").textContent, "Prix : 13,00 $", "a reason that throws keeps the title")
  assert.doesNotMatch(doc.body.textContent, /verrou|oops/, "a raw error message never shows")
})

test("Toast: while a dialog is open a toast goes into its slot, and comes back to the region when it closes", async () => {
  const window = page(window_region())
  const doc = window.document
  doc.body.insertAdjacentHTML("beforeend", window.udStatic.markup.dialog({ id: "d", title: "D" }))
  window.udStatic.mount(doc.body)
  window.udStatic.open("d")
  window.udStatic.toast("Enregistré")
  const slot = doc.querySelector("#d > .ud-toast-slot")
  assert.equal(slot.querySelectorAll(".ud-toast").length, 1, "inside the dialog, which is not inert")
  window.udStatic.close("d")
  await tick(window)
  assert.equal(slot.querySelectorAll(".ud-toast").length, 0)
  assert.equal(doc.querySelectorAll(".ud-toast-region > .ud-toast").length, 1)
})

test("Toast words follow <html lang>", () => {
  const window = page(window_region(), { lang: "en" })
  window.udStatic.toast.undo("Order archived", () => {})
  const toast = window.document.querySelector(".ud-toast")
  assert.equal(toast.querySelector(".ud-toast-action").firstChild.textContent, "Undo")
  assert.equal(toast.querySelector(".ud-toast-close").getAttribute("aria-label"), "Close")
})

test("Copy: copies, says Copié once in a polite region until the blur; a refusal says Copie impossible and selects the text", async () => {
  const written = []
  const ok = page(`<code id="lien">https://udesign.ca/b/ab12</code><button class="ud-btn ud-btn-outline ud-copy" type="button" data-ud-copy-from="lien"><span class="ud-copy-label">Copier</span></button>`, { clipboard: { writeText: async (text) => written.push(text) } })
  const button = ok.document.querySelector(".ud-copy")
  button.focus()
  button.click()
  await tick(ok, 80)
  assert.deepEqual(written, ["https://udesign.ca/b/ab12"])
  assert.equal(button.getAttribute("data-state"), "copied")
  assert.equal(button.textContent, "Copié")
  assert.equal(ok.document.querySelectorAll(".ud-copy-status[role=status]").length, 1)
  assert.equal(ok.document.querySelector(".ud-copy-status").textContent, "Copié")
  button.blur()
  assert.equal(button.textContent, "Copier", "the words go back on blur")
  assert.equal(button.hasAttribute("data-state"), false)

  const refused = page(`<code id="lien">ABC-123</code>${'<button class="ud-btn ud-btn-outline ud-copy" type="button" data-ud-copy-from="lien"><span class="ud-copy-label">Copier</span></button>'}`, { clipboard: { writeText: async () => Promise.reject(new Error("denied")) } })
  const second = refused.document.querySelector(".ud-copy")
  second.click()
  await tick(refused, 80)
  assert.equal(second.getAttribute("data-state"), "failed")
  assert.equal(second.textContent, "Copie impossible")
  assert.equal(refused.getSelection().toString(), "ABC-123", "the text is selected for a copy by hand")
})

test("Checkbox: data-indeterminate starts the some state; Kbd shows the Mac's symbols on a Mac", () => {
  const window = page(`<input class="ud-checkbox" type="checkbox" data-indeterminate="true" aria-label="Tout">`)
  assert.equal(window.document.querySelector(".ud-checkbox").indeterminate, true)
  const mac = page(`<span class="ud-kbd-group" aria-hidden="true"><kbd class="ud-kbd" data-ud-key="mod">Ctrl</kbd><kbd class="ud-kbd">Z</kbd></span>`, { platform: "MacIntel" })
  assert.deepEqual([...mac.document.querySelectorAll(".ud-kbd")].map((cap) => cap.textContent), ["⌘", "Z"])
  const pc = page(`<kbd class="ud-kbd" data-ud-key="shift">Maj</kbd>`, { platform: "Win32" })
  assert.equal(pc.document.querySelector(".ud-kbd").textContent, "Maj")
})

test("mount is safe to call again: a part mounts once", () => {
  const window = page(`<button class="ud-btn ud-copy" type="button" data-ud-copy="x"><span class="ud-copy-label">Copier</span></button>`, { clipboard: { writeText: async () => {} } })
  window.udStatic.mount(window.document)
  window.udStatic.mount(window.document.body)
  assert.equal(window.document.querySelectorAll(".ud-copy-status").length, 1)
  assert.equal(window.document.querySelector(".ud-copy").dataset.udStaticCopy, "")
})

// The wave 4 merge: slices 2 and 4 each gave their catalog section the id "suivi", and two
// aria-labelledby pointed at one heading. Every id on a static page is used once.
test("every id on the static pages is unique", () => {
  const pages = ["examples/static-catalog.html", ...fs.readdirSync(path.join(root, "showcase")).filter((name) => /^static-.*\.html$/.test(name)).map((name) => `showcase/${name}`)]
  for (const name of pages) {
    const html = fs.readFileSync(path.join(root, name), "utf8").replace(/<!--[\s\S]*?-->/g, "")
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1])
    const twice = [...new Set(ids.filter((id, index) => ids.indexOf(id) !== index))]
    assert.deepEqual(twice, [], `${name} repeats an id`)
  }
})

// v5.1.0 slice F (Δ-282 to Δ-284): the static filter row, the code block and the metric card.

/** FILTER_BAR_WORDS and the other word records of a registry file with no import, read from its source. */
async function registryModule(name) {
  const ts = (await import("typescript")).default
  const source = fs.readFileSync(path.join(root, "registry/new-york/ui", name), "utf8")
  const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText
  return import(`data:text/javascript;base64,${Buffer.from(js).toString("base64")}`)
}

const STATUS_OPTIONS = [{ value: "attente", label: "En attente" }, { value: "production", label: "En production" }, { value: "pret", label: "Prêt" }]
const PAID_OPTIONS = [{ value: "paye", label: "Payé" }, { value: "non-paye", label: "Non payé" }]

function filterRow(window) {
  const doc = window.document
  doc.body.insertAdjacentHTML("beforeend", window.udStatic.markup.filterBar({
    chips: [
      { field: "status", label: "Statut", options: STATUS_OPTIONS, value: "production" },
      { field: "paid", label: "Paiement", single: true, options: PAID_OPTIONS, value: "paye" },
    ],
    add: { fields: [{ id: "method", label: "Méthode" }, { id: "owner", label: "Responsable" }] },
  }))
  window.udStatic.mount(doc.body)
  const bar = doc.querySelector(".ud-filter-bar")
  return { doc, bar, add: bar.querySelector(".ud-filter-add select") }
}

test("Filter bar: the markup is the chip's four segments, native selects, and + Filtre first (static-filter-bar, Δ-282)", () => {
  const window = page("")
  const { bar, add } = filterRow(window)
  assert.equal(bar.getAttribute("role"), "group")
  assert.equal(bar.getAttribute("aria-label"), "Filtres")
  const status = bar.querySelector('.ud-filter-chip[data-field="status"]')
  assert.equal(status.getAttribute("role"), "group")
  assert.equal(status.getAttribute("aria-label"), "Filtre Statut")
  assert.deepEqual([...status.children].map((child) => `${child.tagName.toLowerCase()}.${child.className}`), ["span.ud-filter-chip-field", "select.ud-filter-chip-op", "select.ud-filter-chip-value", "button.ud-filter-chip-remove"])
  const op = status.querySelector(".ud-filter-chip-op")
  assert.equal(op.getAttribute("aria-label"), "Opérateur du filtre Statut")
  assert.deepEqual([...op.options].map((o) => [o.value, o.textContent, o.selected]), [["is", "is", true], ["is-not", "is not", false]])
  const value = status.querySelector(".ud-filter-chip-value")
  assert.equal(value.getAttribute("aria-label"), "Statut")
  assert.equal(value.value, "production", "one value per chip: a static chip's value is one native select")
  assert.equal(status.querySelector(".ud-filter-chip-remove").getAttribute("aria-label"), "Retirer le filtre Statut")
  assert.equal(status.querySelector(".ud-filter-chip-remove").getAttribute("type"), "button")
  // A single field (Δ-281): "is" as plain text in the operator's segment (English in every language,
  // Kaleb 2026-12-18).
  const paid = bar.querySelector('.ud-filter-chip[data-field="paid"]')
  const fixed = paid.querySelector(".ud-filter-chip-op")
  assert.equal(fixed.tagName, "SPAN")
  assert.equal(fixed.hasAttribute("data-fixed"), true)
  assert.equal(fixed.textContent, "is")
  // + Filtre: the first option, chosen, then the fields.
  assert.equal(add.closest(".ud-filter-add").parentElement, bar, "the add select sits in the row, after the chips")
  assert.equal(add.getAttribute("aria-label"), "Ajouter un filtre")
  assert.deepEqual([...add.options].map((o) => [o.value, o.textContent]), [["", "+ Filtre"], ["method", "Méthode"], ["owner", "Responsable"]])
  assert.equal(add.selectedIndex, 0)
  // The op and the value fire their native change; the page applies the filters itself.
  const heard = []
  bar.addEventListener("change", (event) => heard.push(event.target.className))
  op.value = "is-not"
  op.dispatchEvent(new window.Event("change", { bubbles: true }))
  assert.deepEqual(heard, ["ud-filter-chip-op"])
})

// Kaleb, 2026-12-18 (v510-filter-single): "English everywhere: is, is not". On a French row each
// operator word carries lang="en", so a screen reader says it in English; the select's name stays
// French, so the select itself does not. An English row marks nothing.
test("Filter bar: on a French row the operator words carry lang=en, on an English row nothing does (static-filter-bar, Δ-281)", () => {
  const window = page("")
  const { bar } = filterRow(window)
  const op = bar.querySelector('.ud-filter-chip[data-field="status"] select.ud-filter-chip-op')
  assert.equal(op.hasAttribute("lang"), false, "the select's name is French")
  assert.deepEqual([...op.options].map((o) => [o.textContent, o.getAttribute("lang")]), [["is", "en"], ["is not", "en"]])
  const fixed = bar.querySelector('.ud-filter-chip[data-field="paid"] .ud-filter-chip-op')
  assert.equal(fixed.getAttribute("lang"), "en")
  assert.equal(bar.querySelector(".ud-filter-add select").querySelector("[lang]"), null, "+ Filtre's fields are the page's words")
  const english = window.udStatic.markup.filterBar({
    lang: "en",
    chips: [
      { field: "status", label: "Status", options: STATUS_OPTIONS, value: "production", op: "is-not" },
      { field: "paid", label: "Paid", single: true, options: PAID_OPTIONS, value: "paye" },
    ],
  })
  assert.doesNotMatch(english, /\slang=/)
})

test("Filter bar: + Filtre adds by a choice or Enter, never by arrows on the closed select, and a chip's remove can be cancelled (static-filter-bar, Δ-282)", () => {
  const window = page("")
  const { doc, bar, add } = filterRow(window)
  const added = []
  bar.addEventListener("ud-filter-add", (event) => {
    assert.equal(event.bubbles, true)
    assert.equal(event.target, bar, "sent from the row")
    added.push(event.detail.field)
  })
  const change = () => add.dispatchEvent(new window.Event("change", { bubbles: true }))

  // A choice in the open list (a pointer): one event, and the select is back on "+ Filtre".
  add.dispatchEvent(new window.MouseEvent("mousedown", { bubbles: true }))
  add.value = "method"
  change()
  assert.deepEqual(added, ["method"])
  assert.equal(add.selectedIndex, 0)
  assert.equal(add.options[add.selectedIndex].textContent, "+ Filtre")

  // The arrows on the closed select (Chromium on Windows fires change on each): nothing until Enter.
  add.focus()
  key(window, add, "ArrowDown")
  add.value = "method"
  change()
  key(window, add, "ArrowDown")
  add.value = "owner"
  change()
  assert.deepEqual(added, ["method"], "no chip from an arrow")
  key(window, add, "Enter")
  assert.deepEqual(added, ["method", "owner"], "Enter adds the field the arrows reached")
  assert.equal(add.selectedIndex, 0)
  key(window, add, "Enter")
  assert.deepEqual(added, ["method", "owner"], "Enter on + Filtre adds nothing")

  // Arrows then leaving: nothing added, and the select says "+ Filtre" again.
  key(window, add, "ArrowDown")
  add.value = "method"
  change()
  add.blur()
  assert.deepEqual(added, ["method", "owner"])
  assert.equal(add.selectedIndex, 0)

  // Opening the list from the keys (Alt+ArrowDown, F4 or Space), then a choice: one event.
  add.focus()
  key(window, add, "ArrowDown", { altKey: true })
  add.value = "owner"
  change()
  assert.deepEqual(added, ["method", "owner", "owner"])

  // Remove: cancelable; cancelled, the chip stays; else it goes and the add select has the focus.
  const removed = []
  let cancel = true
  doc.addEventListener("ud-filter-remove", (event) => {
    removed.push(event.detail.field)
    if (cancel) event.preventDefault()
  })
  const remove = () => bar.querySelector('.ud-filter-chip[data-field="status"] .ud-filter-chip-remove')
  remove().click()
  assert.deepEqual(removed, ["status"])
  assert.ok(bar.querySelector('.ud-filter-chip[data-field="status"]'), "a cancelled remove keeps the chip")
  cancel = false
  remove().click()
  assert.deepEqual(removed, ["status", "status"])
  assert.equal(bar.querySelector('.ud-filter-chip[data-field="status"]'), null)
  assert.equal(doc.activeElement, add, "the focus goes to + Filtre")
})

// v5.2.0 (Q-08): the phone's form, the twin of FilterDrawer. Under 768px "Filtres (n)" opens the chips
// in a bottom sheet with "Effacer" and "Terminé"; the sheet sits inside the row, so the chips' events
// still bubble from it.
function drawerRow(window, extra = {}) {
  const doc = window.document
  doc.body.insertAdjacentHTML("beforeend", window.udStatic.markup.filterBar({
    drawer: true,
    sheetId: "f",
    chips: [
      { field: "status", label: "Statut", options: STATUS_OPTIONS, value: "production" },
      { field: "paid", label: "Paiement", single: true, options: PAID_OPTIONS, value: "paye" },
    ],
    add: { fields: [{ id: "method", label: "Méthode" }] },
    ...extra,
  }))
  window.udStatic.mount(doc.body)
  const bar = doc.querySelector(".ud-filter-bar")
  return { doc, bar, trigger: bar.querySelector(".ud-filter-bar-trigger"), sheet: bar.querySelector("dialog"), body: bar.querySelector(".ud-filter-sheet-body") }
}

test("Filter bar, the phone's form: « Filtres (n) » and a bottom sheet with Effacer and Terminé, inside the row (Q-08)", () => {
  const window = page("")
  const { bar, trigger, sheet, body } = drawerRow(window)
  assert.equal(bar.hasAttribute("data-drawer"), true)
  // The row: the chips, "+ Filtre", the button, the sheet.
  assert.deepEqual([...bar.children].map((child) => child.className), ["ud-filter-chip", "ud-filter-chip", "ud-filter-add", "ud-btn ud-btn-ghost ud-filter-bar-trigger", "ud-sheet"])
  assert.equal(trigger.tagName, "BUTTON")
  assert.equal(trigger.getAttribute("type"), "button")
  assert.equal(trigger.textContent, "Filtres (2)")
  assert.equal(trigger.getAttribute("data-ud-open"), "f")
  assert.equal(trigger.getAttribute("aria-haspopup"), "dialog")
  // The sheet: the bottom one, its title and live line, no close button (Terminé closes it).
  assert.equal(sheet.id, "f")
  assert.equal(sheet.getAttribute("data-side"), "bottom")
  assert.equal(sheet.getAttribute("aria-labelledby"), "f-title")
  assert.equal(sheet.querySelector("#f-title").textContent, "Filtres")
  assert.equal(sheet.querySelector("#f-description").textContent, "Les changements s'appliquent tout de suite.")
  assert.equal(sheet.querySelector(".ud-dialog-close"), null)
  assert.equal(body.children.length, 0)
  const footer = [...sheet.querySelector(".ud-dialog-footer").children]
  assert.deepEqual(footer.map((button) => [button.className, button.textContent]), [["ud-btn ud-btn-ghost", "Effacer"], ["ud-btn ud-btn-secondary", "Terminé"]])
  assert.equal(footer[0].hasAttribute("data-ud-filter-clear"), true)
  assert.equal(footer[1].hasAttribute("data-ud-close"), true)
  // English, nothing set: "Filters", and Clear is off.
  const english = window.document.createElement("div")
  english.innerHTML = window.udStatic.markup.filterBar({ drawer: true, lang: "en" })
  assert.equal(english.querySelector(".ud-filter-bar-trigger").textContent, "Filters")
  assert.equal(english.querySelector("[data-ud-filter-clear]").disabled, true)
  assert.equal(english.querySelector("dialog").id, "ud-filter-sheet", "one sheet a page by default")
})

test("Filter bar, the phone's form: the sheet holds the chips while open, its events reach the row, Effacer clears, Terminé gives the focus back (Q-08)", () => {
  const window = page("")
  const { doc, bar, trigger, sheet, body } = drawerRow(window)
  trigger.focus()
  trigger.click()
  assert.equal(sheet.open, true)
  assert.deepEqual([...body.children].map((child) => child.className), ["ud-filter-chip", "ud-filter-chip", "ud-filter-add"], "the chips and + Filtre move into the sheet")
  assert.deepEqual([...bar.children].map((child) => child.className), ["ud-btn ud-btn-ghost ud-filter-bar-trigger", "ud-sheet"])

  // Their events still come from the row.
  const heard = []
  bar.addEventListener("ud-filter-add", (event) => heard.push(["add", event.target === bar, event.detail.field]))
  bar.addEventListener("ud-filter-remove", (event) => heard.push(["remove", event.detail.field]))
  bar.addEventListener("ud-filter-clear", (event) => heard.push(["clear", event.detail.fields.join(",")]))
  const add = body.querySelector(".ud-filter-add select")
  add.dispatchEvent(new window.MouseEvent("mousedown", { bubbles: true }))
  add.value = "method"
  add.dispatchEvent(new window.Event("change", { bubbles: true }))
  body.querySelector('[data-field="paid"] .ud-filter-chip-remove').click()
  assert.deepEqual(heard, [["add", true, "method"], ["remove", "paid"]])
  assert.equal(doc.activeElement, add, "a remove gives the focus to + Filtre, in the sheet")
  return Promise.resolve().then(() => {
    assert.equal(trigger.textContent, "Filtres (1)", "the count follows the chips")

    // Effacer: one cancelable event with every field; then no chip, Effacer off, the focus on + Filtre.
    const clear = sheet.querySelector("[data-ud-filter-clear]")
    let cancel = true
    const stop = (event) => cancel && event.preventDefault()
    bar.addEventListener("ud-filter-clear", stop)
    clear.click()
    assert.equal(body.querySelectorAll(".ud-filter-chip").length, 1, "a cancelled clear keeps the chips")
    cancel = false
    clear.click()
    assert.deepEqual(heard.slice(2), [["clear", "status"], ["clear", "status"]])
    assert.equal(body.querySelectorAll(".ud-filter-chip").length, 0)
    return Promise.resolve()
  }).then(() => {
    const clear = sheet.querySelector("[data-ud-filter-clear]")
    assert.equal(clear.disabled, true)
    assert.equal(trigger.textContent, "Filtres")
    assert.equal(doc.activeElement, add)

    // Terminé: the sheet closes, + Filtre goes back in the row before the button, the focus to the button.
    sheet.querySelector("[data-ud-close]").click()
    assert.equal(sheet.open, false)
    assert.deepEqual([...bar.children].map((child) => child.className), ["ud-filter-add", "ud-btn ud-btn-ghost ud-filter-bar-trigger", "ud-sheet"])
    assert.equal(body.children.length, 0)
    assert.equal(doc.activeElement, trigger)
  })
})

// v5.2.0 (Q-13): a static row (Δ-261, nothing to open) has no peek: Space on its title presses its first
// control that works, as ListRow's does; its controls are in the Tab order already (no menu here).
test("List row: Space on a static row's title presses its first control that works (Q-13)", () => {
  const window = page(`<div class="ud-list-rows"><ul aria-label="Machines">
    <li class="ud-list-row" data-static=""><span class="ud-list-row-title" tabindex="0">Brother PR1050X</span><span class="ud-list-row-controls"><button type="button" class="ud-btn ud-btn-ghost" disabled>Éteinte</button><button type="button" class="ud-btn ud-btn-ghost" id="stop">Arrêter</button></span></li>
    <li class="ud-list-row" data-static="" data-disabled=""><span class="ud-list-row-title" tabindex="0" aria-disabled="true">Epson F2100</span><span class="ud-list-row-controls"><button type="button" class="ud-btn ud-btn-ghost" id="off">Démarrer</button></span></li>
    <li class="ud-list-row"><a class="ud-list-row-title" href="#j">UD-1042</a><span class="ud-list-row-controls"><button type="button" class="ud-btn ud-btn-ghost" id="owner">Maya</button></span></li>
  </ul></div>`)
  const doc = window.document
  const pressed = []
  for (const id of ["stop", "off", "owner"]) doc.getElementById(id).addEventListener("click", () => pressed.push(id))
  const [machine, off, job] = doc.querySelectorAll(".ud-list-row-title")
  const space = (target) => target.dispatchEvent(new window.KeyboardEvent("keydown", { key: " ", bubbles: true, cancelable: true }))
  assert.equal(space(machine), false, "Space's scroll is held")
  assert.deepEqual(pressed, ["stop"], "the first control that works")
  space(off)
  space(job)
  assert.deepEqual(pressed, ["stop"], "a disabled row and a row that opens press nothing")
  assert.equal(doc.getElementById("stop").hasAttribute("tabindex"), false, "its control keeps its Tab stop")
})

// v5.2.0 (Q-16): the markup tools still wrote by hand (Pages' breadcrumbs and specifications, Parquet's
// pages and attention rows), now written by the helpers, in the markup css/components.css documents.
test("markup.breadcrumbs, descriptionList, pagination and listRow write the documented markup (Q-16)", () => {
  const { udStatic } = page("")
  const m = udStatic.markup
  assert.equal(
    m.breadcrumbs({ items: [{ label: "Catalogue", href: "./" }, { label: "Casquettes & tuques", href: "./#casquettes" }, { label: "Sans lien" }, { label: "Casquette <brodée>" }] }),
    `<nav class="ud-breadcrumbs" aria-label="Fil d&#x27;Ariane"><ol><li><a href="./">Catalogue</a></li><li><a href="./#casquettes">Casquettes &amp; tuques</a></li><li><span>Sans lien</span></li><li><span aria-current="page">Casquette &lt;brodée&gt;</span></li></ol></nav>`,
  )
  assert.match(m.breadcrumbs({ items: [{ label: "Home" }], lang: "en" }), /aria-label="Breadcrumb"/)
  assert.equal(
    m.descriptionList({ items: [{ term: "Tissu", details: "Coton épais" }, { term: "Poids", details: "6,1 oz" }] }),
    `<dl class="ud-description-list"><dt>Tissu</dt><dd>Coton épais</dd><dt>Poids</dt><dd>6,1 oz</dd></dl>`,
  )
  assert.equal(m.descriptionList({ items: [{ term: "Code", details: "J-2418" }], dense: true }), `<dl class="ud-description-list ud-description-list-dense"><dt>Code</dt><dd>J-2418</dd></dl>`)
  assert.equal(
    m.pagination({ page: 1, pageCount: 2, href: "?page={page}", label: "Pages du catalogue" }),
    `<nav class="ud-pagination" aria-label="Pages du catalogue"><a class="ud-pagination-prev" aria-disabled="true">Précédent</a><a href="?page=1" aria-current="page">1</a><a href="?page=2">2</a><span class="ud-pagination-page">Page 1 sur 2</span><a class="ud-pagination-next" href="?page=2">Suivant</a></nav>`,
  )
  assert.equal(
    m.pagination({ page: 5, pageCount: 12, lang: "en" }),
    `<nav class="ud-pagination" aria-label="Pagination"><button type="button" class="ud-pagination-prev" data-page="4">Previous</button><button type="button" data-page="1">1</button><span aria-hidden="true">…</span><button type="button" data-page="4">4</button><button type="button" data-page="5" aria-current="page">5</button><button type="button" data-page="6">6</button><span aria-hidden="true">…</span><button type="button" data-page="12">12</button><span class="ud-pagination-page">Page 5 of 12</span><button type="button" class="ud-pagination-next" data-page="6">Next</button></nav>`,
  )
  assert.match(m.pagination({ page: 3, pageCount: 3 }), /<button type="button" class="ud-pagination-next" aria-disabled="true">Suivant<\/button><\/nav>$/)
  assert.equal(
    m.listRow({ title: "Commande 1042", href: "/commandes/1042", id: "c1042", meta: ["Livrée le 3 déc.", { text: "Maya", drop: 1 }], controls: '<button type="button" class="ud-btn ud-btn-ghost">Archiver</button>' }),
    `<li class="ud-list-row"><a class="ud-list-row-title" href="/commandes/1042" aria-describedby="c1042-meta c1042-controls">Commande 1042</a><span class="ud-list-row-meta" id="c1042-meta"><span>Livrée le 3 déc.</span><span data-drop="1">Maya</span></span><span class="ud-list-row-controls" id="c1042-controls"><button type="button" class="ud-btn ud-btn-ghost">Archiver</button></span></li>`,
  )
  assert.equal(
    m.listRow({ title: "Stock bas", button: true, attrs: { "data-variant-id": "v<1>", "aria-haspopup": "dialog", "bad name": "x" } }),
    `<li class="ud-list-row"><button type="button" class="ud-list-row-title" data-variant-id="v&lt;1&gt;" aria-haspopup="dialog">Stock bas</button></li>`,
  )
  assert.equal(
    m.listRow({ title: "Brother PR1050X", id: "m1", meta: ["En marche"] }),
    `<li class="ud-list-row" data-static><span class="ud-list-row-title" tabindex="0" aria-describedby="m1-meta">Brother PR1050X</span><span class="ud-list-row-meta" id="m1-meta"><span>En marche</span></span></li>`,
  )
})

test("the catalog's filter row is the markup udStatic.markup.filterBar writes (Δ-282)", () => {
  const window = page("")
  const html = window.udStatic.markup.filterBar({
    chips: [
      { field: "statut", label: "Statut", options: [{ value: "attente", label: "En attente" }, { value: "production", label: "En production" }, { value: "pret", label: "Prête à ramasser" }], value: "production" },
      { field: "paiement", label: "Paiement", single: true, options: [{ value: "paye", label: "Payée" }, { value: "non-paye", label: "Non payée" }], value: "paye" },
    ],
    add: { fields: [{ id: "methode", label: "Méthode" }, { id: "responsable", label: "Responsable" }] },
    // v5.2.0 (Q-08): the phone's form.
    drawer: true,
    sheetId: "filtres-commandes-tiroir",
  })
  const catalog = fs.readFileSync(path.join(root, "examples/static-catalog.html"), "utf8")
  const row = catalog.match(/<div class="ud-filter-bar"[^>]*>[\s\S]*?<\/dialog><\/div>/)[0]
  assert.equal(row.replace(/ id="filtres-commandes" style="[^"]*"/, ""), html)
})

test("the static filter bar's words are FILTER_BAR_WORDS (Δ-282)", async () => {
  const { FILTER_BAR_WORDS } = await registryModule("view-state.ts")
  const window = page("")
  for (const lang of ["fr", "en"]) {
    const words = FILTER_BAR_WORDS[lang]
    const host = window.document.createElement("div")
    host.innerHTML = window.udStatic.markup.filterBar({
      lang,
      chips: [{ field: "s", label: "Status", options: STATUS_OPTIONS, value: "pret", op: "is-not" }, { field: "p", label: "Paid", single: true, options: PAID_OPTIONS, value: "paye", lang }],
      add: { fields: [{ id: "m", label: "Method" }], lang },
    })
    assert.equal(host.querySelector(".ud-filter-bar").getAttribute("aria-label"), words.bar)
    const chip = host.querySelector('[data-field="s"]')
    assert.equal(chip.getAttribute("aria-label"), words.chip("Status"))
    assert.equal(chip.querySelector(".ud-filter-chip-op").getAttribute("aria-label"), words.operator("Status"))
    assert.deepEqual([...chip.querySelectorAll(".ud-filter-chip-op option")].map((o) => o.textContent), [words.is, words.isNot])
    assert.equal(chip.querySelector(".ud-filter-chip-op").value, "is-not")
    assert.equal(chip.querySelector(".ud-filter-chip-remove").getAttribute("aria-label"), words.remove("Status"))
    assert.equal(host.querySelector('[data-field="p"] .ud-filter-chip-op').textContent, words.is)
    const add = host.querySelector(".ud-filter-add select")
    assert.equal(add.getAttribute("aria-label"), words.addRow)
    assert.equal(add.options[0].textContent, `+ ${words.add}`)
  }
})

test("Code block: the code exactly as written in a scroll box a keyboard reaches, and its copy (code-block, Δ-283)", async () => {
  const code = "  npm i\n\tnpm run build <prod> & \"vite\"\n"
  const window = page("", { clipboard: { writeText: async (text) => written.push(text) } })
  const written = []
  const html = window.udStatic.markup.codeBlock({ code, label: "Script d'installation", id: "installation" })
  assert.equal(
    html,
    `<div class="ud-code-block" role="region" aria-label="Script d&#x27;installation"><pre tabindex="0"><code id="installation">  npm i\n\tnpm run build &lt;prod&gt; &amp; &quot;vite&quot;\n</code></pre><button class="ud-btn ud-btn-ghost ud-copy" type="button" data-ud-copy="  npm i\n\tnpm run build &lt;prod&gt; &amp; &quot;vite&quot;\n" data-ud-copy-from="installation"><span class="ud-copy-label">Copier</span></button></div>`,
  )
  window.document.body.innerHTML = html
  window.udStatic.mount(window.document)
  const block = window.document.querySelector(".ud-code-block")
  assert.equal(block.querySelector("code").textContent, code, "every space and the tab kept")
  assert.equal(block.querySelector("pre").tabIndex, 0, "the scroll box is in the Tab order")
  block.querySelector(".ud-copy").click()
  await tick(window, 80)
  assert.deepEqual(written, [code], "the copy is the code exactly, its first spaces and last line break too")

  assert.equal(
    window.udStatic.markup.codeBlock({ code: "x", id: "x1", wrap: true, copy: false }),
    `<div class="ud-code-block" data-wrap><pre tabindex="0"><code id="x1">x</code></pre></div>`,
    "no label, no region; wrap; no copy",
  )
  assert.match(window.udStatic.markup.codeBlock({ code: "x", id: "x2", lang: "en" }), /<span class="ud-copy-label">Copy<\/span>/)
  // v5.2.0 (Q-15): maxHeight caps the box, one declaration: a ";" or a brace cannot add another.
  assert.equal(
    window.udStatic.markup.codeBlock({ code: "x", id: "x3", copy: false, maxHeight: "16rem; color: red}" }),
    `<div class="ud-code-block" style="--code-block-max-block-size: 16rem color: red"><pre tabindex="0"><code id="x3">x</code></pre></div>`,
  )
})

test("the catalog's code block is the markup udStatic.markup.codeBlock writes (Δ-283)", () => {
  const window = page("")
  const code = 'npm ci\nnpm run build\ncurl -X POST "https://udesign.ca/api/hooks/commandes?source=boutique&retour=1" -H "Content-Type: application/json" -d \'{"commande": "UD-2041"}\''
  const html = window.udStatic.markup.codeBlock({ code, label: "Script d'installation", id: "installation" })
  const catalog = fs.readFileSync(path.join(root, "examples/static-catalog.html"), "utf8")
  const block = catalog.match(/<div class="ud-code-block"[\s\S]*?<\/button><\/div>/)[0]
  assert.equal(block.replace(/ id="script-installation" style="[^"]*"/, ""), html)
})

test("Metric card: the static twin writes the label, the figure, the arrow, the hidden direction word and the tone (static-metric-card, Δ-284)", async () => {
  const window = page("")
  const markup = window.udStatic.markup.metricCard
  const up = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 7-7 7 7"/><path d="M12 19V5"/></svg>'
  assert.equal(
    markup({ label: "Commandes", value: "48", change: "+8", tone: "positive", detail: "depuis lundi" }),
    `<div class="ud-card ud-metric-card" data-tone="positive"><p class="ud-metric-card-label">Commandes</p><p class="ud-metric-card-value">48</p><div class="ud-metric-card-change" data-tone="positive" data-trend="up">${up}<span class="ud-metric-card-trend">hausse </span>+8</div><div class="ud-metric-card-detail">depuis lundi</div></div>`,
  )
  window.document.body.innerHTML = markup({ label: "Commandes", value: "48", change: "+8", tone: "positive" })
  const change = window.document.querySelector(".ud-metric-card-change")
  assert.equal(change.getAttribute("data-tone"), "positive")
  assert.equal(change.getAttribute("data-trend"), "up")
  assert.equal(change.querySelector(".ud-metric-card-trend").textContent, "hausse ")
  assert.equal(change.querySelector("svg").getAttribute("aria-hidden"), "true", "the arrow is decoration; the word says the direction")
  assert.equal(window.document.querySelector(".ud-metric-card-detail"), null, "no detail, no line")

  // Fewer reprints: good news going down. The tone colours, the arrow and the word follow the trend.
  const reprints = markup({ label: "Reprises", value: 3, change: "−2", tone: "positive", trend: "down", lang: "en" })
  assert.match(reprints, /data-tone="positive" data-trend="down"><svg[^>]*><path d="M12 5v14"\/><path d="m19 12-7 7-7-7"\/><\/svg><span class="ud-metric-card-trend">down <\/span>−2</)
  assert.match(markup({ label: "Soumissions", value: "18", change: "±0" }), /data-tone="neutral" data-trend="flat"><svg[^>]*><path d="M5 12h14"\/><\/svg><span class="ud-metric-card-trend">stable <\/span>/)
  assert.equal(
    markup({ label: "Kangourous en stock", value: "1 240" }),
    '<div class="ud-card ud-metric-card" data-tone="neutral"><p class="ud-metric-card-label">Kangourous en stock</p><p class="ud-metric-card-value">1 240</p></div>',
    "no change, no arrow and no word",
  )
  assert.match(markup({ label: "<b>", value: "\"&\"", change: "<i>" }), /<p class="ud-metric-card-label">&lt;b&gt;<\/p><p class="ud-metric-card-value">&quot;&amp;&quot;<\/p>.*&lt;i&gt;<\/div>/)

  // The words are MetricCard's, from the one core.
  const core = await registryModule("metric-core.ts")
  for (const lang of ["fr", "en"]) {
    for (const trend of ["up", "down", "flat"]) {
      const tone = { up: "positive", down: "negative", flat: "neutral" }[trend]
      assert.equal(core.METRIC_DEFAULT_TREND[tone], trend)
      assert.match(markup({ label: "x", value: "1", change: "1", tone, lang }), new RegExp(`<span class="ud-metric-card-trend">${core.METRIC_TREND_WORDS[lang][trend]} </span>`))
    }
  }
})

// v5.2.0 (Q-01): three figures side by side are a group, one surface parted by 1px lines, not three tiles.
test("the catalog's figures are the group udStatic.markup.metricGroup writes (Δ-284, Q-01)", () => {
  const window = page("")
  const week = "depuis la semaine dernière"
  const html = window.udStatic.markup.metricGroup({
    label: "La semaine en chiffres",
    metrics: [
      { label: "Commandes cette semaine", value: "42", change: "+8", tone: "positive", detail: week },
      { label: "Reprises cette semaine", value: "3", change: "−2", tone: "positive", trend: "down", detail: week },
      { label: "Travaux à l'heure", value: "91 %", change: "−4 points", tone: "negative", detail: week },
    ],
  })
  const catalog = fs.readFileSync(path.join(root, "examples/static-catalog.html"), "utf8")
  assert.equal(catalog.match(/<div id="chiffres" style="[^"]*">([\s\S]*?)<\/div>\n/)[1], html)
})

test("Metric group: the static twin holds the metric cards in one named surface, in their order (v5.2.0, Q-01)", () => {
  const window = page("")
  const { metricCard, metricGroup } = window.udStatic.markup
  const figures = [
    { label: "Personnes", value: "24" },
    { label: "Commandes envoyées", value: 18, change: "+3", tone: "positive" },
    { label: "Sans commande", value: "6", detail: "à relancer" },
  ]
  // The group is a ud-card wearing ud-metric-group, a named group; each figure is metricCard's own markup.
  assert.equal(
    metricGroup({ metrics: figures, label: "Sommaire" }),
    `<div class="ud-card ud-metric-group" role="group" aria-label="Sommaire">${figures.map((figure) => metricCard(figure)).join("")}</div>`,
  )
  // No label, no name; the group's language reaches every card unless a figure sets its own.
  const english = metricGroup({ metrics: [{ label: "Orders", value: "4", change: "+1", tone: "positive" }, { label: "Late", value: "1", change: "+1", tone: "negative", lang: "fr" }], lang: "en" })
  assert.match(english, /^<div class="ud-card ud-metric-group" role="group">/)
  assert.match(english, /<span class="ud-metric-card-trend">up <\/span>/)
  assert.match(english, /<span class="ud-metric-card-trend">baisse <\/span>/)
  assert.match(metricGroup({ metrics: [], label: "<b>" }), /aria-label="&lt;b&gt;"><\/div>$/)
})

// v5.2.0 (the board's trivia line, P-09): a static board marks the end that hides columns, as the
// React Board does, with the same core (overflow-edges.ts); the stylesheet fades that end.
test("Board: a static ud-board marks the end that hides columns, and the start once scrolled", () => {
  const window = page('<div class="ud-board" tabindex="0" role="region" aria-label="Production"><section class="ud-board-column"></section></div>')
  const board = window.document.querySelector(".ud-board")
  // jsdom lays nothing out: the sizes a browser would give, then the check the core runs on a scroll.
  const box = { scrollWidth: 1200, clientWidth: 900, scrollLeft: 0 }
  for (const name of Object.keys(box)) Object.defineProperty(board, name, { get: () => box[name], configurable: true })
  board.dispatchEvent(new window.Event("scroll"))
  assert.ok(board.hasAttribute("data-overflow-end"), "the end hides a column")
  assert.ok(!board.hasAttribute("data-overflow-start"))
  box.scrollLeft = 300
  board.dispatchEvent(new window.Event("scroll"))
  assert.ok(board.hasAttribute("data-overflow-start"), "scrolled to its end, the start hides a column")
  assert.ok(!board.hasAttribute("data-overflow-end"))
})

// v5.2.0 (Q-07): the static Appearance section. Mounted, it shows the stored choice, applies each
// choice at once on <html> as the hook does, keeps it under the section's own key (a tool's existing
// key carries over), and follows another tab and the device's scheme.
test("Appearance: a static ud-appearance shows the stored choice, applies a choice on <html> and keeps it under its own key", async () => {
  const window = page("", { lang: "fr-CA" })
  window.localStorage.setItem("xk-appearance", JSON.stringify({ theme: "dark", singleKeys: "off", extra: 1 }))
  const section = window.document.createElement("div")
  section.innerHTML = window.udStatic.markup.appearance({ storageKey: "xk-appearance", compactScreens: "le tableau de production" })
  window.document.body.append(section)
  window.udStatic.mount(section)
  const html = window.document.documentElement
  const radio = (label) => [...section.querySelectorAll('[role="radio"]')].find((button) => button.textContent === label)
  assert.equal(radio("Sombre").getAttribute("aria-checked"), "true", "the stored theme shows as chosen")
  assert.equal(radio("Automatique").getAttribute("aria-checked"), "true", "nothing chosen: Automatique")
  assert.equal(html.getAttribute("data-theme"), "dark")
  assert.equal(html.getAttribute("data-single-keys"), "off", "the single keys stored by the React twin stay as they were")
  radio("Clair").click()
  assert.equal(html.getAttribute("data-theme"), "light")
  radio("Compacte").click()
  assert.equal(html.getAttribute("data-density"), "compact")
  assert.deepEqual(JSON.parse(window.localStorage.getItem("xk-appearance")), { theme: "light", density: "compact", singleKeys: "off" })
  radio("Automatique").click()
  assert.equal(html.hasAttribute("data-density"), false)
  // Another tab chose Système on a device that asks for dark.
  window.matchMedia = () => ({ matches: true, addEventListener() {}, removeEventListener() {} })
  window.localStorage.setItem("xk-appearance", JSON.stringify({ theme: "system", density: "default" }))
  window.dispatchEvent(new window.StorageEvent("storage", { key: "xk-appearance" }))
  assert.equal(radio("Système").getAttribute("aria-checked"), "true")
  assert.equal(radio("Standard").getAttribute("aria-checked"), "true")
  assert.equal(html.getAttribute("data-theme"), "dark")
  assert.equal(html.getAttribute("data-density"), "default")
})

test("Appearance: the static section's words follow <html lang>, and its markup is the Python helper's", () => {
  const window = page("", { lang: "en" })
  const out = window.udStatic.markup.appearance({ lang: "en", density: false })
  assert.match(out, /<h2 class="ud-h2 ud-appearance-title" id="ud-appearance-title">Appearance<\/h2>/)
  assert.match(out, /aria-labelledby="ud-appearance-theme-label"/)
  assert.doesNotMatch(out, /data-field="density"/)
})
