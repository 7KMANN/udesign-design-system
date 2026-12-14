import type { ReactNode } from 'react';
import { examplePage, Note } from '../example-kit';
import type { ComponentSpec, MatrixCell } from '../types';

// Static batch 1 (W1-25, D-74, roadmap spec 22): ud-pagination ships before its React twin, which
// comes in wave 3 under this page's name. The current page is in ink on the selected role, never the
// accent fill; the ends are ud-pagination-prev and ud-pagination-next. Under 768px it is one line
// (Kaleb, 2026-12-12: "Previous, Page 5 of 12, Next (Recommended)"; Δ-145): Previous, the
// ud-pagination-page line, Next; open this page with &viewport=mobile to see it.
const REACT_LATER = () => <Note>No React twin yet: it comes in wave 3 (D-74). The row below is the static pattern.</Note>;

// The links go nowhere in the workbench: a click on one would leave the page.
const stay = (event: { preventDefault: () => void }) => event.preventDefault();
const Page = ({ n, current }: { n: number; current?: boolean }) => (
  <a href={`#page-${n}`} onClick={stay} aria-current={current ? 'page' : undefined}>
    {n}
  </a>
);
const Gap = () => <span aria-hidden="true">…</span>;

// Each cell's nav is a landmark: its name says which cell it is, so the names stay unique.
const named = (cell: MatrixCell) => `Catalog pages, ${cell.values.example.toLowerCase()}, ${cell.state}`;

function Pages({ children, first, last, label, page, of }: { children: ReactNode; first?: boolean; last?: boolean; label: string; page?: number; of?: number }) {
  return (
    <nav className="ud-pagination" aria-label={label}>
      {first ? (
        <a className="ud-pagination-prev" aria-disabled="true">
          Previous
        </a>
      ) : (
        <a className="ud-pagination-prev" href="#previous" onClick={stay}>
          Previous
        </a>
      )}
      {children}
      {page && of ? <span className="ud-pagination-page">{`Page ${page} of ${of}`}</span> : null}
      {last ? (
        <a className="ud-pagination-next" aria-disabled="true">
          Next
        </a>
      ) : (
        <a className="ud-pagination-next" href="#next" onClick={stay}>
          Next
        </a>
      )}
    </nav>
  );
}

export default examplePage({
  name: 'pagination',
  title: 'Pagination',
  group: 'Navigation',
  useWhen:
    'The pages of a long list or catalog, each a link to its own address: a nav named for what it pages, the current page aria-current="page", Previous and Next at the ends. On a phone (under 768px) one line: Previous, "Page 5 of 12", Next; on a desk the numbers. Static only for now; the React twin comes in wave 3.',
  source: 'css/components.css',
  rules: [
    'D-74: static batch 1, CSS only, its React twin in wave 3',
    'Roadmap spec 22: "the current page in ink and the selected role, not the accent fill"',
    'Rule 2: every link hovers, presses and shows its focus ring (tests/component-css.test.mjs)',
    'Ban 20: each link is --control-height, a touch target on a phone',
    'Kaleb, 2026-12-12: "Previous, Page 5 of 12, Next (Recommended)": under 768px ud-pagination-page replaces the numbers (Δ-145)',
  ],
  // Rest and focus only: a run of pages needs a wide cell, and four columns would wrap it. Hover and
  // press are the ladder fills every control shares; the static catalog shows them live.
  states: ['rest', 'focus-visible'],
  examples: [
    {
      name: 'First page',
      render: REACT_LATER,
      static: (cell) => (
        <Pages first label={named(cell)} page={1} of={3}>
          <Page n={1} current />
          <Page n={2} />
          <Page n={3} />
        </Pages>
      ),
    },
    {
      name: 'Middle of a long run',
      render: REACT_LATER,
      static: (cell) => (
        <Pages label={named(cell)} page={5} of={12}>
          <Page n={1} />
          <Gap />
          <Page n={5} current />
          <Page n={6} />
          <Gap />
          <Page n={12} />
        </Pages>
      ),
    },
    {
      name: 'Last page',
      render: REACT_LATER,
      static: (cell) => (
        <Pages last label={named(cell)} page={3} of={3}>
          <Page n={1} />
          <Page n={2} />
          <Page n={3} current />
        </Pages>
      ),
    },
    {
      name: 'No page line',
      render: REACT_LATER,
      // An older nav without ud-pagination-page keeps its numbers at every width, wrapping on a phone.
      static: (cell) => (
        <Pages label={named(cell)}>
          <Page n={1} />
          <Page n={2} current />
          <Page n={3} />
        </Pages>
      ),
    },
  ],
  staticLabel: 'Static ud-pagination',
  // The row label names the class that differs: both a nav with the page line and one without are
  // ud-pagination, and the longer pair would run past the 11rem label column.
  staticClasses: (example) => (example === 'No page line' ? 'ud-pagination' : 'ud-pagination-page'),
  notInMatrix: {
    'Hover, pressed': 'The ladder fills every control shares, held by tests/component-css.test.mjs; four columns would wrap the run. examples/static-catalog.html shows them live.',
    Disabled: 'An end with no page to go to is aria-disabled with no href: the First and Last page rows show it.',
  },
  measure: '.ud-pagination > a',
}) satisfies ComponentSpec;
