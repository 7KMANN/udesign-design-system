/* UDesign static parts for pages without React, built to dist/ud-static.js (npm run build). Wave 2,
D-83: the script modules of the static twins, a sibling of dist/ud-gallery.js (D-54), which stays its
own file. Each part's look is its ud-* class in dist/tokens.css; where a part has behaviour, it runs the
React twin's own core (registry/new-york/ui/choice-group-core.ts, undo-core.ts, copy-core.ts), so the
two cannot drift. No Swiper, no React, no network.

<link rel="stylesheet" href="tokens.css">
<script src="ud-static.js" defer><\/script>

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
/* Built from js/static/*.ts and registry/new-york/ui/choice-group-core.ts, undo-core.ts and copy-core.ts by npm run build. Do not edit. */
(function() {
	//#region js/static/html.ts
	var ESCAPES = {
		"&": "&amp;",
		"<": "&lt;",
		">": "&gt;",
		"\"": "&quot;",
		"'": "&#x27;"
	};
	/** Text or an attribute value, escaped as Python's html.escape(value, quote=True). */
	function esc(value) {
		return String(value !== null && value !== void 0 ? value : "").replace(/[&<>"']/g, (char) => ESCAPES[char]);
	}
	/** One attribute with its leading space, or nothing. */
	function attr(name, value) {
		if (value === null || value === void 0 || value === false) return "";
		if (value === true) return ` ${name}`;
		return ` ${name}="${esc(value)}"`;
	}
	/** The language of the words: the nearest lang above the element, else <html lang>; English when it starts with "en", French otherwise. */
	function pageLanguage(from, doc = typeof document === "undefined" ? void 0 : document) {
		var _ref, _from$closest$getAttr, _from$closest;
		const lang = (_ref = (_from$closest$getAttr = from === null || from === void 0 || (_from$closest = from.closest("[lang]")) === null || _from$closest === void 0 ? void 0 : _from$closest.getAttribute("lang")) !== null && _from$closest$getAttr !== void 0 ? _from$closest$getAttr : doc === null || doc === void 0 ? void 0 : doc.documentElement.lang) !== null && _ref !== void 0 ? _ref : "";
		return /^en/i.test(lang) ? "en" : "fr";
	}
	/** Every element in root, root itself included, that matches the selector. */
	function within(root, selector) {
		const found = Array.from(root.querySelectorAll(selector));
		if (root instanceof Element && root.matches(selector)) found.unshift(root);
		return found;
	}
	/** Marks an element as mounted by one module; false when it already was. */
	function claim(element, module) {
		const key = `udStatic${module}`;
		const data = element.dataset;
		if (!data || data[key] === "") return false;
		data[key] = "";
		return true;
	}
	//#endregion
	//#region js/static/alert.ts
	var WORDS = {
		fr: "Fermer",
		en: "Close"
	};
	var FOCUSABLE = "a[href], button:not([disabled]), input:not([disabled]):not([type=\"hidden\"]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex=\"-1\"])";
	/** The next control after the alert in the page, else the one before it. */
	function neighbour(alert) {
		var _before;
		const all = Array.from(alert.ownerDocument.querySelectorAll(FOCUSABLE)).filter((node) => !alert.contains(node) && node.getClientRects().length > 0);
		const after = all.find((node) => alert.compareDocumentPosition(node) & Node.DOCUMENT_POSITION_FOLLOWING);
		if (after) return after;
		const before = all.filter((node) => alert.compareDocumentPosition(node) & Node.DOCUMENT_POSITION_PRECEDING);
		return (_before = before[before.length - 1]) !== null && _before !== void 0 ? _before : null;
	}
	/** Names each dismiss and hides its alert when pressed. */
	function mount$11(root) {
		for (const button of within(root, ".ud-alert > .ud-alert-dismiss")) {
			var _button$textContent;
			if (!claim(button, "AlertDismiss")) continue;
			if (!button.hasAttribute("aria-label") && !((_button$textContent = button.textContent) === null || _button$textContent === void 0 ? void 0 : _button$textContent.trim())) button.setAttribute("aria-label", WORDS[pageLanguage(button)]);
			button.addEventListener("click", () => {
				const alert = button.closest(".ud-alert");
				if (!alert) return;
				if (!alert.dispatchEvent(new CustomEvent("ud-dismiss", {
					bubbles: true,
					cancelable: true
				}))) return;
				const next = alert.ownerDocument.activeElement === button ? neighbour(alert) : null;
				alert.hidden = true;
				next === null || next === void 0 || next.focus();
			});
		}
	}
	//#endregion
	//#region registry/new-york/ui/appearance-core.ts
	var APPEARANCE_WORDS = {
		fr: {
			title: "Apparence",
			description: "S’applique à tout l’outil, sur cet appareil.",
			descriptionAccount: "S’applique à tout l’outil, sur cet appareil et dans votre compte.",
			theme: "Thème",
			light: "Clair",
			dark: "Sombre",
			system: "Système",
			themeNote: "Système suit le réglage clair ou sombre de l’appareil.",
			density: "Densité",
			automatic: "Automatique",
			standard: "Standard",
			compact: "Compacte",
			densityNote: "La hauteur des rangées des tableaux sur un ordinateur, 44 px en Standard et 36 px en Compacte.",
			automaticNote: "Automatique met {screens} en 36 px et le reste en {rest} px.",
			touchNote: "Un écran tactile garde 44 px.",
			shortcuts: "Raccourcis d’une touche",
			shortcutsHelp: "J, K, X et les autres lettres agissent sans Ctrl. Désactivez-les si elles vous gênent."
		},
		en: {
			title: "Appearance",
			description: "Applies to the whole tool, on this device.",
			descriptionAccount: "Applies to the whole tool, on this device and in your account.",
			theme: "Theme",
			light: "Light",
			dark: "Dark",
			system: "System",
			themeNote: "System follows the device’s light or dark setting.",
			density: "Density",
			automatic: "Automatic",
			standard: "Standard",
			compact: "Compact",
			densityNote: "The height of table rows on a computer, 44 px in Standard and 36 px in Compact.",
			automaticNote: "Automatic sets {screens} at 36 px and the rest at {rest} px.",
			touchNote: "A touch screen keeps 44 px.",
			shortcuts: "Single-key shortcuts",
			shortcutsHelp: "J, K, X and the other letters act without Ctrl. Turn them off if they get in your way."
		}
	};
	/** The storage key both twins use by default, the hook's own (appearance-script.tsx). */
	var APPEARANCE_DEFAULT_KEY = "ud-appearance";
	var DARK = "(prefers-color-scheme: dark)";
	/** The one order: light, dark, system. */
	var APPEARANCE_THEMES = [
		"light",
		"dark",
		"system"
	];
	/** The theme's choices, in the one order. */
	function themeChoices(words) {
		return APPEARANCE_THEMES.map((value) => ({
			value,
			label: words[value]
		}));
	}
	/** The density's choices: Automatique first only for a product with a screen that opens compact (D-11 amended). */
	function densityChoices(words, automatic) {
		const fixed = [{
			value: "default",
			label: words.standard
		}, {
			value: "compact",
			label: words.compact
		}];
		return automatic ? [{
			value: "auto",
			label: words.automatic
		}, ...fixed] : fixed;
	}
	/** The density's note: the heights, what Automatique keeps compact when it is offered, and touch. */
	function densityNote(words, compactScreens, defaultDensity) {
		const rest = defaultDensity === "compact" ? "36" : "44";
		const automatic = compactScreens ? ` ${words.automaticNote.replace("{screens}", () => compactScreens).replace("{rest}", () => rest)}` : "";
		return `${words.densityNote}${automatic} ${words.touchNote}`;
	}
	/**
	* The density the choice shows: the stored one where Automatique is offered; otherwise, while the
	* person has not chosen, the one in effect, the product's.
	*/
	function shownDensity(density, automatic, defaultDensity) {
		if (automatic || density !== "auto") return density;
		return defaultDensity;
	}
	/** What the storage holds under key, each value checked; nothing when it holds nothing readable. */
	function readAppearance(storage, key) {
		if (!storage) return {};
		try {
			var _storage$getItem;
			const value = JSON.parse((_storage$getItem = storage.getItem(key)) !== null && _storage$getItem !== void 0 ? _storage$getItem : "null");
			if (!value || typeof value !== "object") return {};
			const out = {};
			if (value.theme === "light" || value.theme === "dark" || value.theme === "system") out.theme = value.theme;
			if (value.density === "auto" || value.density === "default" || value.density === "compact") out.density = value.density;
			if (value.singleKeys === "on" || value.singleKeys === "off") out.singleKeys = value.singleKeys;
			return out;
		} catch {
			return {};
		}
	}
	/** The light or dark a theme asks for, System by the device. */
	function resolveTheme(theme, view = typeof window === "undefined" ? void 0 : window) {
		if (theme !== "system") return theme;
		return typeof (view === null || view === void 0 ? void 0 : view.matchMedia) === "function" && view.matchMedia(DARK).matches ? "dark" : "light";
	}
	/** The query System follows. */
	var APPEARANCE_DARK_QUERY = DARK;
	/**
	* Writes the setting on root, as use-appearance.ts's applyAppearance does (a test holds the two
	* equal): data-theme, data-density for a chosen density (none for "auto"), data-density-default when
	* the product's own density is compact, data-single-keys="off" when the single keys are off.
	*/
	function writeAppearance(root, theme, density, defaultDensity = "default", singleKeys = "on") {
		root.setAttribute("data-theme", theme);
		if (defaultDensity === "compact") root.setAttribute("data-density-default", "compact");
		else root.removeAttribute("data-density-default");
		if (density === "auto") root.removeAttribute("data-density");
		else root.setAttribute("data-density", density);
		if (singleKeys === "off") root.setAttribute("data-single-keys", "off");
		else root.removeAttribute("data-single-keys");
	}
	//#endregion
	//#region registry/new-york/ui/choice-group-core.ts
	var MAX_COLUMNS = 12;
	var CHOICE_RANGES = [
		{
			from: 0,
			fit: 1,
			most: 1
		},
		{
			from: 8.5,
			fit: 2,
			most: 2
		},
		{
			from: 9.25,
			fit: 2,
			most: 3
		},
		...Array.from({ length: MAX_COLUMNS - 2 }, (_, i) => ({
			from: 4.5 * (i + 3) - .5,
			fit: i + 3,
			most: Math.min(i + 4, MAX_COLUMNS)
		}))
	];
	/**
	* The columns for `count` choices in a range. One row when every choice gets 4rem. Otherwise
	* rows of one count, the last at most one shorter, never one choice alone on a row, in the
	* fewest rows, with cells down to the touch target. Rows of one count give way when they would
	* take two rows or more over filling the rows, as a long list would: the rows then fill, the
	* last never alone. One row of touch-sized cells serves when no rows of one count exist, and a
	* lone last choice is left only where nothing else fits.
	*/
	function choiceColumns(count, { fit, most }) {
		if (count <= fit) return Math.max(count, 1);
		const rows = (columns) => Math.ceil(count / columns);
		const last = (columns) => count - (rows(columns) - 1) * columns;
		const widest = (keep) => {
			for (let columns = Math.min(most, count - 1); columns >= 2; columns -= 1) if (keep(columns)) return columns;
			return 0;
		};
		const even = widest((c) => last(c) >= c - 1 && last(c) >= 2);
		const filled = widest((c) => last(c) >= 2);
		if (even && (!filled || rows(even) <= rows(filled) + 1)) return even;
		if (count <= most) return count;
		return filled || Math.max(Math.min(most, count), 1);
	}
	/** The column count of each range, as the custom properties the stylesheet reads: --choice-columns-1 to -13. */
	function choiceColumnVars(count) {
		return CHOICE_RANGES.map((range, i) => [`--choice-columns-${i + 1}`, choiceColumns(count, range)]);
	}
	/**
	* Where the parent's width comes from its content (a table cell, an inline-block), the group, a
	* size container, would be 0px wide: it asks for three touch targets instead (9.25rem), or one row
	* of its choices where that is narrower, in rem. Never a full row: the width it asks for is also
	* its least, so a grid's plain div, a fieldset or a dialog on a phone could not hold it.
	*/
	function choiceIntrinsic(count, variant) {
		const row = variant === "swatch" ? count * 3.25 - .5 : count * 4.5 - .5;
		return Math.min(Math.max(row, 2.75), 9.25);
	}
	var STEP = {
		ArrowRight: 1,
		ArrowDown: 1,
		ArrowLeft: -1,
		ArrowUp: -1
	};
	/**
	* The key a radio group handles, as the next index among `length` choices that can be chosen now,
	* from the one at `at`: the arrows move and wrap, Home and End jump. null for a key it leaves alone
	* (any other key, or one held with a modifier), which the group must not stop.
	*/
	function choiceKeyTarget(event, at, length) {
		if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return null;
		if (at < 0 || length < 1) return null;
		if (event.key === "Home") return 0;
		if (event.key === "End") return length - 1;
		const step = STEP[event.key];
		if (!step) return null;
		return (at + step + length) % length;
	}
	/** The words a choice that cannot be had adds to its name, by language. */
	var CHOICE_WORDS = {
		fr: { unavailable: "indisponible" },
		en: { unavailable: "unavailable" }
	};
	//#endregion
	//#region js/static/choice-group.ts
	/** The id of a group's note: the group's id, else its name, plus "-note". */
	var noteIdOf = (options) => {
		var _ref, _options$id;
		return `${(_ref = (_options$id = options.id) !== null && _options$id !== void 0 ? _options$id : options.name) !== null && _ref !== void 0 ? _ref : "ud-choice"}-note`;
	};
	/** The id of a row's description: the group's id, else its name, plus "-description-" and the row's index. */
	var descriptionIdOf = (options, index) => {
		var _ref2, _options$id2;
		return `${(_ref2 = (_options$id2 = options.id) !== null && _options$id2 !== void 0 ? _options$id2 : options.name) !== null && _ref2 !== void 0 ? _ref2 : "ud-choice"}-description-${index}`;
	};
	var filled = (text) => text !== void 0 && text !== null && String(text).trim() !== "";
	function choiceMarkup(choice, index, options, chosen, stop, unavailableWord) {
		const unavailable = Boolean(choice.disabled);
		const { variant } = options;
		const detailed = variant === "rows" && filled(choice.detail);
		const descriptionId = variant === "rows" && filled(choice.description) ? descriptionIdOf(options, index) : null;
		const name = [
			choice.label,
			detailed ? choice.detail : null,
			unavailable ? unavailableWord : null
		].filter((part) => part !== null).join(", ");
		const needsName = variant !== "button" && variant !== "segmented" || unavailable;
		const open = `<button class="ud-choice" type="button" role="radio" data-slot="choice-group-item"${attr("value", choice.value)}${attr("aria-checked", choice.value === chosen ? "true" : "false")}${attr("tabindex", choice.value === stop ? "0" : "-1")}${attr("data-unavailable", unavailable ? "true" : null)}${attr("disabled", unavailable || Boolean(options.disabled))}${attr("aria-label", needsName ? name : null)}${attr("aria-describedby", descriptionId)}>`;
		let inner;
		if (variant === "swatch") {
			var _choice$swatch;
			inner = `<span class="ud-choice-swatch"${attr("style", `--swatch: ${((_choice$swatch = choice.swatch) !== null && _choice$swatch !== void 0 ? _choice$swatch : "transparent").replace(/[;{}]/g, "")}`)}></span>`;
		} else if (variant === "rows") inner = `<span class="ud-choice-mark"></span><span class="ud-choice-label">${esc(choice.label)}</span>${detailed ? `<span class="ud-choice-detail">${esc(choice.detail)}</span>` : ""}${descriptionId ? `<span class="ud-choice-description"${attr("id", descriptionId)}>${esc(choice.description)}</span>` : ""}`;
		else if (variant === "segmented") inner = `<span class="ud-choice-label"${attr("data-text", choice.label)}>${esc(choice.label)}</span>`;
		else inner = `<span class="ud-choice-label">${esc(choice.label)}</span>`;
		return `${open}${inner}</button>`;
	}
	/** The group as a string. */
	function markup$13(options) {
		var _options$variant, _options$lang, _options$unavailableL, _options$value, _available$;
		const variant = (_options$variant = options.variant) !== null && _options$variant !== void 0 ? _options$variant : "button";
		const lang = (_options$lang = options.lang) !== null && _options$lang !== void 0 ? _options$lang : "fr";
		const unavailableWord = (_options$unavailableL = options.unavailableLabel) !== null && _options$unavailableL !== void 0 ? _options$unavailableL : CHOICE_WORDS[lang].unavailable;
		const available = options.choices.filter((choice) => !choice.disabled);
		const value = (_options$value = options.value) !== null && _options$value !== void 0 ? _options$value : null;
		const chosen = value !== null && available.some((choice) => choice.value === value) ? value : null;
		const stop = chosen !== null && chosen !== void 0 ? chosen : options.disabled ? void 0 : (_available$ = available[0]) === null || _available$ === void 0 ? void 0 : _available$.value;
		const noteId = options.note ? noteIdOf(options) : null;
		const columns = variant === "button" ? choiceColumnVars(options.choices.length).map(([name, count]) => `${name}: ${count}`).join("; ") : null;
		const intrinsic = choiceIntrinsic(options.choices.length, variant);
		const items = options.choices.map((choice, index) => choiceMarkup(choice, index, {
			...options,
			variant
		}, chosen, stop, unavailableWord)).join("");
		return `<div class="ud-choice-group"${attr("id", options.id)} data-slot="choice-group"${attr("data-variant", variant)}${attr("data-name", options.name)}${attr("style", `--choice-intrinsic: ${intrinsic}rem`)}><div class="ud-choice-group-items" role="radiogroup" data-slot="choice-group-items"${attr("data-variant", variant)}${attr("aria-label", options.label)}${attr("aria-labelledby", options.labelledBy)}${attr("aria-describedby", noteId)}${attr("aria-disabled", options.disabled ? "true" : null)}${attr("style", columns)}>` + items + `</div>` + (options.note ? `<p class="ud-choice-group-note"${attr("id", noteId)}>${esc(options.note)}</p>` : "") + (options.name && chosen !== null ? `<input type="hidden"${attr("name", options.name)}${attr("value", chosen)}${attr("disabled", Boolean(options.disabled))}>` : "") + `</div>`;
	}
	/** A product's colours as round swatches: the swatch variant, its name in words for a screen reader. */
	function swatchMarkup(options) {
		return markup$13({
			...options,
			variant: "swatch"
		});
	}
	/** Marks a choice chosen, and its hidden input, with no change event: for a script that shows a kept value. */
	function select(group, value) {
		const button = Array.from(group.querySelectorAll("[role=\"radio\"]")).find((choice) => choice.value === value);
		if (button) mark$1(group, button);
	}
	function mark$1(group, button) {
		var _group$getAttribute, _group$querySelector;
		const items = group.querySelector("[role=\"radiogroup\"]");
		if (!items || button.disabled) return;
		const value = button.value;
		for (const choice of Array.from(items.querySelectorAll("[role=\"radio\"]"))) {
			const on = choice === button;
			choice.setAttribute("aria-checked", on ? "true" : "false");
			choice.tabIndex = on ? 0 : -1;
		}
		const name = (_group$getAttribute = group.getAttribute("data-name")) !== null && _group$getAttribute !== void 0 ? _group$getAttribute : (_group$querySelector = group.querySelector("input[type=\"hidden\"]")) === null || _group$querySelector === void 0 ? void 0 : _group$querySelector.name;
		if (name) {
			let input = group.querySelector("input[type=\"hidden\"]");
			if (!input) {
				input = group.ownerDocument.createElement("input");
				input.type = "hidden";
				input.name = name;
				group.appendChild(input);
			}
			input.value = value;
		}
	}
	function choose(group, button, focus) {
		if (!group.querySelector("[role=\"radiogroup\"]") || button.disabled) return;
		const changed = button.getAttribute("aria-checked") !== "true";
		mark$1(group, button);
		if (focus) button.focus();
		if (changed) group.dispatchEvent(new CustomEvent("change", {
			bubbles: true,
			detail: { value: button.value }
		}));
	}
	/** Mounts every ud-choice-group in root: the keys, the clicks, the columns where the markup has none. */
	function mount$10(root) {
		for (const group of within(root, ".ud-choice-group")) {
			var _group$getAttribute2;
			if (!claim(group, "ChoiceGroup")) continue;
			const items = group.querySelector("[role=\"radiogroup\"]");
			if (!items) continue;
			const variant = (_group$getAttribute2 = group.getAttribute("data-variant")) !== null && _group$getAttribute2 !== void 0 ? _group$getAttribute2 : "button";
			const buttons = () => Array.from(items.querySelectorAll("[role=\"radio\"]"));
			const all = buttons();
			if (!group.style.getPropertyValue("--choice-intrinsic")) group.style.setProperty("--choice-intrinsic", `${choiceIntrinsic(all.length, variant)}rem`);
			if (variant === "button" && !items.style.getPropertyValue("--choice-columns-1")) for (const [name, count] of choiceColumnVars(all.length)) items.style.setProperty(name, String(count));
			const word = CHOICE_WORDS[pageLanguage(group)].unavailable;
			for (const button of all) if (button.getAttribute("data-unavailable") === "true" && !button.hasAttribute("aria-label")) {
				var _button$textContent$t, _button$textContent;
				button.setAttribute("aria-label", `${(_button$textContent$t = (_button$textContent = button.textContent) === null || _button$textContent === void 0 ? void 0 : _button$textContent.trim()) !== null && _button$textContent$t !== void 0 ? _button$textContent$t : ""}, ${word}`);
			}
			if (all.filter((button) => button.getAttribute("tabindex") === "0").length !== 1) {
				var _all$find;
				const first = (_all$find = all.find((button) => button.getAttribute("aria-checked") === "true" && !button.disabled)) !== null && _all$find !== void 0 ? _all$find : all.find((button) => !button.disabled);
				for (const button of all) button.tabIndex = button === first ? 0 : -1;
			}
			items.addEventListener("click", (event) => {
				const button = event.target.closest("[role=\"radio\"]");
				if (button && items.contains(button)) choose(group, button, false);
			});
			items.addEventListener("keydown", (event) => {
				const open = buttons().filter((button) => !button.disabled);
				const target = choiceKeyTarget(event, open.indexOf(event.target), open.length);
				if (target === null) return;
				event.preventDefault();
				event.stopPropagation();
				choose(group, open[target], true);
			});
		}
	}
	//#endregion
	//#region js/static/appearance.ts
	/** The section as a string. */
	function markup$12(options = {}) {
		var _options$lang, _options$id, _options$defaultTheme, _options$heading, _options$storageKey;
		const lang = (_options$lang = options.lang) !== null && _options$lang !== void 0 ? _options$lang : "fr";
		const words = APPEARANCE_WORDS[lang];
		const base = (_options$id = options.id) !== null && _options$id !== void 0 ? _options$id : "ud-appearance";
		const defaultTheme = (_options$defaultTheme = options.defaultTheme) !== null && _options$defaultTheme !== void 0 ? _options$defaultTheme : "system";
		const defaultDensity = options.defaultDensity === "compact" ? "compact" : "default";
		const heading = (_options$heading = options.heading) !== null && _options$heading !== void 0 ? _options$heading : true;
		const automatic = Boolean(options.compactScreens);
		const tag = heading ? "section" : "div";
		const field = (name, label, group) => `<div class="ud-appearance-field"${attr("data-field", name)}><span class="ud-appearance-label"${attr("id", `${base}-${name}-label`)}>${esc(label)}</span>${group}</div>`;
		return `<${tag} class="ud-appearance" data-slot="appearance-settings"${attr("data-storage-key", (_options$storageKey = options.storageKey) !== null && _options$storageKey !== void 0 ? _options$storageKey : APPEARANCE_DEFAULT_KEY)}${attr("data-default-theme", defaultTheme === "system" ? null : defaultTheme)}${attr("data-default-density", defaultDensity === "compact" ? "compact" : null)}${attr("aria-labelledby", heading ? `${base}-title` : null)}>` + (heading ? `<div class="ud-appearance-header"><h2 class="ud-h2 ud-appearance-title"${attr("id", `${base}-title`)}>${esc(words.title)}</h2><p class="ud-appearance-description">${esc(options.account ? words.descriptionAccount : words.description)}</p></div>` : "") + field("theme", words.theme, markup$13({
			id: `${base}-theme`,
			variant: "segmented",
			labelledBy: `${base}-theme-label`,
			choices: themeChoices(words),
			value: defaultTheme,
			note: words.themeNote,
			lang
		})) + (options.density === false ? "" : field("density", words.density, markup$13({
			id: `${base}-density`,
			variant: "segmented",
			labelledBy: `${base}-density-label`,
			choices: densityChoices(words, automatic),
			value: automatic ? "auto" : defaultDensity,
			note: densityNote(words, options.compactScreens, defaultDensity),
			lang
		}))) + `</${tag}>`;
	}
	var storageOf = (view) => {
		try {
			return view.localStorage;
		} catch {
			return null;
		}
	};
	/** Mounts every ud-appearance in root: shows the kept choice, applies each choice on <html>, keeps it. */
	function mount$9(root) {
		for (const section of within(root, ".ud-appearance")) {
			var _group, _media$addEventListen;
			if (!claim(section, "Appearance")) continue;
			const doc = section.ownerDocument;
			const view = doc.defaultView;
			if (!view) continue;
			const key = section.getAttribute("data-storage-key") || "ud-appearance";
			const preset = section.getAttribute("data-default-theme");
			const defaultTheme = preset === "light" || preset === "dark" ? preset : "system";
			const defaultDensity = section.getAttribute("data-default-density") === "compact" ? "compact" : "default";
			const group = (name) => section.querySelector(`[data-field="${name}"] .ud-choice-group`);
			const automatic = Boolean((_group = group("density")) === null || _group === void 0 ? void 0 : _group.querySelector("[role=\"radio\"][value=\"auto\"]"));
			let state = {
				theme: defaultTheme,
				density: "auto",
				singleKeys: "on"
			};
			const read = () => {
				var _stored$theme, _stored$density, _stored$singleKeys;
				const stored = readAppearance(storageOf(view), key);
				state = {
					theme: (_stored$theme = stored.theme) !== null && _stored$theme !== void 0 ? _stored$theme : defaultTheme,
					density: (_stored$density = stored.density) !== null && _stored$density !== void 0 ? _stored$density : "auto",
					singleKeys: (_stored$singleKeys = stored.singleKeys) !== null && _stored$singleKeys !== void 0 ? _stored$singleKeys : "on"
				};
			};
			const show = () => {
				const theme = group("theme");
				const density = group("density");
				if (theme) select(theme, state.theme);
				if (density) select(density, shownDensity(state.density, automatic, defaultDensity));
			};
			const apply = () => writeAppearance(doc.documentElement, resolveTheme(state.theme, view), state.density, defaultDensity, state.singleKeys);
			read();
			show();
			apply();
			section.addEventListener("change", (event) => {
				var _event$target$closest, _event$detail;
				const field = (_event$target$closest = event.target.closest("[data-field]")) === null || _event$target$closest === void 0 ? void 0 : _event$target$closest.getAttribute("data-field");
				const value = (_event$detail = event.detail) === null || _event$detail === void 0 ? void 0 : _event$detail.value;
				if (!value || field !== "theme" && field !== "density") return;
				state = field === "theme" ? {
					...state,
					theme: value
				} : {
					...state,
					density: value
				};
				try {
					var _storageOf;
					(_storageOf = storageOf(view)) === null || _storageOf === void 0 || _storageOf.setItem(key, JSON.stringify(state));
				} catch {}
				apply();
			});
			view.addEventListener("storage", (event) => {
				if (event.key !== key) return;
				read();
				show();
				apply();
			});
			const media = typeof view.matchMedia === "function" ? view.matchMedia(APPEARANCE_DARK_QUERY) : null;
			media === null || media === void 0 || (_media$addEventListen = media.addEventListener) === null || _media$addEventListen === void 0 || _media$addEventListen.call(media, "change", () => {
				if (state.theme === "system") apply();
			});
		}
	}
	//#endregion
	//#region registry/new-york/ui/overflow-edges.ts
	/** A pixel of rounding is no overflow. */
	var SLACK = 1;
	function mark(element, name, on) {
		if (on === element.hasAttribute(name)) return;
		if (on) element.setAttribute(name, "");
		else element.removeAttribute(name);
	}
	/** Marks the ends of element that hide content, now and as it scrolls or changes size. */
	function watchOverflowEdges(element) {
		const update = () => {
			const scrolled = Math.abs(element.scrollLeft);
			const hidden = element.scrollWidth - element.clientWidth;
			mark(element, "data-overflow-start", scrolled > SLACK);
			mark(element, "data-overflow-end", hidden - scrolled > SLACK);
		};
		update();
		element.addEventListener("scroll", update, { passive: true });
		let resize = null;
		let children = null;
		if (typeof ResizeObserver !== "undefined") {
			const observer = new ResizeObserver(update);
			resize = observer;
			observer.observe(element);
			for (const child of Array.from(element.children)) observer.observe(child);
			if (typeof MutationObserver !== "undefined") {
				children = new MutationObserver((records) => {
					for (const record of records) record.addedNodes.forEach((node) => node instanceof Element && observer.observe(node));
					update();
				});
				children.observe(element, { childList: true });
			}
		}
		return {
			update,
			stop: () => {
				element.removeEventListener("scroll", update);
				resize === null || resize === void 0 || resize.disconnect();
				children === null || children === void 0 || children.disconnect();
				mark(element, "data-overflow-start", false);
				mark(element, "data-overflow-end", false);
			}
		};
	}
	//#endregion
	//#region js/static/board.ts
	/** Marks the ends of every ud-board in root that hide columns, as it scrolls or changes size. */
	function mount$8(root) {
		for (const board of within(root, ".ud-board")) if (claim(board, "Board")) watchOverflowEdges(board);
	}
	//#endregion
	//#region js/static/breadcrumbs.ts
	/** The registry's BREADCRUMBS_WORDS, the nav's name (tests/components/panels-polish.test.tsx holds them equal). */
	var BREADCRUMBS_WORDS = {
		fr: { label: "Fil d'Ariane" },
		en: { label: "Breadcrumb" }
	};
	/** The trail as a string. */
	function markup$11({ items, label, lang = "fr" }) {
		const crumbs = items.map((item, index) => {
			const own = esc(item.label);
			if (index === items.length - 1) return `<li><span aria-current="page">${own}</span></li>`;
			return item.href ? `<li><a${attr("href", item.href)}>${own}</a></li>` : `<li><span>${own}</span></li>`;
		}).join("");
		return `<nav class="ud-breadcrumbs"${attr("aria-label", label !== null && label !== void 0 ? label : BREADCRUMBS_WORDS[lang].label)}><ol>${crumbs}</ol></nav>`;
	}
	//#endregion
	//#region js/static/checkbox.ts
	/** The box, in its label when it has one, as a string. */
	function markup$10(options) {
		const input = `<input class="ud-checkbox" type="checkbox"${attr("id", options.id)}${attr("name", options.name)}${attr("value", options.value)}${attr("checked", Boolean(options.checked))}${attr("disabled", Boolean(options.disabled))}${attr("data-indeterminate", options.indeterminate ? "true" : null)}${attr("aria-label", options.ariaLabel)}>`;
		if (options.label === void 0) return input;
		return `<label class="ud-checkbox-field">${input}<span>${esc(options.label)}</span></label>`;
	}
	/** Starts each box marked data-indeterminate in the "some" state. */
	function mount$7(root) {
		for (const input of within(root, "input.ud-checkbox[data-indeterminate=\"true\"]")) {
			if (!claim(input, "Checkbox")) continue;
			input.indeterminate = true;
		}
	}
	//#endregion
	//#region registry/new-york/ui/copy-core.ts
	var COPY_WORDS = {
		fr: {
			copy: "Copier",
			copied: "Copié",
			failed: "Copie impossible"
		},
		en: {
			copy: "Copy",
			copied: "Copied",
			failed: "Couldn't copy"
		}
	};
	/**
	* The language of the words: the nearest lang above the element, else <html lang>. English when it
	* starts with "en", French otherwise, as the gallery's words.
	*/
	function copyLanguage(from, doc = typeof document === "undefined" ? void 0 : document) {
		var _ref, _from$closest$getAttr, _from$closest;
		const lang = (_ref = (_from$closest$getAttr = from === null || from === void 0 || (_from$closest = from.closest("[lang]")) === null || _from$closest === void 0 ? void 0 : _from$closest.getAttribute("lang")) !== null && _from$closest$getAttr !== void 0 ? _from$closest$getAttr : doc === null || doc === void 0 ? void 0 : doc.documentElement.lang) !== null && _ref !== void 0 ? _ref : "";
		return /^en/i.test(lang) ? "en" : "fr";
	}
	/** Writes the text to the clipboard. Resolves true when it was written, false when it was not. */
	async function copyText(text, nav = typeof navigator === "undefined" ? void 0 : navigator) {
		try {
			var _nav$clipboard;
			if (!(nav === null || nav === void 0 || (_nav$clipboard = nav.clipboard) === null || _nav$clipboard === void 0 ? void 0 : _nav$clipboard.writeText)) return false;
			await nav.clipboard.writeText(text);
			return true;
		} catch {
			return false;
		}
	}
	/** The text an element shows for copying: a field's value, or its text. */
	function textOf(element) {
		var _element$textContent$, _element$textContent;
		if (!element) return "";
		if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement) return element.value;
		return (_element$textContent$ = (_element$textContent = element.textContent) === null || _element$textContent === void 0 ? void 0 : _element$textContent.trim()) !== null && _element$textContent$ !== void 0 ? _element$textContent$ : "";
	}
	/** Selects the element's text where the page shows it, so the person can copy it by hand. */
	function selectText(element) {
		var _doc$defaultView;
		if (!element) return;
		if (element instanceof HTMLInputElement || element instanceof HTMLTextAreaElement) {
			element.focus();
			element.select();
			return;
		}
		const doc = element.ownerDocument;
		const selection = (_doc$defaultView = doc.defaultView) === null || _doc$defaultView === void 0 ? void 0 : _doc$defaultView.getSelection();
		if (!selection) return;
		const range = doc.createRange();
		range.selectNodeContents(element);
		selection.removeAllRanges();
		selection.addRange(range);
	}
	//#endregion
	//#region js/static/copy.ts
	/** The button as a string. */
	function markup$9(options) {
		var _options$lang, _options$variant, _options$value, _options$label;
		const words = COPY_WORDS[(_options$lang = options.lang) !== null && _options$lang !== void 0 ? _options$lang : "fr"];
		return `<button class="ud-btn ud-btn-${(_options$variant = options.variant) !== null && _options$variant !== void 0 ? _options$variant : "outline"} ud-copy" type="button"${attr("data-ud-copy", (_options$value = options.value) !== null && _options$value !== void 0 ? _options$value : options.fromId ? null : "")}${attr("data-ud-copy-from", options.fromId)}><span class="ud-copy-label">${esc((_options$label = options.label) !== null && _options$label !== void 0 ? _options$label : words.copy)}</span></button>`;
	}
	/** The one polite region the copy buttons of a page speak through. */
	function status(doc) {
		let region = doc.querySelector(".ud-copy-status");
		if (!region) {
			region = doc.createElement("div");
			region.className = "ud-copy-status";
			region.setAttribute("role", "status");
			doc.body.appendChild(region);
		}
		return region;
	}
	function say(doc, text) {
		const region = status(doc);
		region.textContent = "";
		window.setTimeout(() => {
			region.textContent = text;
		}, 50);
	}
	async function run(button) {
		var _label$textContent, _button$getAttribute;
		const doc = button.ownerDocument;
		const words = COPY_WORDS[copyLanguage(button)];
		const label = button.querySelector(".ud-copy-label");
		if (label && !button.hasAttribute("data-ud-copy-label")) button.setAttribute("data-ud-copy-label", (_label$textContent = label.textContent) !== null && _label$textContent !== void 0 ? _label$textContent : words.copy);
		const fromId = button.getAttribute("data-ud-copy-from");
		const source = fromId ? doc.getElementById(fromId) : null;
		const text = button.hasAttribute("data-ud-copy") ? (_button$getAttribute = button.getAttribute("data-ud-copy")) !== null && _button$getAttribute !== void 0 ? _button$getAttribute : "" : textOf(source);
		const ok = text !== "" && await copyText(text);
		button.setAttribute("data-state", ok ? "copied" : "failed");
		if (label) label.textContent = ok ? words.copied : words.failed;
		say(doc, ok ? words.copied : words.failed);
		if (!ok) selectText(source);
	}
	function rest(button) {
		if (!button.hasAttribute("data-state")) return;
		button.removeAttribute("data-state");
		const label = button.querySelector(".ud-copy-label");
		const saved = button.getAttribute("data-ud-copy-label");
		if (label && saved !== null) label.textContent = saved;
	}
	/** Mounts every ud-copy button in root, and the page's polite region. */
	function mount$6(root) {
		const buttons = within(root, "button.ud-copy");
		for (const button of buttons) {
			if (!claim(button, "Copy")) continue;
			button.addEventListener("click", () => void run(button));
			button.addEventListener("blur", () => rest(button));
			button.addEventListener("pointerleave", () => {
				if (button.ownerDocument.activeElement !== button) rest(button);
			});
		}
		const doc = root instanceof Document ? root : root.ownerDocument;
		if (doc && buttons.length > 0) status(doc);
	}
	//#endregion
	//#region js/static/code-block.ts
	/** The block as a string. */
	function markup$8(options) {
		const region = options.label ? `${attr("role", "region")}${attr("aria-label", options.label)}` : "";
		const copy = options.copy === false ? "" : markup$9({
			value: options.code,
			fromId: options.id,
			variant: "ghost",
			lang: options.lang
		});
		const cap = options.maxHeight ? attr("style", `--code-block-max-block-size: ${options.maxHeight.replace(/[;{}]/g, "")}`) : "";
		return `<div class="ud-code-block"${region}${attr("data-wrap", options.wrap === true)}${cap}><pre tabindex="0"><code${attr("id", options.id)}>${esc(options.code)}</code></pre>${copy}</div>`;
	}
	//#endregion
	//#region js/static/description-list.ts
	/** The list as a string. */
	function markup$7({ items, dense = false }) {
		const pairs = items.map((item) => `<dt>${esc(item.term)}</dt><dd>${esc(item.details)}</dd>`).join("");
		return `<dl class="ud-description-list${dense ? " ud-description-list-dense" : ""}">${pairs}</dl>`;
	}
	//#endregion
	//#region js/static/dialog.ts
	var DIALOG_WORDS = {
		fr: {
			close: "Fermer",
			cancel: "Annuler",
			failed: "L'action a échoué",
			region: "Notifications"
		},
		en: {
			close: "Close",
			cancel: "Cancel",
			failed: "The action failed",
			region: "Notifications"
		}
	};
	function header(id, title, description) {
		return `<div class="ud-dialog-header"><h2 class="ud-dialog-title"${attr("id", `${id}-title`)}>${esc(title)}</h2>${description ? `<p class="ud-dialog-description"${attr("id", `${id}-description`)}>${esc(description)}</p>` : ""}</div>`;
	}
	function frame(cls, size, options) {
		var _options$lang, _options$body, _options$closeLabel;
		const lang = (_options$lang = options.lang) !== null && _options$lang !== void 0 ? _options$lang : "fr";
		const sizeAttr = cls === "ud-dialog" ? attr("data-size", size) : attr("data-side", size);
		return `<dialog class="${cls}"${attr("id", options.id)}${sizeAttr}${attr("aria-labelledby", `${options.id}-title`)}${attr("aria-describedby", options.description ? `${options.id}-description` : null)}>` + header(options.id, options.title, options.description) + ((_options$body = options.body) !== null && _options$body !== void 0 ? _options$body : "") + (options.footer ? `<div class="ud-dialog-footer">${options.footer}</div>` : "") + (options.hideClose ? "" : `<button class="ud-dialog-close" type="button" data-ud-close${attr("aria-label", (_options$closeLabel = options.closeLabel) !== null && _options$closeLabel !== void 0 ? _options$closeLabel : DIALOG_WORDS[lang].close)}></button>`) + `</dialog>`;
	}
	/** A dialog as a string. */
	function markup$6(options) {
		var _options$size;
		return frame("ud-dialog", (_options$size = options.size) !== null && _options$size !== void 0 ? _options$size : "md", options);
	}
	/** A sheet as a string. */
	function sheetMarkup(options) {
		var _options$side;
		return frame("ud-sheet", (_options$side = options.side) !== null && _options$side !== void 0 ? _options$side : "right", options);
	}
	var CONFIRM_CLASS = {
		destructive: "ud-btn-destructive",
		trash: "ud-btn-secondary",
		neutral: "ud-btn-primary"
	};
	/** A confirm as a string: role="alertdialog", Cancel first in the focus order and focused on open. */
	function confirmMarkup(options) {
		var _options$lang2, _options$fields, _CONFIRM_CLASS, _options$tone, _options$cancelLabel, _options$confirmLabel;
		const words = DIALOG_WORDS[(_options$lang2 = options.lang) !== null && _options$lang2 !== void 0 ? _options$lang2 : "fr"];
		const form = options.action ? `<form method="post"${attr("action", options.action)}>` : `<form method="dialog">`;
		const fields = Object.entries((_options$fields = options.fields) !== null && _options$fields !== void 0 ? _options$fields : {}).map(([name, value]) => `<input type="hidden"${attr("name", name)}${attr("value", value)}>`).join("");
		const confirmClass = `ud-btn ${(_CONFIRM_CLASS = CONFIRM_CLASS[(_options$tone = options.tone) !== null && _options$tone !== void 0 ? _options$tone : "destructive"]) !== null && _CONFIRM_CLASS !== void 0 ? _CONFIRM_CLASS : CONFIRM_CLASS.destructive}`;
		return `<dialog class="ud-dialog"${attr("id", options.id)} role="alertdialog" data-size="sm" data-ud-confirm${attr("aria-labelledby", `${options.id}-title`)}${attr("aria-describedby", options.description ? `${options.id}-description` : null)}>` + form + header(options.id, options.title, options.description) + fields + `<div class="ud-dialog-footer"><button class="ud-btn ud-btn-outline" type="button" data-ud-close autofocus>${esc((_options$cancelLabel = options.cancelLabel) !== null && _options$cancelLabel !== void 0 ? _options$cancelLabel : words.cancel)}</button><button class="${confirmClass}" type="submit" value="confirm">${esc((_options$confirmLabel = options.confirmLabel) !== null && _options$confirmLabel !== void 0 ? _options$confirmLabel : options.title)}</button></div></form></dialog>`;
	}
	var MODALS = ".ud-dialog, .ud-sheet";
	/** The open dialogs, the last one on top. */
	var openStack = [];
	/** The topmost open ud-dialog or ud-sheet, or null. */
	function topDialog() {
		for (let i = openStack.length - 1; i >= 0; i -= 1) if (openStack[i].open && openStack[i].isConnected) return openStack[i];
		return null;
	}
	var isHeld = (dialog) => dialog.hasAttribute("data-ud-held");
	function ensureSlot(dialog) {
		let slot = dialog.querySelector(":scope > .ud-toast-slot");
		if (!slot) {
			slot = dialog.ownerDocument.createElement("div");
			slot.className = "ud-toast-slot";
			slot.setAttribute("role", "status");
			slot.setAttribute("aria-label", DIALOG_WORDS[pageLanguage(dialog)].region);
			dialog.appendChild(slot);
		}
		return slot;
	}
	function resolve(target, doc) {
		const element = typeof target === "string" ? doc.getElementById(target) : target;
		return element instanceof HTMLElement && element.matches(MODALS) && element.tagName === "DIALOG" ? element : null;
	}
	/** Opens a ud-dialog or ud-sheet by its id or element; the opener gets the focus back on close. */
	function open(target, opener) {
		const doc = typeof target === "string" ? document : target.ownerDocument;
		const dialog = resolve(target, doc);
		if (!dialog || dialog.open) return false;
		mountDialog(dialog);
		ensureSlot(dialog);
		dialog.udOpener = opener !== null && opener !== void 0 ? opener : doc.activeElement instanceof HTMLElement ? doc.activeElement : null;
		dialog.showModal();
		openStack.push(dialog);
		return true;
	}
	/** Closes a ud-dialog or ud-sheet unless it is held (data-ud-held); false when it stays open. */
	function close(target, returnValue) {
		const dialog = resolve(target, typeof target === "string" ? document : target.ownerDocument);
		if (!dialog || !dialog.open) return false;
		if (isHeld(dialog)) return false;
		dialog.close(returnValue);
		return true;
	}
	function onClosed(dialog) {
		var _dialog$querySelector;
		const at = openStack.indexOf(dialog);
		if (at >= 0) openStack.splice(at, 1);
		dialog.removeAttribute("data-ud-held");
		const confirm = dialog.querySelector("[type=\"submit\"][aria-busy=\"true\"]");
		if (confirm) confirm.removeAttribute("aria-busy");
		(_dialog$querySelector = dialog.querySelector(".ud-dialog-error")) === null || _dialog$querySelector === void 0 || _dialog$querySelector.remove();
		const doc = dialog.ownerDocument;
		const active = doc.activeElement;
		const opener = dialog.udOpener;
		dialog.udOpener = null;
		if (opener && opener.isConnected && (!active || active === doc.body || dialog.contains(active))) opener.focus();
		dialog.dispatchEvent(new CustomEvent("ud-closed", {
			bubbles: true,
			detail: { returnValue: dialog.returnValue }
		}));
	}
	function showError(dialog, message) {
		var _dialog$querySelector2, _footer$parentNode;
		const words = DIALOG_WORDS[pageLanguage(dialog)];
		(_dialog$querySelector2 = dialog.querySelector(".ud-dialog-error")) === null || _dialog$querySelector2 === void 0 || _dialog$querySelector2.remove();
		const alert = dialog.ownerDocument.createElement("div");
		alert.className = "ud-alert ud-alert-danger ud-dialog-error";
		alert.setAttribute("role", "alert");
		const title = dialog.ownerDocument.createElement("p");
		title.className = "ud-alert-title";
		title.textContent = words.failed;
		alert.appendChild(title);
		if (message) {
			const description = dialog.ownerDocument.createElement("p");
			description.className = "ud-alert-description";
			description.textContent = message;
			alert.appendChild(description);
		}
		const footer = dialog.querySelector(".ud-dialog-footer");
		footer === null || footer === void 0 || (_footer$parentNode = footer.parentNode) === null || _footer$parentNode === void 0 || _footer$parentNode.insertBefore(alert, footer);
	}
	function onConfirmSubmit(dialog, form, event) {
		var _event$submitter, _dialog$querySelector3;
		const submitter = (_event$submitter = event.submitter) !== null && _event$submitter !== void 0 ? _event$submitter : form.querySelector("[type=\"submit\"]");
		if (isHeld(dialog)) {
			event.preventDefault();
			return;
		}
		if (form.method !== "dialog") {
			dialog.setAttribute("data-ud-held", "");
			submitter === null || submitter === void 0 || submitter.setAttribute("aria-busy", "true");
			return;
		}
		event.preventDefault();
		(_dialog$querySelector3 = dialog.querySelector(".ud-dialog-error")) === null || _dialog$querySelector3 === void 0 || _dialog$querySelector3.remove();
		let pending = null;
		const sent = new CustomEvent("ud-confirm", {
			bubbles: true,
			cancelable: true,
			detail: { waitUntil(promise) {
				pending = Promise.resolve(promise);
			} }
		});
		if (!dialog.dispatchEvent(sent)) return;
		const running = pending;
		if (!running) {
			dialog.close("confirm");
			return;
		}
		dialog.setAttribute("data-ud-held", "");
		submitter === null || submitter === void 0 || submitter.setAttribute("aria-busy", "true");
		running.then(() => {
			dialog.removeAttribute("data-ud-held");
			submitter === null || submitter === void 0 || submitter.removeAttribute("aria-busy");
			dialog.close("confirm");
		}, (thrown) => {
			dialog.removeAttribute("data-ud-held");
			submitter === null || submitter === void 0 || submitter.removeAttribute("aria-busy");
			showError(dialog, thrown && typeof thrown === "object" && "message" in thrown ? String(thrown.message) : thrown ? String(thrown) : "");
			submitter === null || submitter === void 0 || submitter.focus();
		});
	}
	function mountDialog(dialog) {
		if (!claim(dialog, "Dialog")) return;
		ensureSlot(dialog);
		dialog.addEventListener("cancel", (event) => {
			if (isHeld(dialog)) event.preventDefault();
		});
		dialog.addEventListener("close", () => onClosed(dialog));
		dialog.addEventListener("click", (event) => {
			const target = event.target;
			const closer = target.closest("[data-ud-close]");
			if (closer && dialog.contains(closer)) {
				event.preventDefault();
				close(dialog);
				return;
			}
			if (target !== dialog || dialog.getAttribute("role") === "alertdialog") return;
			const box = dialog.getBoundingClientRect();
			if (!(event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom) && (event.clientX !== 0 || event.clientY !== 0)) close(dialog);
		});
		const form = dialog.hasAttribute("data-ud-confirm") ? dialog.querySelector("form") : null;
		if (form) form.addEventListener("submit", (event) => onConfirmSubmit(dialog, form, event));
	}
	var openersBound = /* @__PURE__ */ new WeakSet();
	/** Mounts every ud-dialog and ud-sheet in root, and the openers of the document. */
	function mount$5(root) {
		for (const dialog of within(root, "dialog.ud-dialog, dialog.ud-sheet")) mountDialog(dialog);
		const doc = root instanceof Document ? root : root.ownerDocument;
		if (!doc || openersBound.has(doc)) return;
		openersBound.add(doc);
		doc.addEventListener("click", (event) => {
			var _event$target, _event$target$closest;
			const opener = (_event$target = event.target) === null || _event$target === void 0 || (_event$target$closest = _event$target.closest) === null || _event$target$closest === void 0 ? void 0 : _event$target$closest.call(_event$target, "[data-ud-open]");
			if (!opener || opener.disabled) return;
			const id = opener.getAttribute("data-ud-open");
			if (id && open(id, opener)) event.preventDefault();
		});
	}
	//#endregion
	//#region registry/new-york/ui/view-state.ts
	var FILTER_BAR_WORDS = {
		fr: {
			add: "Filtre",
			addRow: "Ajouter un filtre",
			fields: "Filtrer par",
			clear: "Effacer",
			done: "Terminé",
			filters: (count) => count ? `Filtres (${count})` : "Filtres",
			title: "Filtres",
			live: "Les changements s'appliquent tout de suite.",
			is: "is",
			isNot: "is not",
			operatorLang: "en",
			operator: (field) => `Opérateur du filtre ${field}`,
			remove: (field) => `Retirer le filtre ${field}`,
			chip: (field) => `Filtre ${field}`,
			count: (count, plural) => `${count} ${plural !== null && plural !== void 0 ? plural : "valeurs"}`,
			result: (count) => count === 1 ? "1 résultat" : `${count} résultats`,
			bar: "Filtres"
		},
		en: {
			add: "Filter",
			addRow: "Add filter",
			fields: "Filter by",
			clear: "Clear",
			done: "Done",
			filters: (count) => count ? `Filters (${count})` : "Filters",
			title: "Filters",
			live: "Changes apply at once.",
			is: "is",
			isNot: "is not",
			operator: (field) => `${field} filter operator`,
			remove: (field) => `Remove ${field} filter`,
			chip: (field) => `${field} filter`,
			count: (count, plural) => `${count} ${plural !== null && plural !== void 0 ? plural : "values"}`,
			result: (count) => count === 1 ? "1 result" : `${count} results`,
			bar: "Filters"
		}
	};
	//#endregion
	//#region js/static/kbd.ts
	var KBD_KEYS = {
		mac: {
			fr: {
				mod: "⌘",
				ctrl: "⌃",
				alt: "⌥",
				shift: "⇧",
				enter: "↩",
				escape: "Échap",
				tab: "⇥",
				space: "Espace",
				backspace: "⌫",
				delete: "⌦",
				up: "↑",
				down: "↓",
				left: "←",
				right: "→"
			},
			en: {
				mod: "⌘",
				ctrl: "⌃",
				alt: "⌥",
				shift: "⇧",
				enter: "↩",
				escape: "Esc",
				tab: "⇥",
				space: "Space",
				backspace: "⌫",
				delete: "⌦",
				up: "↑",
				down: "↓",
				left: "←",
				right: "→"
			}
		},
		other: {
			fr: {
				mod: "Ctrl",
				ctrl: "Ctrl",
				alt: "Alt",
				shift: "Maj",
				enter: "Entrée",
				escape: "Échap",
				tab: "Tab",
				space: "Espace",
				backspace: "Retour",
				delete: "Suppr",
				up: "↑",
				down: "↓",
				left: "←",
				right: "→"
			},
			en: {
				mod: "Ctrl",
				ctrl: "Ctrl",
				alt: "Alt",
				shift: "Shift",
				enter: "Enter",
				escape: "Esc",
				tab: "Tab",
				space: "Space",
				backspace: "Backspace",
				delete: "Del",
				up: "↑",
				down: "↓",
				left: "←",
				right: "→"
			}
		}
	};
	var isKeyName = (key) => Object.prototype.hasOwnProperty.call(KBD_KEYS.other.en, key.toLowerCase());
	/** A Mac, an iPhone or an iPad show symbols; every other platform the words. */
	function kbdPlatform(nav = typeof navigator === "undefined" ? void 0 : navigator) {
		var _ref, _nav$userAgentData$pl, _nav$userAgentData;
		if (!nav) return "other";
		const platform = (_ref = (_nav$userAgentData$pl = (_nav$userAgentData = nav.userAgentData) === null || _nav$userAgentData === void 0 ? void 0 : _nav$userAgentData.platform) !== null && _nav$userAgentData$pl !== void 0 ? _nav$userAgentData$pl : nav.platform) !== null && _ref !== void 0 ? _ref : "";
		return /mac|iphone|ipad|ipod/i.test(platform) || !platform && /Mac OS X/.test(nav.userAgent) ? "mac" : "other";
	}
	/** What one key shows: a named key's symbol or word, a letter in capitals, or the key as given. */
	function kbdLabel(key, platform, lang) {
		if (isKeyName(key)) return KBD_KEYS[platform][lang][key.toLowerCase()];
		return key.length === 1 ? key.toUpperCase() : key;
	}
	function cap(key, lang, hidden) {
		const named = isKeyName(key) ? key.toLowerCase() : null;
		return `<kbd class="ud-kbd"${hidden ? attr("aria-hidden", "true") : ""}${attr("data-ud-key", named)}>${esc(kbdLabel(key, "other", lang))}</kbd>`;
	}
	/** The keycap, or the group of keycaps, as a string. */
	function markup$5({ keys, lang = "fr" }) {
		const parts = keys.split("+").filter(Boolean);
		if (parts.length === 1) return cap(parts[0], lang, true);
		return `<span class="ud-kbd-group" aria-hidden="true">${parts.map((key) => cap(key, lang, false)).join("")}</span>`;
	}
	/** On a Mac, each named keycap shows the Mac's symbol. */
	function mount$4(root, platform = kbdPlatform()) {
		for (const cap of within(root, ".ud-kbd[data-ud-key]")) {
			var _cap$getAttribute;
			if (!claim(cap, "Kbd") || platform === "other") continue;
			cap.textContent = kbdLabel((_cap$getAttribute = cap.getAttribute("data-ud-key")) !== null && _cap$getAttribute !== void 0 ? _cap$getAttribute : "", "mac", pageLanguage(cap));
		}
	}
	//#endregion
	//#region js/static/filter-bar.ts
	var option = (value, label, selected, lang) => `<option value="${esc(value)}"${attr("lang", lang)}${attr("selected", selected)}>${esc(label)}</option>`;
	/** One set filter: the field, the operator, the value and the remove. */
	function chipMarkup({ field, label, op = "is", single = false, options, value = null, lang = "fr" }) {
		const words = FILTER_BAR_WORDS[lang];
		const opLang = words.operatorLang;
		const operator = single ? `<span class="ud-filter-chip-op" data-fixed${attr("lang", opLang)}>${esc(words.is)}</span>` : `<select class="ud-filter-chip-op" aria-label="${esc(words.operator(label))}">${option("is", words.is, op !== "is-not", opLang)}${option("is-not", words.isNot, op === "is-not", opLang)}</select>`;
		const values = options.map((item) => option(item.value, item.label, item.value === value)).join("");
		return `<span class="ud-filter-chip" role="group" aria-label="${esc(words.chip(label))}" data-field="${esc(field)}"><span class="ud-filter-chip-field">${esc(label)}</span>${operator}<select class="ud-filter-chip-value" aria-label="${esc(label)}">${values}</select><button class="ud-filter-chip-remove" type="button" aria-label="${esc(words.remove(label))}"></button></span>`;
	}
	/** "+ Filtre": a native select in the ghost button's look, its first option the words. */
	function addMarkup({ fields, lang = "fr" }) {
		const words = FILTER_BAR_WORDS[lang];
		return `<span class="ud-filter-add"><select aria-label="${esc(words.addRow)}">${option("", `+ ${words.add}`, true)}${fields.map((item) => option(item.id, item.label, false)).join("")}</select></span>`;
	}
	/** The phone's button and its bottom sheet, with no close button: "Terminé" closes it, as Escape does. */
	function drawerMarkup(id, count, lang) {
		const words = FILTER_BAR_WORDS[lang];
		const footer = `<button class="ud-btn ud-btn-ghost" type="button" data-ud-filter-clear${attr("disabled", count === 0)}>${esc(words.clear)}</button><button class="ud-btn ud-btn-secondary" type="button" data-ud-close>${esc(words.done)}</button>`;
		return `<button class="ud-btn ud-btn-ghost ud-filter-bar-trigger" type="button"${attr("data-ud-open", id)} aria-haspopup="dialog">${esc(words.filters(count))}</button>` + sheetMarkup({
			id,
			title: words.title,
			description: words.live,
			body: `<div class="ud-filter-sheet-body"></div>`,
			footer,
			side: "bottom",
			hideClose: true,
			lang
		});
	}
	/** The row: the chips, then "+ Filtre". It wraps; with drawer it folds on a phone. */
	function barMarkup({ chips = [], add, lang = "fr", drawer = false, sheetId = "ud-filter-sheet" } = {}) {
		var _add$lang;
		const words = FILTER_BAR_WORDS[lang];
		const parts = chips.map((chip) => {
			var _chip$lang;
			return chipMarkup({
				...chip,
				lang: (_chip$lang = chip.lang) !== null && _chip$lang !== void 0 ? _chip$lang : lang
			});
		}).join("");
		const fold = drawer ? drawerMarkup(sheetId, chips.length, lang) : "";
		return `<div class="ud-filter-bar" role="group" aria-label="${esc(words.bar)}"${attr("data-drawer", drawer)}>${parts}${add ? addMarkup({
			...add,
			lang: (_add$lang = add.lang) !== null && _add$lang !== void 0 ? _add$lang : lang
		}) : ""}${fold}</div>`;
	}
	var MOVES = [
		"ArrowUp",
		"ArrowDown",
		"Home",
		"End",
		"PageUp",
		"PageDown"
	];
	var ARROWS = ["ArrowDown", "ArrowUp"];
	var opens = (event, mac) => event.key === " " || event.key === "F4" || ARROWS.includes(event.key) && (event.altKey || mac);
	function mountAdd(select, mac) {
		let fromKeys = false;
		const reset = () => {
			fromKeys = false;
			select.selectedIndex = 0;
		};
		const commit = () => {
			var _ref, _select$closest;
			const field = select.value;
			reset();
			if (!field) return;
			((_ref = (_select$closest = select.closest(".ud-filter-bar")) !== null && _select$closest !== void 0 ? _select$closest : select.closest(".ud-filter-add")) !== null && _ref !== void 0 ? _ref : select).dispatchEvent(new CustomEvent("ud-filter-add", {
				bubbles: true,
				detail: { field }
			}));
		};
		const opening = () => {
			if (fromKeys && select.selectedIndex !== 0) select.selectedIndex = 0;
			fromKeys = false;
		};
		select.addEventListener("mousedown", opening);
		select.addEventListener("keydown", (event) => {
			if (event.key === "Enter") {
				if (select.value) {
					event.preventDefault();
					commit();
				}
			} else if (opens(event, mac)) opening();
			else if (MOVES.includes(event.key) || event.key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) fromKeys = true;
		});
		select.addEventListener("change", () => {
			if (!fromKeys) commit();
		});
		select.addEventListener("blur", () => {
			if (select.selectedIndex !== 0) reset();
		});
	}
	function mountRemove(button) {
		button.addEventListener("click", () => {
			var _chip$getAttribute, _chip$closest;
			const chip = button.closest(".ud-filter-chip");
			const field = (_chip$getAttribute = chip === null || chip === void 0 ? void 0 : chip.getAttribute("data-field")) !== null && _chip$getAttribute !== void 0 ? _chip$getAttribute : "";
			if (!button.dispatchEvent(new CustomEvent("ud-filter-remove", {
				bubbles: true,
				cancelable: true,
				detail: { field }
			})) || !chip) return;
			const add = (_chip$closest = chip.closest(".ud-filter-bar")) === null || _chip$closest === void 0 ? void 0 : _chip$closest.querySelector(".ud-filter-add select");
			chip.remove();
			add === null || add === void 0 || add.focus();
		});
	}
	var PARTS = ".ud-filter-chip, .ud-filter-add";
	var parts = (from) => Array.from(from.children).filter((child) => child.matches(PARTS));
	function mountDrawer(bar) {
		var _find, _bar$ownerDocument$de, _bar$ownerDocument$de2, _wide$addEventListene;
		const trigger = bar.querySelector(":scope > .ud-filter-bar-trigger");
		const sheet = bar.querySelector(":scope > dialog.ud-sheet");
		const body = sheet === null || sheet === void 0 ? void 0 : sheet.querySelector(".ud-filter-sheet-body");
		if (!trigger || !sheet || !body) return;
		const clear = sheet.querySelector("[data-ud-filter-clear]");
		const count = () => bar.querySelectorAll(".ud-filter-chip").length;
		const lang = (_find = ["fr", "en"].find((language) => FILTER_BAR_WORDS[language].filters(count()) === trigger.textContent)) !== null && _find !== void 0 ? _find : pageLanguage(bar);
		const sync = () => {
			const n = count();
			const text = FILTER_BAR_WORDS[lang].filters(n);
			if (trigger.textContent !== text) trigger.textContent = text;
			if (clear && clear.disabled !== (n === 0)) clear.disabled = n === 0;
		};
		trigger.addEventListener("click", () => {
			for (const part of parts(bar)) body.append(part);
		});
		sheet.addEventListener("close", () => {
			for (const part of parts(body)) bar.insertBefore(part, trigger);
		});
		clear === null || clear === void 0 || clear.addEventListener("click", () => {
			var _body$querySelector;
			const chips = Array.from(bar.querySelectorAll(".ud-filter-chip"));
			const fields = chips.map((chip) => {
				var _chip$getAttribute2;
				return (_chip$getAttribute2 = chip.getAttribute("data-field")) !== null && _chip$getAttribute2 !== void 0 ? _chip$getAttribute2 : "";
			});
			if (!bar.dispatchEvent(new CustomEvent("ud-filter-clear", {
				bubbles: true,
				cancelable: true,
				detail: { fields }
			}))) return;
			for (const chip of chips) chip.remove();
			sync();
			const next = (_body$querySelector = body.querySelector(".ud-filter-add:not([hidden]) select")) !== null && _body$querySelector !== void 0 ? _body$querySelector : sheet.querySelector("[data-ud-close]");
			next === null || next === void 0 || next.focus();
		});
		if (typeof MutationObserver === "function") new MutationObserver(sync).observe(bar, {
			childList: true,
			subtree: true
		});
		const wide = (_bar$ownerDocument$de = bar.ownerDocument.defaultView) === null || _bar$ownerDocument$de === void 0 || (_bar$ownerDocument$de2 = _bar$ownerDocument$de.matchMedia) === null || _bar$ownerDocument$de2 === void 0 ? void 0 : _bar$ownerDocument$de2.call(_bar$ownerDocument$de, "(min-width: 768px)");
		wide === null || wide === void 0 || (_wide$addEventListene = wide.addEventListener) === null || _wide$addEventListene === void 0 || _wide$addEventListene.call(wide, "change", (event) => {
			if (event.matches && sheet.open) sheet.close();
		});
	}
	/** Mounts every "+ Filtre" select, every chip's remove button and every phone form in root. */
	function mount$3(root, platform = kbdPlatform()) {
		for (const select of within(root, ".ud-filter-add select")) if (claim(select, "FilterAdd")) mountAdd(select, platform === "mac");
		for (const button of within(root, ".ud-filter-chip button.ud-filter-chip-remove")) if (claim(button, "FilterRemove")) mountRemove(button);
		for (const bar of within(root, ".ud-filter-bar[data-drawer]")) if (claim(bar, "FilterDrawer")) mountDrawer(bar);
	}
	//#endregion
	//#region js/static/list-row.ts
	var NAME = /^[a-z][a-z0-9-]*$/i;
	/** One row, the <li>, as a string. */
	function markup$4({ title, href, button = false, attrs = {}, id, meta = [], controls }) {
		const metaId = id && meta.length ? `${id}-meta` : null;
		const controlsId = id && controls ? `${id}-controls` : null;
		const own = Object.entries(attrs).filter(([name]) => NAME.test(name)).map(([name, value]) => attr(name, value)).join("") + attr("aria-describedby", [metaId, controlsId].filter(Boolean).join(" ") || null);
		const isStatic = href === void 0 && !button;
		const head = href !== void 0 ? `<a class="ud-list-row-title"${attr("href", href)}${own}>${esc(title)}</a>` : button ? `<button type="button" class="ud-list-row-title"${own}>${esc(title)}</button>` : `<span class="ud-list-row-title" tabindex="0"${own}>${esc(title)}</span>`;
		const items = meta.map((item) => {
			var _item$drop;
			return typeof item === "string" ? `<span>${esc(item)}</span>` : `<span${attr("data-drop", (_item$drop = item.drop) !== null && _item$drop !== void 0 ? _item$drop : null)}>${esc(item.text)}</span>`;
		}).join("");
		const second = meta.length ? `<span class="ud-list-row-meta"${attr("id", metaId)}>${items}</span>` : "";
		const tools = controls ? `<span class="ud-list-row-controls"${attr("id", controlsId)}>${controls}</span>` : "";
		return `<li class="ud-list-row"${attr("data-static", isStatic)}>${head}${second}${tools}</li>`;
	}
	var CONTROL = ".ud-list-row-controls :is(button, a[href], input, select, [role=\"button\"], [role=\"switch\"], [role=\"checkbox\"], [role=\"combobox\"]):not(:disabled):not([aria-disabled=\"true\"])";
	function mountTitle(title) {
		title.addEventListener("keydown", (event) => {
			if (event.key !== " " || event.defaultPrevented) return;
			const row = title.closest(".ud-list-row");
			if (!row || !row.hasAttribute("data-static") || row.hasAttribute("data-disabled")) return;
			const control = row.querySelector(CONTROL);
			if (!control) return;
			event.preventDefault();
			control.click();
		});
	}
	/** Mounts the title of every static ud-list-row in root. */
	function mount$2(root) {
		for (const title of within(root, ".ud-list-row[data-static] > .ud-list-row-title")) if (claim(title, "ListRow")) mountTitle(title);
	}
	//#endregion
	//#region js/static/pagination.ts
	var PAGINATION_WORDS = {
		fr: {
			previous: "Précédent",
			next: "Suivant",
			page: (page, pageCount) => `Page ${page} sur ${pageCount}`,
			label: "Pagination"
		},
		en: {
			previous: "Previous",
			next: "Next",
			page: (page, pageCount) => `Page ${page} of ${pageCount}`,
			label: "Pagination"
		}
	};
	/** The numbers to show, with "gap" where two or more pages are skipped: Pagination's own range. */
	function paginationRange(page, pageCount, siblings = 1) {
		const count = Math.max(0, Math.floor(pageCount));
		if (count === 0) return [];
		const current = Math.min(Math.max(1, Math.floor(page)), count);
		if (count <= 5 + siblings * 2) return Array.from({ length: count }, (_, index) => index + 1);
		const from = Math.max(2, current - siblings);
		const to = Math.min(count - 1, current + siblings);
		const out = [1];
		if (from === 3) out.push(2);
		else if (from > 3) out.push("gap");
		for (let n = from; n <= to; n += 1) out.push(n);
		if (to === count - 2) out.push(count - 1);
		else if (to < count - 2) out.push("gap");
		out.push(count);
		return out;
	}
	/** The pages as a string. */
	function markup$3({ page, pageCount, href, label, siblings = 1, lang = "fr" }) {
		const words = PAGINATION_WORDS[lang];
		const count = Math.max(1, Math.floor(pageCount));
		const current = Math.min(Math.max(1, Math.floor(page)), count);
		const control = (target, content, cls, { here = false, off = false } = {}) => {
			const state = `${attr("aria-current", here ? "page" : null)}${attr("aria-disabled", off ? "true" : null)}`;
			if (href !== void 0) return `<a${attr("class", cls)}${attr("href", off ? null : href.split("{page}").join(String(target)))}${state}>${esc(content)}</a>`;
			return `<button type="button"${attr("class", cls)}${attr("data-page", off ? null : target)}${state}>${esc(content)}</button>`;
		};
		const numbers = paginationRange(current, count, siblings).map((item) => item === "gap" ? `<span aria-hidden="true">…</span>` : control(item, String(item), null, { here: item === current })).join("");
		return `<nav class="ud-pagination"${attr("aria-label", label !== null && label !== void 0 ? label : words.label)}>` + control(current - 1, words.previous, "ud-pagination-prev", { off: current <= 1 }) + numbers + `<span class="ud-pagination-page">${esc(words.page(current, count))}</span>` + control(current + 1, words.next, "ud-pagination-next", { off: current >= count }) + `</nav>`;
	}
	//#endregion
	//#region registry/new-york/ui/metric-core.ts
	/** The word a screen reader hears for the direction, before the change (Δ-146). */
	var METRIC_TREND_WORDS = {
		fr: {
			up: "hausse",
			down: "baisse",
			flat: "stable"
		},
		en: {
			up: "up",
			down: "down",
			flat: "no change"
		}
	};
	/** The direction a tone takes when none is given: positive up, negative down, neutral flat. */
	var METRIC_DEFAULT_TREND = {
		positive: "up",
		negative: "down",
		neutral: "flat"
	};
	//#endregion
	//#region js/static/metric-card.ts
	var PATHS = {
		up: "<path d=\"m5 12 7-7 7 7\"/><path d=\"M12 19V5\"/>",
		down: "<path d=\"M12 5v14\"/><path d=\"m19 12-7 7-7-7\"/>",
		flat: "<path d=\"M5 12h14\"/>"
	};
	/** The card as a string. */
	function markup$2(options) {
		var _options$tone, _options$trend, _options$lang;
		const tone = (_options$tone = options.tone) !== null && _options$tone !== void 0 ? _options$tone : "neutral";
		const trend = (_options$trend = options.trend) !== null && _options$trend !== void 0 ? _options$trend : METRIC_DEFAULT_TREND[tone];
		const words = METRIC_TREND_WORDS[(_options$lang = options.lang) !== null && _options$lang !== void 0 ? _options$lang : "fr"];
		const change = options.change === void 0 || options.change === null || options.change === "" ? "" : `<div class="ud-metric-card-change"${attr("data-tone", tone)}${attr("data-trend", trend)}><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PATHS[trend]}</svg><span class="ud-metric-card-trend">${esc(words[trend])} </span>${esc(options.change)}</div>`;
		const detail = options.detail ? `<div class="ud-metric-card-detail">${esc(options.detail)}</div>` : "";
		return `<div class="ud-card ud-metric-card"${attr("data-tone", tone)}><p class="ud-metric-card-label">${esc(options.label)}</p><p class="ud-metric-card-value">${esc(options.value)}</p>${change}${detail}</div>`;
	}
	/** The group as a string. */
	function groupMarkup(options) {
		const cards = options.metrics.map((metric) => {
			var _metric$lang;
			return markup$2({
				...metric,
				lang: (_metric$lang = metric.lang) !== null && _metric$lang !== void 0 ? _metric$lang : options.lang
			});
		}).join("");
		return `<div class="ud-card ud-metric-group" role="group"${attr("aria-label", options.label)}>${cards}</div>`;
	}
	//#endregion
	//#region js/static/product-tile.ts
	/** The tile as a string. */
	function markup$1(options) {
		var _options$alt;
		const link = options.href !== void 0 && options.href !== null;
		const state = link ? attr("aria-current", options.selected ? "true" : null) : attr("aria-pressed", options.selected ? "true" : "false");
		const open = link ? `<a class="ud-pressable ud-card ud-product-tile"${attr("href", options.href)}${state}>` : `<button class="ud-pressable ud-card ud-product-tile" type="button"${state}>`;
		const ratio = options.ratio ? attr("style", `--tile-ratio: ${options.ratio.replace(/[;{}]/g, "")}`) : "";
		const photo = options.src ? `<span class="ud-product-tile-photo"${attr("data-fit", options.fit === "cover" ? "cover" : null)}${ratio}><img${attr("src", options.src)}${attr("srcset", options.srcset)}${attr("sizes", options.sizes)}${attr("alt", (_options$alt = options.alt) !== null && _options$alt !== void 0 ? _options$alt : "")}${attr("loading", options.priority ? null : "lazy")}${attr("fetchpriority", options.priority ? "high" : null)} decoding="async"></span>` : "";
		const meta = options.meta ? ` <span class="ud-product-tile-meta">${esc(options.meta)}</span>` : "";
		return `${open}${photo}<span class="ud-product-tile-title">${esc(options.title)}</span>${meta}${link ? "</a>" : "</button>"}`;
	}
	function createUndoStack(limit = 20) {
		let entries = [];
		let undone = [];
		const listeners = /* @__PURE__ */ new Set();
		const emit = () => listeners.forEach((listener) => listener());
		const putBack = (entry) => {
			entries = [...entries.filter((item) => item.id !== entry.id), entry].slice(-limit);
		};
		return {
			push(entry) {
				putBack(entry);
				undone = [];
				emit();
			},
			pop() {
				const entry = entries[entries.length - 1];
				if (!entry) return void 0;
				entries = entries.slice(0, -1);
				emit();
				return entry;
			},
			peek: () => entries[entries.length - 1],
			remove(id) {
				const before = entries.length;
				entries = entries.filter((item) => item.id !== id);
				if (entries.length === before) return false;
				emit();
				return true;
			},
			has: (id) => entries.some((item) => item.id === id),
			clear() {
				entries = [];
				undone = [];
				emit();
			},
			get size() {
				return entries.length;
			},
			async undo(entry) {
				const target = entry !== null && entry !== void 0 ? entry : entries[entries.length - 1];
				if (!target) return void 0;
				if (entries.some((item) => item.id === target.id)) {
					entries = entries.filter((item) => item.id !== target.id);
					emit();
				}
				await target.undo();
				if (target.redo) {
					undone = [...undone.filter((item) => item.id !== target.id), target].slice(-limit);
					emit();
				}
				return target;
			},
			async redo() {
				const target = undone[undone.length - 1];
				if (!(target === null || target === void 0 ? void 0 : target.redo)) return void 0;
				undone = undone.slice(0, -1);
				emit();
				await target.redo();
				putBack(target);
				emit();
				return target;
			},
			peekRedo: () => undone[undone.length - 1],
			get canRedo() {
				return undone.length > 0;
			},
			get redoSize() {
				return undone.length;
			},
			subscribe(listener) {
				listeners.add(listener);
				return () => {
					listeners.delete(listener);
				};
			}
		};
	}
	/** The document's one stack: every toast.undo pushes here, every Ctrl+Z pops from here. */
	var undoStack = createUndoStack();
	/** An element whose own undo Ctrl+Z belongs to: a text field, a select, an editable region. */
	function isEditableTarget(target) {
		if (!target || typeof target.closest !== "function") return false;
		const element = target;
		if (element.closest("input, textarea, select")) return true;
		const editable = element.closest("[contenteditable]");
		return Boolean(editable && editable.getAttribute("contenteditable") !== "false");
	}
	/** Ctrl+Z, or Cmd+Z on a Mac: no Shift (that is redo), no Alt. */
	function isUndoShortcut(event) {
		return (event.ctrlKey || event.metaKey) && !event.shiftKey && !event.altKey && event.key.toLowerCase() === "z";
	}
	/** Ctrl or Cmd+Shift+Z, or Ctrl+Y on Windows and Linux (Cmd+Y is a Mac browser's history): no Alt. */
	function isRedoShortcut(event) {
		if (event.altKey) return false;
		const key = event.key.toLowerCase();
		if ((event.ctrlKey || event.metaKey) && event.shiftKey && key === "z") return true;
		return event.ctrlKey && !event.metaKey && !event.shiftKey && key === "y";
	}
	/** The guard both keys pass: not prevented, not composing, not in a field (the field's own undo wins). */
	function guarded(event) {
		return !event.defaultPrevented && !event.isComposing && !isEditableTarget(event.target);
	}
	/** Whether the stack should take this keydown: the shortcut, not prevented, not composing, not in a field. */
	function shouldHandleUndoKey(event) {
		return isUndoShortcut(event) && guarded(event);
	}
	/** The same for redo: Ctrl or Cmd+Shift+Z, or Ctrl+Y, through the same guard. */
	function shouldHandleRedoKey(event) {
		return isRedoShortcut(event) && guarded(event);
	}
	/**
	* A duration token read from an element's computed style, in milliseconds: "8s", "250ms", "0ms".
	* The fallback when the token is missing or unreadable (a page without dist/tokens.css).
	*/
	function readDurationMs(element, name, fallback) {
		var _element$ownerDocumen;
		const view = element === null || element === void 0 || (_element$ownerDocumen = element.ownerDocument) === null || _element$ownerDocumen === void 0 ? void 0 : _element$ownerDocumen.defaultView;
		if (!element || !view) return fallback;
		const raw = view.getComputedStyle(element).getPropertyValue(name).trim();
		if (!raw) return fallback;
		const value = parseFloat(raw);
		if (!Number.isFinite(value)) return fallback;
		return raw.endsWith("ms") ? value : raw.endsWith("s") ? value * 1e3 : value;
	}
	/** The holds, as their tokens give them, with today's values as the fallbacks. */
	var HOLD_FALLBACK_MS = {
		toast: 5e3,
		undo: 8e3,
		task: 3e3
	};
	var systemClock = {
		now: () => Date.now(),
		set: (callback, ms) => setTimeout(callback, ms),
		clear: (handle) => clearTimeout(handle)
	};
	function createPausableTimer(ms, onEnd, clock = systemClock) {
		let remaining = ms;
		let startedAt = clock.now();
		let handle = null;
		let done = false;
		const start = () => {
			startedAt = clock.now();
			handle = clock.set(() => {
				done = true;
				handle = null;
				onEnd();
			}, remaining);
		};
		start();
		return {
			pause() {
				if (done || handle === null) return;
				clock.clear(handle);
				handle = null;
				remaining = Math.max(0, remaining - (clock.now() - startedAt));
			},
			resume() {
				if (done || handle !== null) return;
				start();
			},
			cancel() {
				done = true;
				if (handle !== null) clock.clear(handle);
				handle = null;
			},
			get remaining() {
				return done ? 0 : handle === null ? remaining : Math.max(0, remaining - (clock.now() - startedAt));
			}
		};
	}
	var TOAST_WORDS = {
		fr: {
			undo: "Annuler",
			undone: "Annulé",
			undoFailed: "Impossible d'annuler",
			redone: "Rétabli",
			redoFailed: "Impossible de rétablir",
			close: "Fermer",
			region: "Notifications"
		},
		en: {
			undo: "Undo",
			undone: "Undone",
			undoFailed: "Couldn't undo",
			redone: "Redone",
			redoFailed: "Couldn't redo",
			close: "Close",
			region: "Notifications"
		}
	};
	/** The redo toast's title: "Rétabli : Commande archivée", "Redone: Order archived". */
	function redoneTitle(words, lang, title) {
		return `${words.redone}${lang === "fr" ? "\xA0: " : ": "}${title}`;
	}
	/**
	* The language of the words: the nearest lang above the element the change came from, else
	* <html lang>. English when it starts with "en", French otherwise, as the gallery's words.
	*/
	function toastLanguage(from, doc = typeof document === "undefined" ? void 0 : document) {
		var _ref, _from$closest$getAttr, _from$closest;
		const lang = (_ref = (_from$closest$getAttr = from === null || from === void 0 || (_from$closest = from.closest("[lang]")) === null || _from$closest === void 0 ? void 0 : _from$closest.getAttribute("lang")) !== null && _from$closest$getAttr !== void 0 ? _from$closest$getAttr : doc === null || doc === void 0 ? void 0 : doc.documentElement.lang) !== null && _ref !== void 0 ? _ref : "";
		return /^en/i.test(lang) ? "en" : "fr";
	}
	//#endregion
	//#region js/static/toast.ts
	function undoKeys(lang) {
		const platform = kbdPlatform();
		const mod = kbdLabel("mod", platform, lang);
		return platform === "mac" ? `${mod}Z` : `${mod}+Z`;
	}
	/** The words a screen reader hears for each tone's icon: the React Toaster's. */
	var TONE_WORDS = {
		fr: {
			neutral: "Note",
			info: "Information",
			success: "Succès",
			warning: "Attention",
			danger: "Erreur"
		},
		en: {
			neutral: "Note",
			info: "Information",
			success: "Success",
			warning: "Warning",
			danger: "Error"
		}
	};
	var VISIBLE = 3;
	/** The region as a string: put it once in the page, at the end of <body>. */
	function markup(options = {}) {
		var _options$lang, _options$label;
		const words = TOAST_WORDS[(_options$lang = options.lang) !== null && _options$lang !== void 0 ? _options$lang : "fr"];
		return `<div class="ud-toast-region" role="status"${attr("aria-label", (_options$label = options.label) !== null && _options$label !== void 0 ? _options$label : words.region)}></div>`;
	}
	var shown = /* @__PURE__ */ new Map();
	var nextId = 1;
	var doc = () => document;
	var supportsPopover = () => typeof HTMLElement !== "undefined" && typeof HTMLElement.prototype.showPopover === "function";
	/** The page's region, made at the end of <body> when the page has none. */
	function region() {
		const d = doc();
		let found = d.querySelector(".ud-toast-region");
		if (!found) {
			found = d.createElement("div");
			found.className = "ud-toast-region";
			found.setAttribute("role", "status");
			found.setAttribute("aria-label", TOAST_WORDS[toastLanguage()].region);
			d.body.appendChild(found);
		}
		return found;
	}
	/** Where a new toast goes: the slot of the open dialog on top, else the region. */
	function container() {
		const dialog = topDialog();
		const slot = dialog === null || dialog === void 0 ? void 0 : dialog.querySelector(":scope > .ud-toast-slot");
		return slot !== null && slot !== void 0 ? slot : region();
	}
	var REGION_ATTRIBUTES = [
		"data-scenario",
		"data-density",
		"data-density-default"
	];
	/** The nearest region attributes on an element or above it, <html> left out: use-overlay.tsx's readRegionAttributes. */
	function regionOf(element) {
		const root = element === null || element === void 0 ? void 0 : element.ownerDocument.documentElement;
		const found = [];
		for (const name of REGION_ATTRIBUTES) {
			const region = element === null || element === void 0 ? void 0 : element.closest(`[${name}]`);
			const value = region && region !== root ? region.getAttribute(name) : null;
			if (value !== null && value !== void 0) found.push([name, value]);
		}
		return found;
	}
	function wordsFor(from, lang, overrides) {
		const language = lang !== null && lang !== void 0 ? lang : toastLanguage(from !== null && from !== void 0 ? from : null);
		return {
			lang: language,
			words: {
				...TOAST_WORDS[language],
				...overrides
			}
		};
	}
	var hovered = 0;
	var focused = false;
	var waiting = false;
	function updateWaiting() {
		const next = hovered > 0 || focused || doc().visibilityState === "hidden";
		if (next === waiting) return;
		waiting = next;
		for (const item of shown.values()) {
			var _item$timer, _item$timer2;
			if (waiting) (_item$timer = item.timer) === null || _item$timer === void 0 || _item$timer.pause();
			else (_item$timer2 = item.timer) === null || _item$timer2 === void 0 || _item$timer2.resume();
			item.element.toggleAttribute("data-paused", waiting);
		}
	}
	function layout() {
		if (!supportsPopover()) return;
		const containers = /* @__PURE__ */ new Set();
		for (const item of shown.values()) if (item.element.parentElement) containers.add(item.element.parentElement);
		for (const box of containers) {
			let offset = 0;
			const toasts = Array.from(box.querySelectorAll(":scope > .ud-toast:not([data-closing])")).reverse();
			for (const toast of toasts) {
				toast.style.setProperty("--toast-stack-offset", `${offset}px`);
				offset += toast.getBoundingClientRect().height + 8;
			}
		}
	}
	function place(element, into) {
		into.appendChild(element);
		if (supportsPopover()) try {
			element.showPopover();
		} catch {}
	}
	function closeToast(id) {
		var _item$timer3, _item$onClose;
		const item = shown.get(id);
		if (!item) return;
		shown.delete(id);
		(_item$timer3 = item.timer) === null || _item$timer3 === void 0 || _item$timer3.cancel();
		if (item.element.contains(doc().activeElement)) focused = false;
		if (item.element.matches(":hover")) hovered = Math.max(0, hovered - 1);
		(_item$onClose = item.onClose) === null || _item$onClose === void 0 || _item$onClose.call(item);
		const element = item.element;
		element.setAttribute("data-closing", "");
		const leave = readDurationMs(doc().documentElement, "--motion-duration-fast", 0);
		window.setTimeout(() => {
			if (supportsPopover() && element.matches(":popover-open")) try {
				element.hidePopover();
			} catch {}
			element.remove();
			layout();
		}, leave);
		layout();
		updateWaiting();
	}
	function toastElement(tone, title, options) {
		const element = doc().createElement("div");
		element.className = "ud-toast";
		if (supportsPopover()) element.setAttribute("popover", "manual");
		element.setAttribute("data-tone", tone);
		if (!options.pageLang) element.setAttribute("lang", options.lang);
		for (const [name, value] of regionOf(options.from)) element.setAttribute(name, value);
		if (options.hold) element.setAttribute("data-scenario", "task");
		if (options.assertive) element.setAttribute("role", "alert");
		const icon = tone === "plain" ? "" : `<span class="ud-badge ud-badge-icon ud-badge-${tone} ud-toast-icon" role="img"${attr("aria-label", TONE_WORDS[options.lang][tone])}></span>`;
		const description = options.description ? `<p class="ud-toast-description">${esc(options.description)}</p>` : "";
		const action = options.action ? `<button class="ud-btn ud-btn-ghost ud-toast-action" type="button" data-ud-toast-action${attr("aria-keyshortcuts", options.action.shortcut ? "Control+Z Meta+Z" : null)}${attr("title", options.action.shortcut ? undoKeys(options.lang) : null)}>${esc(options.action.label)}</button>` : "";
		element.innerHTML = `${icon}<div class="ud-toast-text"><p class="ud-toast-title">${esc(title)}</p>${description}</div><div class="ud-toast-actions">${action}<button class="ud-btn ud-btn-ghost ud-btn-icon ud-toast-close" type="button" data-ud-toast-close${attr("aria-label", options.words.close)}></button></div>` + (options.hold ? `<span class="ud-toast-countdown" aria-hidden="true"></span>` : "");
		element.addEventListener("pointerenter", () => {
			hovered += 1;
			updateWaiting();
		});
		element.addEventListener("pointerleave", () => {
			hovered = Math.max(0, hovered - 1);
			updateWaiting();
		});
		element.addEventListener("focusin", () => {
			focused = true;
			updateWaiting();
		});
		element.addEventListener("focusout", (event) => {
			if (element.contains(event.relatedTarget)) return;
			focused = false;
			updateWaiting();
		});
		return element;
	}
	function present(id, element, onClose) {
		const previous = shown.get(id);
		if (previous) {
			var _previous$timer;
			shown.delete(id);
			(_previous$timer = previous.timer) === null || _previous$timer === void 0 || _previous$timer.cancel();
			previous.element.remove();
		}
		const item = {
			id,
			element,
			timer: null,
			onClose
		};
		shown.set(id, item);
		place(element, container());
		const open = Array.from(shown.values());
		if (open.length > VISIBLE) for (const old of open.slice(0, open.length - VISIBLE)) closeToast(old.id);
		layout();
		return item;
	}
	function show(tone, title, options = {}) {
		var _options$id, _element$querySelecto, _element$querySelecto2, _options$duration;
		const { lang, words } = wordsFor(options.from, options.lang, options.words);
		const id = (_options$id = options.id) !== null && _options$id !== void 0 ? _options$id : `ud-toast-${nextId++}`;
		const element = toastElement(tone, title, {
			description: options.description,
			lang,
			words,
			action: options.action ? {
				label: options.action.label,
				shortcut: false
			} : void 0,
			assertive: options.assertive,
			pageLang: !options.lang && !options.from,
			from: options.from
		});
		const item = present(id, element, options.onDismiss);
		(_element$querySelecto = element.querySelector("[data-ud-toast-close]")) === null || _element$querySelecto === void 0 || _element$querySelecto.addEventListener("click", () => closeToast(id));
		(_element$querySelecto2 = element.querySelector("[data-ud-toast-action]")) === null || _element$querySelecto2 === void 0 || _element$querySelecto2.addEventListener("click", () => {
			var _options$action;
			(_options$action = options.action) === null || _options$action === void 0 || _options$action.onClick();
			closeToast(id);
		});
		const duration = (_options$duration = options.duration) !== null && _options$duration !== void 0 ? _options$duration : tone === "danger" ? Infinity : readDurationMs(doc().documentElement, "--toast-duration", HOLD_FALLBACK_MS.toast);
		if (Number.isFinite(duration)) {
			item.timer = createPausableTimer(duration, () => closeToast(id));
			if (waiting) item.timer.pause();
		}
		return id;
	}
	var records = /* @__PURE__ */ new Map();
	var nextUndo = 1;
	function commit(record) {
		var _record$onCommit;
		if (record.undone || record.committed) return;
		record.committed = true;
		(_record$onCommit = record.onCommit) === null || _record$onCommit === void 0 || _record$onCommit.call(record);
	}
	/** The line under a failed undo or redo: the caller's reason, else the title; a reason that throws keeps the title (Δ-279). */
	function failureLine(record, error, title) {
		if (!record || !record.reason) return title;
		try {
			return record.reason(error) || title;
		} catch {
			return title;
		}
	}
	/** Undoes one entry: closes its toast, runs it, then says so; a failure says so, in the caller's words when given, and stays. A redoable entry keeps its record. */
	async function runUndo(entry) {
		var _record$words;
		const record = records.get(entry.id);
		const words = (_record$words = record === null || record === void 0 ? void 0 : record.words) !== null && _record$words !== void 0 ? _record$words : wordsFor(null, void 0, void 0).words;
		const said = {
			description: entry.title,
			words,
			lang: record === null || record === void 0 ? void 0 : record.lang,
			from: record === null || record === void 0 ? void 0 : record.from
		};
		try {
			await undoStack.undo(entry);
			show("success", words.undone, said);
		} catch (error) {
			show("danger", words.undoFailed, {
				...said,
				description: failureLine(record, error, entry.title)
			});
		} finally {
			if (!entry.redo) records.delete(entry.id);
		}
	}
	/** Redoes the newest undone entry, then says "Rétabli : <titre>" for --toast-duration; a failure stays. */
	async function runRedo() {
		const entry = undoStack.peekRedo();
		if (!entry) return;
		const record = records.get(entry.id);
		const { lang, words } = record ? {
			lang: record.lang,
			words: record.words
		} : wordsFor(null, void 0, void 0);
		const said = {
			words,
			lang,
			from: record === null || record === void 0 ? void 0 : record.from
		};
		try {
			await undoStack.redo();
			if (record) record.undone = false;
			show("success", redoneTitle(words, lang, entry.title), said);
		} catch (error) {
			records.delete(entry.id);
			show("danger", words.redoFailed, {
				...said,
				description: failureLine(record, error, entry.title)
			});
		}
	}
	/** The entry each group's toast shows now. */
	var groupShown = /* @__PURE__ */ new Map();
	function undo(title, onUndo, options = {}) {
		var _options$id2, _options$label2, _element$querySelecto3, _element$querySelecto4;
		const id = (_options$id2 = options.id) !== null && _options$id2 !== void 0 ? _options$id2 : options.group ? `${options.group}-${nextUndo++}` : `undo-${nextUndo++}`;
		const toastId = options.group ? `undo-toast-group-${options.group}` : `undo-toast-${id}`;
		const { lang, words } = wordsFor(options.from, options.lang, options.words);
		if (options.group) groupShown.set(options.group, id);
		const record = {
			toastId,
			hold: Boolean(options.hold),
			undone: false,
			committed: false,
			onCommit: options.onCommit,
			words,
			lang,
			from: options.from,
			reason: options.reason
		};
		records.set(id, record);
		const redo = options.redo && !options.hold ? options.redo : void 0;
		const entry = {
			id,
			title,
			undo: async () => {
				record.undone = true;
				if (!options.group || groupShown.get(options.group) === id) closeToast(toastId);
				await onUndo();
			},
			redo: redo ? async () => {
				await redo();
			} : void 0
		};
		undoStack.push(entry);
		const element = toastElement("plain", title, {
			description: options.description,
			lang,
			words,
			action: {
				label: (_options$label2 = options.label) !== null && _options$label2 !== void 0 ? _options$label2 : words.undo,
				shortcut: true
			},
			hold: record.hold,
			pageLang: !options.lang && !options.from,
			from: options.from
		});
		const item = present(toastId, element, () => {
			if (record.hold) commit(record);
		});
		(_element$querySelecto3 = element.querySelector("[data-ud-toast-close]")) === null || _element$querySelecto3 === void 0 || _element$querySelecto3.addEventListener("click", () => closeToast(toastId));
		(_element$querySelecto4 = element.querySelector("[data-ud-toast-action]")) === null || _element$querySelecto4 === void 0 || _element$querySelecto4.addEventListener("click", () => void runUndo(entry));
		item.timer = createPausableTimer(record.hold ? readDurationMs(element, "--task-undo-window", HOLD_FALLBACK_MS.task) : readDurationMs(doc().documentElement, "--undo-window", HOLD_FALLBACK_MS.undo), () => {
			commit(record);
			closeToast(toastId);
		});
		if (waiting) {
			item.timer.pause();
			element.setAttribute("data-paused", "");
		}
		return id;
	}
	/** The toast calls: toast() plain, success, info, warning, error (stays), undo, dismiss. */
	var toast = Object.assign(((title, options) => show("plain", title, options)), {
		message: ((title, options) => show("plain", title, options)),
		success: ((title, options) => show("success", title, options)),
		info: ((title, options) => show("info", title, options)),
		warning: ((title, options) => show("warning", title, options)),
		error: ((title, options) => show("danger", title, options)),
		undo,
		/** Closes one toast by its id (an undo toast by the id toast.undo returned), or all of them. */
		dismiss(id) {
			if (id === void 0) {
				for (const key of Array.from(shown.keys())) closeToast(key);
				return;
			}
			closeToast(shown.has(id) ? id : `undo-toast-${id}`);
		}
	});
	/** Undoes the newest change on the stack, as Ctrl+Z does. False when there is none. */
	function undoLast() {
		const entry = undoStack.peek();
		if (!entry) return false;
		runUndo(entry);
		return true;
	}
	/** Redoes the newest undone change, as Ctrl or Cmd+Shift+Z and Ctrl+Y do. False when there is none. */
	function redoLast() {
		if (!undoStack.canRedo) return false;
		runRedo();
		return true;
	}
	function onKey(event) {
		if (shouldHandleRedoKey(event)) {
			if (!undoStack.canRedo) return;
			event.preventDefault();
			redoLast();
			return;
		}
		if (!shouldHandleUndoKey(event)) return;
		if (!undoStack.peek()) return;
		event.preventDefault();
		undoLast();
	}
	/** When a dialog closes, its toasts come back to the region. */
	function onDialogClosed(event) {
		const slot = event.target.querySelector(":scope > .ud-toast-slot");
		if (!slot) return;
		const moving = Array.from(slot.querySelectorAll(":scope > .ud-toast:not([data-closing])"));
		if (moving.length === 0) return;
		const target = container();
		for (const element of moving) place(element, target);
		layout();
	}
	var bound = null;
	/** Makes the region where the page has none, and listens for Ctrl+Z once per document. */
	function mount$1(root) {
		const d = root instanceof Document ? root : root.ownerDocument;
		if (!d) return;
		for (const found of within(root, ".ud-toast-region")) if (!found.hasAttribute("role")) found.setAttribute("role", "status");
		if (bound === d) return;
		bound = d;
		region();
		d.addEventListener("keydown", onKey);
		d.addEventListener("visibilitychange", updateWaiting);
		d.addEventListener("ud-closed", onDialogClosed);
		window.addEventListener("resize", layout);
	}
	//#endregion
	//#region js/static/index.ts
	/** Mounts every static part inside root (the document by default). Safe to call again: a part mounts once. */
	function mount(root = document) {
		mount$5(root);
		mount$1(root);
		mount$10(root);
		mount$9(root);
		mount$6(root);
		mount$7(root);
		mount$4(root);
		mount$11(root);
		mount$3(root);
		mount$2(root);
		mount$8(root);
	}
	window.udStatic = {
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
			dialog: markup$6,
			sheet: sheetMarkup,
			confirm: confirmMarkup,
			toastRegion: markup,
			choiceGroup: markup$13,
			swatchPicker: swatchMarkup,
			productTile: markup$1,
			copyButton: markup$9,
			checkbox: markup$10,
			kbd: markup$5,
			filterBar: barMarkup,
			filterChip: chipMarkup,
			filterAdd: addMarkup,
			codeBlock: markup$8,
			metricCard: markup$2,
			breadcrumbs: markup$11,
			descriptionList: markup$7,
			pagination: markup$3,
			listRow: markup$4,
			metricGroup: groupMarkup,
			appearance: markup$12
		}
	};
	if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => mount(document), { once: true });
	else mount(document);
	//#endregion
})();
