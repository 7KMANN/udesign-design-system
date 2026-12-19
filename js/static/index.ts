/* UDesign static parts for pages without React, built to dist/ud-static.js (npm run build). Wave 2,
   D-83: the script modules of the static twins, a sibling of dist/ud-gallery.js (D-54), which stays its
   own file. Each part's look is its ud-* class in dist/tokens.css; where a part has behaviour, it runs the
   React twin's own core (registry/new-york/ui/choice-group-core.ts, undo-core.ts, copy-core.ts), so the
   two cannot drift. No Swiper, no React, no network.

   <link rel="stylesheet" href="tokens.css">
   <script src="ud-static.js" defer></script>

   It mounts every part in the page on DOMContentLoaded. Markup added later: udStatic.mount(element).

   ud-dialog, ud-sheet   a native <dialog> opened by any button with data-ud-open="id"; data-ud-close,
                         Escape and the backdrop close it (a confirm, role="alertdialog", only by a
                         button or Escape); data-ud-held holds it while an action runs; the focus goes
                         back to the opener. A confirm's form sends "ud-confirm" with detail.waitUntil.
   ud-toast-region       udStatic.toast(title, options), .success, .info, .warning, .error, .dismiss;
                         udStatic.toast.undo(title, onUndo, { hold, onCommit, reason }): "Annuler"
                         for 8s and Ctrl or Cmd+Z after; reason(error) says why a failed undo failed
                         (Δ-279); udStatic.undo() undoes the newest change. With
                         { redo }, Ctrl or Cmd+Shift+Z or Ctrl+Y redoes it; udStatic.redo() too.
   ud-choice-group       one Tab stop, the arrow keys, Home and End, a bubbling "change" event with
                         { value }; the variants button, swatch and rows.
   ud-copy               copies data-ud-copy (or the text of data-ud-copy-from), says "Copié".
   ud-checkbox           a native checkbox; data-indeterminate="true" starts it in the "some" state.
   ud-kbd                on a Mac, a named key (data-ud-key) shows its symbol.
   ud-alert-dismiss      hides its ud-alert after a cancelable "ud-dismiss" event; names itself
                         "Fermer" when it has no name.
   ud-product-tile       markup only.
   ud-filter-bar         the filter row (v5.1.0, Δ-282): "+ Filtre" (.ud-filter-add select) sends a
                         bubbling "ud-filter-add" { field } on a choice or Enter, never on the arrows of
                         the closed select; a chip's remove sends a cancelable "ud-filter-remove"
                         { field }, then takes the chip away. The page applies the filters itself.
                         Its phone form (v5.2.0, Q-08, filterBar({ drawer: true })): "Filtres (n)" opens
                         the chips in a bottom sheet; "Effacer" sends a cancelable "ud-filter-clear"
                         { fields }.
   ud-list-row           a static row (data-static, Δ-261): Space on its title presses its first control
                         that works (v5.2.0, Q-13); its controls stay in the Tab order.
   ud-code-block         markup only (v5.1.0, Δ-283): the code exactly as written; its copy is a ud-copy.
   ud-metric-card        markup only (v5.1.0, Δ-284): MetricCard's figure, change, arrow and hidden word.
   ud-breadcrumbs, ud-description-list, ud-pagination
                         markup only (v5.2.0, Q-16): the markup tools wrote by hand. Pagination
                         without href writes buttons with data-page for the page's own script.
   ud-metric-group       markup only (v5.2.0, Δ-306): several metric cards in one surface, 1px lines between.
   ud-appearance         the Appearance section (v5.2.0): shows the choice kept under data-storage-key,
                         applies each choice on <html> (data-theme, data-density) and keeps it.
   ud-board              marks the end that hides columns (data-overflow-end, and data-overflow-start
                         once scrolled), which fades (v5.2.0); no moves.

   udStatic.open(id), udStatic.close(id)   open or close a ud-dialog or ud-sheet from a script.
   udStatic.markup.<part>(options)         the markup as a string, for parts built at runtime: dialog,
                                           sheet, confirm, toastRegion, choiceGroup, swatchPicker,
                                           productTile, copyButton, checkbox, kbd, filterBar,
                                           filterChip, filterAdd, codeBlock, metricCard,
                                           breadcrumbs, descriptionList, pagination, listRow,
                                           metricGroup, appearance. The generators' Python helpers
                                           (dist/py/udstatic) write the same bytes.

   Words follow <html lang>: French, or English for en. */
