// Product tile for static pages (wave 2, W2-28, roadmap spec 23): one product in a grid of products,
// its photo, its name and one meta line (a price, the colours it comes in), the whole tile one press.
// ud-pressable and ud-card carry the press and the surface; ud-product-tile lays the photo out at its
// ratio (square by default) and draws the selected state. Its React form is Pressable plus Card.
// Markup only: no script. py/udstatic/product_tile.py writes the same bytes.
//
//   <a class="ud-pressable ud-card ud-product-tile" href="heavy-tee.html">
//     <span class="ud-product-tile-photo"><img src="tee-640.jpg" alt="Devant, Heavy Tee, Blanc" loading="lazy" decoding="async"></span>
//     <span class="ud-product-tile-title">Heavy Tee</span> <span class="ud-product-tile-meta">8 couleurs</span>
//   </a>
//
// A tile that opens a product is a link; a tile that picks one among several on the page is a button
// with aria-pressed. selected writes aria-current="true" on a link (the product the page shows) and
// aria-pressed="true" on a button. A photo with a background of its own fills its box: fit "cover"
// (D-63, as the gallery's); a cut-out keeps the default, contain.

import { attr, esc } from "./html"

export interface ProductTileOptions {
  title: string
  /** One short line under the title: a price, the colours it comes in. */
  meta?: string
  /** Where the tile goes; without it the tile is a button. */
  href?: string
  src?: string
  srcset?: string
  /** The photo's width in the grid, for srcset: "(min-width: 768px) 25vw, 50vw". */
  sizes?: string
  /** The photo's own alt text ("Devant, Heavy Tee, Blanc"); "" when the title already says it all. */
  alt?: string
  /** The photo box's ratio as a CSS aspect-ratio ("1 / 1" by default, "4 / 5"). */
  ratio?: string
  /** cover: a photo with a background of its own fills the box. contain (default): a cut-out. */
  fit?: "contain" | "cover"
  selected?: boolean
  /** The page's main products: their photos load at once. Off by default: they wait until near. */
  priority?: boolean
}

/** The tile as a string. */
export function markup(options: ProductTileOptions): string {
  const link = options.href !== undefined && options.href !== null
  const state = link ? attr("aria-current", options.selected ? "true" : null) : attr("aria-pressed", options.selected ? "true" : "false")
  const open = link
    ? `<a class="ud-pressable ud-card ud-product-tile"${attr("href", options.href)}${state}>`
    : `<button class="ud-pressable ud-card ud-product-tile" type="button"${state}>`
  // One declaration: a ";" or a brace in the data cannot add another.
  const ratio = options.ratio ? attr("style", `--tile-ratio: ${options.ratio.replace(/[;{}]/g, "")}`) : ""
  const photo = options.src
    ? `<span class="ud-product-tile-photo"${attr("data-fit", options.fit === "cover" ? "cover" : null)}${ratio}><img${attr("src", options.src)}${attr("srcset", options.srcset)}${attr("sizes", options.sizes)}${attr("alt", options.alt ?? "")}${attr("loading", options.priority ? null : "lazy")}${attr("fetchpriority", options.priority ? "high" : null)} decoding="async"></span>`
    : ""
  // A space before the meta line: the name reads "Heavy Tee 8 couleurs", not "Heavy Tee8 couleurs"; the
  // flex column drops it from the layout.
  const meta = options.meta ? ` <span class="ud-product-tile-meta">${esc(options.meta)}</span>` : ""
  return `${open}${photo}<span class="ud-product-tile-title">${esc(options.title)}</span>${meta}${link ? "</a>" : "</button>"}`
}
