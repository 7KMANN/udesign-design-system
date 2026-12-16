import { Breadcrumbs, type BreadcrumbItem } from '@/components/ui/breadcrumbs';
import { Menu, MenuContent, MenuItem, MenuTrigger } from '@/components/ui/menu';
import { examplePage, FramedExample, Note } from '../example-kit';
import type { ComponentSpec } from '../types';

// Wave 4 slice 3 (W4-19, D-102 and Δ-205 proposed): where a page sits, at the top of a record or a
// list. The React Breadcrumbs writes the ud-breadcrumbs markup, so the static row is the same markup
// typed by hand. Links point at #, so a press stays on the page.

const TRAIL: BreadcrumbItem[] = [
  { label: 'Commandes', href: '#commandes' },
  { label: 'En production', href: '#production' },
  { label: 'J-2418 Casquettes brodées' },
];

const LONG: BreadcrumbItem[] = [
  { label: 'Clients', href: '#clients' },
  { label: 'Club de soccer Les Faucons de Sherbrooke, section juniors', href: '#client' },
  { label: 'Soumission S-1207, 48 casquettes brodées et 120 t-shirts imprimés en DTF' },
];

const withMenu = (items: BreadcrumbItem[], index: number): BreadcrumbItem[] =>
  items.map((item, at) =>
    at === index
      ? {
          ...item,
          menu: (trigger) => (
            <Menu>
              <MenuTrigger render={trigger} />
              <MenuContent>
                <MenuItem>En retard</MenuItem>
                <MenuItem>Cette semaine</MenuItem>
                <MenuItem>Toutes les commandes</MenuItem>
              </MenuContent>
            </Menu>
          ),
        }
      : item,
  );

const staticTrail = (items: BreadcrumbItem[], menuAt?: number) => (
  <nav className="ud-breadcrumbs" aria-label="Fil d'Ariane">
    <ol>
      {items.map((item, index) => (
        <li key={index}>
          {index === items.length - 1 ? <span aria-current="page">{item.label}</span> : item.href ? <a href={item.href}>{item.label}</a> : <span>{item.label}</span>}
          {index === menuAt ? <button className="ud-breadcrumbs-menu" type="button" aria-haspopup="menu" aria-label={`Autres vues : ${String(item.label)}`} /> : null}
        </li>
      ))}
    </ol>
  </nav>
);

export default examplePage({
  name: 'breadcrumbs',
  title: 'Breadcrumbs',
  group: 'Navigation',
  useWhen:
    'At the top of a record or a list page, first in AppShellHeader: the pages above this one as links, the page itself last. Not for a flow\'s steps (ud-steps) or a page\'s sections (LinkTabs). Under 768px only the parent shows, as a way back.',
  source: 'registry/new-york/ui/breadcrumbs.tsx',
  rules: [
    'D-102 (proposed): a new decision beside D-52, the top of a record page; Breadcrumbs is in core and imports no Base UI',
    'The ancestors are muted links, the page itself a span with aria-current="page" in ink, never a link',
    'The separators are drawn by the stylesheet with empty alternative text: a screen reader hears the pages alone',
    'One line: each label cut with an ellipsis at 16rem',
    'Δ-205 (proposed): under 768px only the parent, after a back chevron, 44 high; the menu chevron hides',
    'Ban 17: linkAs takes the product\'s router link, as DataTable\'s does (question 122, b); a plain <a> without it',
    'A crumb\'s chevron opens the product\'s Menu of sibling views; the static page links them instead',
  ],
  states: ['rest', 'hover', 'pressed', 'focus-visible'],
  notApplicable: (example, state) => (example.startsWith('Phone') && state !== 'rest' ? 'The phone form is drawn in a frame; its states are the desktop rows\'.' : null),
  staticLabel: 'Static ud-breadcrumbs',
  staticClasses: (example) => (example.includes('menu') ? 'ud-breadcrumbs, ud-breadcrumbs-menu' : 'ud-breadcrumbs'),
  examples: [
    { name: 'A record', render: () => <Breadcrumbs items={TRAIL} lang="fr" />, static: () => staticTrail(TRAIL) },
    { name: 'A view with a menu', render: () => <Breadcrumbs items={withMenu(TRAIL, 1)} lang="fr" />, static: () => staticTrail(TRAIL, 1) },
    {
      name: 'Long labels',
      render: () => (
        <div style={{ inlineSize: '100%', maxInlineSize: '40rem' }}>
          <Breadcrumbs items={LONG} lang="fr" />
        </div>
      ),
      static: () => <div style={{ inlineSize: '100%', maxInlineSize: '40rem' }}>{staticTrail(LONG)}</div>,
    },
    {
      name: 'English',
      render: () => (
        <div lang="en-CA">
          <Breadcrumbs items={[{ label: 'Orders', href: '#orders' }, { label: 'J-2418 Embroidered caps' }]} />
        </div>
      ),
      static: () => (
        <nav className="ud-breadcrumbs" aria-label="Breadcrumb" lang="en-CA">
          <ol>
            <li>
              <a href="#orders">Orders</a>
            </li>
            <li>
              <span aria-current="page">J-2418 Embroidered caps</span>
            </li>
          </ol>
        </nav>
      ),
    },
    {
      name: 'Phone, 375px',
      render: () => (
        <FramedExample component="breadcrumbs" example="Phone, 375px" title="Breadcrumbs at 375px" width={375} height="8rem">
          <div className="wbx-stage-page">
            <Breadcrumbs items={withMenu(TRAIL, 1)} lang="fr" />
            <Note>Only the parent shows, as a way back, 44 high; the title under it names the page.</Note>
          </div>
        </FramedExample>
      ),
      static: 'The static row draws the same markup; the phone rule is the same CSS, in this frame.',
    },
  ],
  measure: '.ud-breadcrumbs a, .ud-breadcrumbs span, .ud-breadcrumbs-menu',
}) satisfies ComponentSpec;
