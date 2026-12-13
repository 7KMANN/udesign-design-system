import type { CSSProperties } from 'react';
import { examplePage, Note } from '../example-kit';
import type { ComponentSpec } from '../types';

// Static batch 2 (W2-28, D-83 proposed, roadmap spec 23): ud-product-tile ships as a static pattern
// for the generators' product grids. Its React form is Pressable (asChild, around a link) and a Card,
// so it has no component of its own; the page keeps the name a twin would take. The photo is a
// showcase placeholder (showcase/public/gallery).
// Short, because it repeats in each state's cell; the page header says the rest.
const REACT_FORM = () => <Note>No React component: Pressable asChild around the link, a Card inside.</Note>;
const PHOTO = 'gallery/photo-1.svg?w=640';
const TILE = { inlineSize: '12rem' };

export default examplePage({
  name: 'product-tile',
  title: 'Product tile',
  group: 'Media and identity',
  useWhen:
    'One product in a grid of products: its photo, its name and one meta line (the colours it comes in, a price), the whole tile one press. A link when it opens the product, a button with aria-pressed when it picks one on the page. Static only: a generated product page writes it with udStatic.markup.productTile or the Python product_tile.',
  source: 'css/components.css',
  rules: [
    'Roadmap spec 23: "ud-product-tile, a static pattern; its React form is Pressable plus Card"',
    'D-83 (proposed): static batch 2, written by dist/ud-static.js and dist/py/udstatic the same way',
    'D-54, D-63: a cut-out shows whole (contain); a photo with a background of its own fills its box (cover)',
    'Rule 2, ban 16: the whole tile hovers, presses (the subtle scale of a wide surface) and shows its focus ring',
    'Ban 11: selected is the boundary and aria-current or aria-pressed, never a colour alone',
  ],
  states: ['rest', 'hover', 'pressed', 'focus-visible'],
  examples: [
    {
      name: 'Link, cut-out photo',
      render: REACT_FORM,
      static: () => (
        <a className="ud-pressable ud-card ud-product-tile" href="#heavy-tee" style={TILE}>
          <span className="ud-product-tile-photo">
            <img src={PHOTO} alt="" loading="lazy" decoding="async" />
          </span>
          <span className="ud-product-tile-title">Heavy Tee</span>{' '}
          <span className="ud-product-tile-meta">8 couleurs</span>
        </a>
      ),
    },
    {
      name: 'Link, current product',
      render: REACT_FORM,
      static: () => (
        <a className="ud-pressable ud-card ud-product-tile" href="#heavy-tee" aria-current="true" style={TILE}>
          <span className="ud-product-tile-photo">
            <img src={PHOTO} alt="" loading="lazy" decoding="async" />
          </span>
          <span className="ud-product-tile-title">Heavy Tee</span>{' '}
          <span className="ud-product-tile-meta">8 couleurs</span>
        </a>
      ),
    },
    {
      name: 'Button, picked, cover 4 / 5',
      render: REACT_FORM,
      static: () => (
        <button className="ud-pressable ud-card ud-product-tile" type="button" aria-pressed="true" style={TILE}>
          <span className="ud-product-tile-photo" data-fit="cover" style={{ '--tile-ratio': '4 / 5' } as CSSProperties}>
            <img src={PHOTO} alt="" loading="lazy" decoding="async" />
          </span>
          <span className="ud-product-tile-title">Casquette 5 panneaux</span>{' '}
          <span className="ud-product-tile-meta">Taille unique</span>
        </button>
      ),
    },
    {
      name: 'Long name, no meta',
      render: REACT_FORM,
      static: () => (
        <a className="ud-pressable ud-card ud-product-tile" href="#coton-ouate" style={TILE}>
          <span className="ud-product-tile-photo">
            <img src={PHOTO} alt="" loading="lazy" decoding="async" />
          </span>
          <span className="ud-product-tile-title">Coton ouaté à capuchon, molleton épais, fermeture éclair pleine longueur</span>
        </a>
      ),
    },
  ],
  staticLabel: 'Static ud-product-tile',
  // Short: the row header does not wrap. The element is ud-pressable ud-card ud-product-tile.
  staticClasses: () => 'ud-product-tile',
  notInMatrix: {
    Disabled: 'A product that cannot be had leaves the grid, or says so in its meta line; a tile is never disabled.',
    'In a grid': 'A grid of tiles (repeat(auto-fill, minmax(10rem, 1fr))) is in examples/static-catalog.html, the "Personnaliser" section.',
  },
  measure: '.ud-product-tile',
}) satisfies ComponentSpec;
