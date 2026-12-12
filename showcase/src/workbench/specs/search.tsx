import { examplePage, Note } from '../example-kit';
import type { ComponentSpec, MatrixCell } from '../types';

// Static batch 1 (W1-25, D-74, roadmap spec 22): ud-search ships before its React twin, which comes in
// wave 3 under this page's name. The React row says so; the static row is the pattern as it ships.
// A role="search" form is a landmark: each cell names its own, so the names stay unique.
const named = (cell: MatrixCell) => `Catalog search, ${cell.values.example.toLowerCase()}`;

const REACT_LATER = () => <Note>No React twin yet: it comes in wave 3 (D-74). The row below is the static pattern.</Note>;

export default examplePage({
  name: 'search',
  title: 'Search',
  group: 'Fields',
  useWhen:
    'One field that finds within a list or a catalog: a form with role="search" around one ud-input of type="search", named by its aria-label or a label. The wrapper draws the magnifier, so the field keeps its own height, border and focus ring. Static only for now; the React twin comes in wave 3.',
  source: 'css/components.css',
  rules: [
    'D-74: static batch 1, CSS only, its React twin in wave 3',
    'Ban 13: a control has an accessible name',
    'Ban 20: --control-height, 32px on a mouse in operations, 44px on touch and below 768px',
    'DESIGN.md Contrast: a field border 3:1, the magnifier in the quiet text colour',
  ],
  examples: [
    {
      name: 'Empty',
      render: REACT_LATER,
      static: (cell) => (
        <form className="ud-search" role="search" aria-label={named(cell)} action="" onSubmit={(event) => event.preventDefault()} style={{ maxInlineSize: '18rem' }}>
          <input className="ud-input" type="search" name="q" aria-label="Search the catalog" placeholder="Search the catalog" />
        </form>
      ),
    },
    {
      name: 'With a query',
      render: REACT_LATER,
      static: (cell) => (
        <form className="ud-search" role="search" aria-label={named(cell)} action="" onSubmit={(event) => event.preventDefault()} style={{ maxInlineSize: '18rem' }}>
          <input className="ud-input" type="search" name="q" aria-label="Search the catalog" defaultValue="Hoodie" />
        </form>
      ),
    },
    {
      name: 'Disabled',
      render: REACT_LATER,
      static: (cell) => (
        <form className="ud-search" role="search" aria-label={named(cell)} action="" onSubmit={(event) => event.preventDefault()} style={{ maxInlineSize: '18rem' }}>
          <input className="ud-input" type="search" name="q" aria-label="Search the catalog" placeholder="Search the catalog" disabled />
        </form>
      ),
    },
  ],
  staticLabel: 'Static ud-search',
  staticClasses: () => 'ud-search, ud-input',
  notInMatrix: {
    'Hover, pressed, focus': 'The field is a ud-input: its states are on the Input page. The wrapper adds the magnifier only.',
  },
  measure: '.ud-search > .ud-input',
}) satisfies ComponentSpec;
