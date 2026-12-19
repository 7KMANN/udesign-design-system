import { useEffect, useState } from 'react';
import { ClipboardList, Factory, FileText } from 'lucide-react';
import { AppShellSidebar } from '@/components/ui/app-shell';
import { Button } from '@/components/ui/button';
import { NavGroup, NavItem } from '@/components/ui/nav-item';
import { RenderExamples, renderBlock } from '../example-kit';
import type { ComponentSpec } from '../types';

// Rows: an item with a label only, with an icon, with a count, and the current page. A nav item
// sits in the sidebar, on the canvas, so the cell is the canvas; the current item is a tab of the
// work panel. Each cell holds one item 10rem wide, so the five states fit beside each other.
// Wave 4 (W4-28, D-103 proposed): "rail" and "rail, current" are an item with its icon and count in
// the sidebar folded to the rail, 4rem: the icon alone, the label and the count kept in its name and
// shown in a Tooltip on its right (React) or its title (static).
const KINDS = ['label', 'icon', 'count', 'current', 'group heading', 'rail', 'rail, current'] as const;
type Kind = (typeof KINDS)[number];

const WIDTH = { inlineSize: '10rem' };
const RAIL = { inlineSize: '4rem' };
const icon = <ClipboardList aria-hidden="true" />;
// The static icon: lucide's ClipboardList as plain SVG, the way a static page writes one.
// v5.1.0 (Δ-275 proposed): the count while it loads. Its own block under the matrix, so the matrix
// and its screenshot keep their rows: countLoading draws a placeholder a figure's size (D-58), and
// the count takes its place when it comes, nothing beside it moving. "Recharger" loads it again (1.5s).
function CountLoading() {
  const [loading, setLoading] = useState(true);
  const [round, setRound] = useState(0);
  useEffect(() => {
    setLoading(true);
    const timer = window.setTimeout(() => setLoading(false), 1500);
    return () => window.clearTimeout(timer);
  }, [round]);
  return (
    <div className="grid justify-items-start gap-2">
      <div className="grid gap-px" style={{ inlineSize: '12rem' }}>
        <NavItem icon={<ClipboardList aria-hidden="true" />} count={14} countLoading={loading} countProps={{ 'data-testid': 'nav-count-live' }}>
          Commandes
        </NavItem>
        <NavItem icon={<Factory aria-hidden="true" />} count={3} countLoading={loading}>
          Production
        </NavItem>
      </div>
      <Button variant="secondary" size="compact" pending={loading} onClick={() => setRound((value) => value + 1)}>
        Recharger
      </Button>
    </div>
  );
}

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
    'One entry of the AppShell sidebar or its phone sheet, as a button or, through render, your router\'s link. current marks the page the person is on. NavGroup gives a few items a heading that folds them away. Navigation is chrome: never the accent.',
  source: 'registry/new-york/ui/nav-item.tsx',
  rules: [
    'D-69 (proposed): the sidebar sits on the canvas; the current item is a tab of the work panel, --sidebar-accent and a 600 label',
    'D-69 (proposed): --nav-item-height, 32px on a mouse from md, 44px on touch and below md',
    'Rule 5: in operations the accent never appears in navigation',
    'Ban 16: no control without a pressed state',
    'Ban 17: internal navigation goes through the framework\'s link (render)',
    'Ban 20: 44px targets on touch',
    'D-72 (proposed): a count is a Counter, and nothing shows at 0',
    'D-103 (proposed): in the rail the item is its icon; the label and count stay its name and show in a Tooltip on its right',
  ],
  axes: [{ name: 'kind', label: 'Item', values: KINDS }],
  states: ['rest', 'hover', 'pressed', 'focus-visible', 'disabled'],
  notInMatrix: {
    Pending: 'A nav item navigates; the page it opens shows its own loading.',
    Closed: 'A closed NavGroup hides its items; the group heading row shows the chevron, and the tests open and close it.',
    'Rail at 375': 'Under 768px the sidebar is the phone\'s sheet and never folds (D-103), so the rail rows are empty at 375.',
  },
  notApplicable: (cell) =>
    cell.values.kind === 'group heading' && cell.state === 'disabled' ? 'A group heading folds its items; it is never disabled.' : null,
  label: 'Commandes',
  render: (cell) => {
    const kind = cell.values.kind as Kind;
    if (kind === 'rail' || kind === 'rail, current') {
      // The sidebar folded to the rail: data-sidebar on an ancestor, as AppShell writes it. role none:
      // a cell is not a landmark of its own.
      return (
        <div data-sidebar="rail" style={RAIL}>
          <AppShellSidebar role="none" className="border-r-0 bg-transparent">
            {/* The nav's own 8px inset, as the sidebar's nav has: the item is 48px and its ring fits. */}
            <div className="p-2">
              <NavItem icon={icon} count={14} current={kind === 'rail, current'} disabled={cell.state === 'disabled'}>
                {cell.label}
              </NavItem>
            </div>
          </AppShellSidebar>
        </div>
      );
    }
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
      if (kind === 'rail' || kind === 'rail, current') {
        // ud-app-shell[data-sidebar="rail"]: the item's title is its tooltip, with no script.
        return (
          <div data-sidebar="rail" style={RAIL}>
            <div className="ud-app-shell-sidebar" style={{ borderRight: 0, background: 'transparent', padding: 'var(--space-2)' }}>
              <button
                type="button"
                className="ud-nav-item"
                title={`${cell.label}, 14`}
                aria-current={kind === 'rail, current' ? 'page' : undefined}
                disabled={cell.state === 'disabled'}
              >
                {STATIC_ICON}
                <span>{cell.label}</span>
                <span className="ud-counter">14</span>
              </button>
            </div>
          </div>
        );
      }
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
  // W5-04 (D-109, Δ-220): a NavItem drawn as the router's link through render.
  blocks: [
    {
      id: 'count-loading',
      title: 'The count while it loads',
      note: 'countLoading (Δ-275, proposed) holds the count\'s room with a muted bar a figure\'s size (v5.2.0), hidden from assistive technology, until the count comes (D-58); countProps reach the Counter and the placeholder. Press Recharger to load the counts again.',
      render: () => (
        <RenderExamples
          examples={[
            { label: 'countLoading', node: <div style={{ inlineSize: '12rem' }}><NavItem icon={<FileText aria-hidden="true" />} countLoading>Soumissions</NavItem></div> },
            { label: 'count={5}, once loaded', node: <div style={{ inlineSize: '12rem' }}><NavItem icon={<FileText aria-hidden="true" />} count={5}>Soumissions</NavItem></div> },
            { label: 'live', node: <CountLoading /> },
          ]}
        />
      ),
    },
    renderBlock('NavItem', () => [
      { label: '<NavItem>', node: <div style={{ inlineSize: '12rem' }}><NavItem icon={<ClipboardList aria-hidden="true" />} count={14}>Jobs</NavItem></div> },
      { label: 'render={<a href />}', node: <div style={{ inlineSize: '12rem' }}><NavItem icon={<ClipboardList aria-hidden="true" />} count={14} render={<a href="#jobs" />}>Jobs</NavItem></div> },
      { label: 'render={(props) => <a {...props} />}, current', node: <div style={{ inlineSize: '12rem' }}><NavItem current icon={<ClipboardList aria-hidden="true" />} render={(props) => <a {...props} href="#jobs" />}>Jobs</NavItem></div> },
    ]),
  ],
} satisfies ComponentSpec;
