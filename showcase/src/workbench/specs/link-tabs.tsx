import { LinkTab, LinkTabs } from '@/components/ui/link-tabs';
import { renderBlock } from '../example-kit';
import type { ComponentSpec, MatrixCell } from '../types';

// LinkTabs (W3-22, D-92 proposed): the sections of a page as links in the underline look, the twin of
// ud-link-tabs. Rows: whether the cell's link is the current page. Each cell is a bar holding one
// link, so the forced state lands on that link alone; the bar's hairline is what it sits on. The
// links point at this page's own address with a hash, so pressing one opens nothing.
const CURRENT = ['current', 'not current'] as const;

const href = (cell: MatrixCell) => `#section-${cell.values.current === 'current' ? 'apercu' : 'fichiers'}`;

export default {
  name: 'link-tabs',
  title: 'LinkTabs',
  group: 'Navigation',
  useWhen:
    'The sections of a page or a record, or the saved views of a list, when each has an address of its own: links in the underline look, the current one aria-current="page". Each is a Tab stop and opens as a link opens. Tabs that switch panels inside one page are Tabs variant="underline", the same look.',
  source: 'registry/new-york/ui/link-tabs.tsx',
  rules: [
    'D-92 (proposed): underline tabs and link tabs, one look',
    'Rule 5: the accent never in navigation',
    'Ban 16: no control without a pressed state',
    'Ban 20: 32px on a mouse in operations, 44px on touch and below 768px; the bar is 44',
    'DESIGN.md Interaction states: selected is more than a colour shift (the 2px bar and weight 600)',
    'DESIGN.md Interaction states: opacity alone is not a disabled treatment',
  ],
  axes: [{ name: 'current', label: 'Current', values: CURRENT }],
  states: ['rest', 'hover', 'pressed', 'focus-visible', 'disabled'],
  notInMatrix: {
    'A long bar': 'Past its width the bar scrolls sideways and keeps the current link in view: tests/components/link-tabs.test.tsx.',
    Pending: 'A link has no pending state: the page it opens shows its own loading.',
  },
  label: 'Aperçu',
  render: (cell) => (
    <LinkTabs aria-label={`Sections, ${cell.values.current}, ${cell.state}, React`}>
      <LinkTab href={href(cell)} current={cell.values.current === 'current'} disabled={cell.state === 'disabled'}>
        {cell.label}
      </LinkTab>
    </LinkTabs>
  ),
  staticTwin: {
    label: 'Static ud-link-tabs',
    classes: () => 'ud-link-tabs',
    render: (cell) => (
      <nav className="ud-link-tabs" aria-label={`Sections, ${cell.values.current}, ${cell.state}, static`}>
        <a
          className="ud-link-tabs-item"
          href={href(cell)}
          data-text={cell.label}
          aria-current={cell.values.current === 'current' ? 'page' : undefined}
          aria-disabled={cell.state === 'disabled' || undefined}
        >
          {cell.label}
        </a>
      </nav>
    ),
  },
  measure: '.ud-link-tabs-item',
  // W5-04 (D-109, Δ-220): the router's link through render, beside the plain href.
  blocks: [
    renderBlock('LinkTab', (where) => [
      {
        label: '<LinkTab href>, then render',
        node: (
          <LinkTabs aria-label={where ? `Sections, through render, ${where}` : 'Sections, through render'}>
            <LinkTab href="#overview" current>Overview</LinkTab>
            <LinkTab render={<a href="#files" />}>Files</LinkTab>
            <LinkTab render={(props) => <a {...props} href="#history" />}>History</LinkTab>
          </LinkTabs>
        ),
      },
    ]),
  ],
} satisfies ComponentSpec;