import { mount as mountAlerts } from "./alert"
import { markup as appearanceMarkup, mount as mountAppearance } from "./appearance"
import { mount as mountBoards } from "./board"
import { markup as breadcrumbsMarkup } from "./breadcrumbs"
import { markup as checkboxMarkup, mount as mountCheckboxes } from "./checkbox"
import { markup as choiceGroupMarkup, mount as mountChoiceGroups, swatchMarkup } from "./choice-group"
import { markup as codeBlockMarkup } from "./code-block"
import { markup as copyMarkup, mount as mountCopy } from "./copy"
import { markup as descriptionListMarkup } from "./description-list"
import { close, confirmMarkup, markup as dialogMarkup, mount as mountDialogs, open, sheetMarkup } from "./dialog"
import { addMarkup as filterAddMarkup, barMarkup as filterBarMarkup, chipMarkup as filterChipMarkup, mount as mountFilterBars } from "./filter-bar"
import { markup as kbdMarkup, mount as mountKbd } from "./kbd"
import { markup as listRowMarkup, mount as mountListRows } from "./list-row"
import { markup as paginationMarkup } from "./pagination"
import { groupMarkup as metricGroupMarkup, markup as metricCardMarkup } from "./metric-card"
import { markup as productTileMarkup } from "./product-tile"
import { mount as mountToasts, redoLast, toast, markup as toastRegionMarkup, undoLast } from "./toast"
import { undoStack } from "../../registry/new-york/ui/undo-core"

/** Mounts every static part inside root (the document by default). Safe to call again: a part mounts once. */
function mount(root: ParentNode = document): void {
  mountDialogs(root)
  mountToasts(root)
  mountChoiceGroups(root)
  mountAppearance(root)
  mountCopy(root)
  mountCheckboxes(root)
  mountKbd(root)
  mountAlerts(root)
  mountFilterBars(root)
  mountListRows(root)
  mountBoards(root)
}

const udStatic = {
  mount,
  open,
  close,
  toast,
  /** Undoes the newest change on the stack, as Ctrl or Cmd+Z does. */
  undo: undoLast,
  /** Redoes the newest undone change, as Ctrl or Cmd+Shift+Z and Ctrl+Y do (wave 5 slice 4, W3-36). */
  redo: redoLast,
  undoStack,
  markup: {
    dialog: dialogMarkup,
    sheet: sheetMarkup,
    confirm: confirmMarkup,
    toastRegion: toastRegionMarkup,
    choiceGroup: choiceGroupMarkup,
    swatchPicker: swatchMarkup,
    productTile: productTileMarkup,
    copyButton: copyMarkup,
    checkbox: checkboxMarkup,
    kbd: kbdMarkup,
    filterBar: filterBarMarkup,
    filterChip: filterChipMarkup,
    filterAdd: filterAddMarkup,
    codeBlock: codeBlockMarkup,
    metricCard: metricCardMarkup,
    breadcrumbs: breadcrumbsMarkup,
    descriptionList: descriptionListMarkup,
    pagination: paginationMarkup,
    listRow: listRowMarkup,
    metricGroup: metricGroupMarkup,
    appearance: appearanceMarkup,
  },
}

declare global {
  interface Window {
    udStatic: typeof udStatic
  }
}

window.udStatic = udStatic

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => mount(document), { once: true })
else mount(document)
