import { Search } from '@/components/ui/search';
import { examplePage } from '../example-kit';
import type { ComponentSpec, MatrixCell } from '../types';

// Search (W3-19, D-95 proposed): the React twin of ud-search, the static pattern of static batch 1
// (W1-25, D-74). Both draw from dist/tokens.css: the wrapper's magnifier, the field's height, border
// and focus ring, and the clear button while the field holds text. A role="search" form is a
// landmark: each cell names its own, so the names stay unique.
const named = (cell: MatrixCell, kind: string) => `Catalog search, ${cell.values.example.toLowerCase()}, ${kind}`;

export default examplePage({
  name: 'search',
  title: 'Search',
  group: 'Fields',
  useWhen:
    'One field that finds within a list or a catalog: a form with role="search" around one ud-input of type="search", named by its label. The wrapper draws the magnifier, so the field keeps its own height, border and focus ring. While it holds text a clear button shows at its end; Escape empties it. Every keystroke applies; Enter never reloads.',
  source: 'registry/new-york/ui/search.tsx',
  rules: [
    'D-95 (proposed): the React twin of ud-search, one stylesheet for both',
    'D-74: static batch 1, the CSS pattern first',
    'Ban 13: a control has an accessible name; the clear button says "Clear search"',
    'Ban 16: no control without a pressed state',
    'Ban 20: --control-height, 32px on a mouse in operations, 44px on touch and below 768px',
    'DESIGN.md Contrast: a field border 3:1, the magnifier in the quiet text colour',
  ],
  examples: [
    {
      name: 'Empty',
      render: (cell) => <Search label="Search the catalog" landmark={named(cell, 'React')} formClassName="max-w-72" />,
      static: (cell) => (
        <form className="ud-search" role="search" aria-label={named(cell, 'static')} action="" onSubmit={(event) => event.preventDefault()} style={{ maxInlineSize: '18rem' }}>
          <input className="ud-input" type="search" name="q" aria-label="Search the catalog" placeholder="Search the catalog" />
        </form>
      ),
    },
    {
      name: 'With a query',
      render: (cell) => <Search label="Search the catalog" landmark={named(cell, 'React')} defaultValue="Hoodie" formClassName="max-w-72" />,
      static: (cell) => (
        // The static clear: a reset button, shown while the field holds text (it needs a placeholder,
        // which :placeholder-shown reads). A page that searches by its address links to the address
        // without q instead.
        <form className="ud-search" role="search" aria-label={named(cell, 'static')} action="" onSubmit={(event) => event.preventDefault()} style={{ maxInlineSize: '18rem' }}>
          <input className="ud-input" type="search" name="q" aria-label="Search the catalog" placeholder="Search the catalog" defaultValue="Hoodie" />
          <button className="ud-search-clear" type="reset" aria-label="Clear search" />
        </form>
      ),
    },
    {
      name: 'Disabled',
      render: (cell) => <Search label="Search the catalog" landmark={named(cell, 'React')} defaultValue="Hoodie" disabled formClassName="max-w-72" />,
      static: (cell) => (
        <form className="ud-search" role="search" aria-label={named(cell, 'static')} action="" onSubmit={(event) => event.preventDefault()} style={{ maxInlineSize: '18rem' }}>
          <input className="ud-input" type="search" name="q" aria-label="Search the catalog" placeholder="Search the catalog" defaultValue="Hoodie" disabled />
        </form>
      ),
    },
  ],
  staticLabel: 'Static ud-search',
  staticClasses: (example) => (example === 'With a query' ? 'ud-search, ud-search-clear' : 'ud-search, ud-input'),
  notInMatrix: {
    'Hover, pressed, focus': 'The field is a ud-input: its states are on the Input page. The wrapper adds the magnifier and the clear button, whose hover and press are the canvas steps.',
    Disabled: 'A held field shows no clear button: nothing in it can change.',
  },
  measure: '.ud-search > .ud-input',
}) satisfies ComponentSpec;
