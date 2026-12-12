import { ClipboardList } from 'lucide-react';
import { NavGroup, NavItem } from '@/components/ui/nav-item';
import type { ComponentSpec } from '../types';

// Rows: an item with a label only, with an icon, with a count, and the current page. A nav item
// sits in the sidebar, on the canvas, so the cell is the canvas; the current item is a tab of the
// work panel. Each cell holds one item 10rem wide, so the five states fit beside each other.
const KINDS = ['label', 'icon', 'count', 'current', 'group heading'] as const;
type Kind = (typeof KINDS)[number];

const WIDTH = { inlineSize: '10rem' };
const icon = <ClipboardList aria-hidden="true" />;
// The static icon: lucide's ClipboardList as plain SVG, the way a static page writes one.
const STATIC_ICON = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect width="8" height="4" x="8" y="2" rx="1" ry="1" />
    <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
    <path d="M12 11h4" />
    <path d="M12 16h4" />
    <path d="M8 11h.01" />
    <path d="M8 16h.01" />
  </svg>
);

export default {
  name: 'nav-item',
  title: 'NavItem',
  group: 'Navigation',
  useWhen:
    'One entry of the AppShell sidebar or its phone sheet, as a button or, with asChild, your router\'s link. current marks the page the person is on. NavGroup gives a few items a heading that folds them away. Navigation is chrome: never the accent.',
  source: 'registry/new-york/ui/nav-item.tsx',
  rules: [
    'D-69 (proposed): the sidebar sits on the canvas; the current item is a tab of the work panel, --sidebar-accent and a 600 label',
    'D-69 (proposed): --nav-item-height, 32px on a mouse from md, 44px on touch and below md, 40px on the floor',
    'Rule 5: in operations the accent never appears in navigation',
    'Ban 16: no control without a pressed state',
    'Ban 17: internal navigation goes through the framework\'s link (asChild)',
    'Ban 20: 44px targets on touch',
    'D-72 (proposed): a count is a Counter, and nothing shows at 0',
  ],
  axes: [{ name: 'kind', label: 'Item', values: KINDS }],
  states: ['rest', 'hover', 'pressed', 'focus-visible', 'disabled'],
  notInMatrix: {
    Pending: 'A nav item navigates; the page it opens shows its own loading.',
    Closed: 'A closed NavGroup hides its items; the group heading row shows the chevron, and the tests open and close it.',
  },
  notApplicable: (cell) =>
    cell.values.kind === 'group heading' && cell.state === 'disabled' ? 'A group heading folds its items; it is never disabled.' : null,
  label: 'Commandes',
  render: (cell) => {
    const kind = cell.values.kind as Kind;
    if (kind === 'group heading') {
      return (
        <div style={WIDTH}>
          <NavGroup label={cell.label}>
            <NavItem>Soumissions</NavItem>
          </NavGroup>
        </div>
      );
    }
    return (
      <div style={WIDTH}>
        <NavItem
          icon={kind === 'icon' ? icon : undefined}
          count={kind === 'count' || kind === 'current' ? 14 : undefined}
          current={kind === 'current'}
          disabled={cell.state === 'disabled'}
        >
          {cell.label}
        </NavItem>
      </div>
    );
  },
  staticTwin: {
    label: 'Static ud-nav-item',
    classes: (values) => (values.kind === 'group heading' ? 'ud-nav-group' : 'ud-nav-item'),
    notApplicable: (cell) =>
      cell.values.kind === 'group heading' && cell.state === 'disabled' ? 'A group heading folds its items; it is never disabled.' : null,
    render: (cell) => {
      const kind = cell.values.kind as Kind;
      if (kind === 'group heading') {
        return (
          <div style={WIDTH}>
            <details className="ud-nav-group" open>
              <summary>{cell.label}</summary>
              <button type="button" className="ud-nav-item">
                <span>Soumissions</span>
              </button>
            </details>
          </div>
        );
      }
      return (
        <div style={WIDTH}>
          <button
            type="button"
            className="ud-nav-item"
            aria-current={kind === 'current' ? 'page' : undefined}
            disabled={cell.state === 'disabled'}
          >
            {kind === 'icon' ? STATIC_ICON : null}
            <span>{cell.label}</span>
            {kind === 'count' || kind === 'current' ? <span className="ud-counter">14</span> : null}
          </button>
        </div>
      );
    },
  },
  measure: '[data-slot="nav-item"], [data-slot="nav-group-heading"], .ud-nav-item, .ud-nav-group > summary',
} satisfies ComponentSpec;
