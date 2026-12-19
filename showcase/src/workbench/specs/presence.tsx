import { Copy, Ellipsis } from 'lucide-react';
import { AppShell, AppShellHeader, AppShellPane, AppShellPanes } from '@/components/ui/app-shell';
import { Breadcrumbs, type BreadcrumbItem } from '@/components/ui/breadcrumbs';
import { Button } from '@/components/ui/button';
import { IconButton } from '@/components/ui/icon-button';
import { ListRow, ListRowMeta, ListRows } from '@/components/ui/list-row';
import { Menu, MenuContent, MenuItem, MenuTrigger } from '@/components/ui/menu';
import { Presence, type PresencePerson } from '@/components/ui/presence';
import { examplePage, FramedExample } from '../example-kit';
import type { ComponentSpec } from '../types';

// Presence (v5.1.0, Δ-277 proposed, under D-113, amends D-64): who else is viewing a record. The page
// brings the people from its live feed; here they are placeholder names. The record header is a frame
// pinned to operations, so its width is the window's (the e2e test opens it at 375).

const PEOPLE: PresencePerson[] = [
  { id: 'jules', name: 'Jules' },
  { id: 'maya', name: 'Maya' },
  { id: 'lea', name: 'Léa' },
  { id: 'sam', name: 'Sam' },
  { id: 'noe', name: 'Noé' },
];

const TRAIL: BreadcrumbItem[] = [
  { label: 'Commandes', href: '#commandes' },
  { label: 'En production', href: '#production' },
  { label: 'J-2418' },
];

function Header() {
  return (
    <AppShell sidebar="none">
      <AppShellHeader
        breadcrumbs={<Breadcrumbs items={TRAIL} lang="fr" />}
        actions={
          <>
            <Presence people={PEOPLE} />
            <IconButton variant="ghost" icon={<Copy />} label="Copier le lien" />
            <Menu>
              <MenuTrigger render={<IconButton variant="ghost" icon={<Ellipsis />} label="Plus d'actions" />} />
              <MenuContent>
                <MenuItem>Dupliquer</MenuItem>
                <MenuItem>Archiver</MenuItem>
              </MenuContent>
            </Menu>
          </>
        }
        accent={<Button>Facturer</Button>}
        title="48 casquettes brodées"
        // v5.2.0 (P-17): a category is words in the line under the title (D-75); the one box after the
        // title is the record's status.
        description="Brodé · Club de soccer Les Faucons, livrée le 18 décembre"
      />
      <AppShellPanes>
        <AppShellPane aria-label="Aperçu">
          <div className="grid gap-2 p-[var(--surface-padding,1rem)]">
            <p className="m-0 text-[var(--muted-foreground)]">Le contenu de la commande.</p>
          </div>
        </AppShellPane>
      </AppShellPanes>
    </AppShell>
  );
}

const ROWS = [
  { id: 'J-2418', title: '48 casquettes brodées', due: '18 déc.', viewers: PEOPLE.slice(0, 2) },
  { id: 'J-2419', title: '120 t-shirts DTF', due: '20 déc.', viewers: [] },
  { id: 'J-2420', title: '24 hoodies, Boutique Rivière-du-Loup', due: '22 déc.', viewers: PEOPLE.slice(2, 3) },
];

function Rows() {
  return (
    <ListRows aria-label="Commandes" keys="none" style={{ inlineSize: 'min(100%, 32rem)' }}>
      {ROWS.map((row) => (
        <ListRow
          key={row.id}
          value={row.id}
          title={row.title}
          onOpen={() => undefined}
          meta={
            <>
              {row.viewers.length > 0 ? (
                <ListRowMeta>
                  {/* Out of the Tab order: the row's title is the list's one stop, and its description carries the sentence. */}
                  <Presence people={row.viewers} variant="dot" tabIndex={-1} />
                </ListRowMeta>
              ) : null}
              <ListRowMeta>{row.due}</ListRowMeta>
            </>
          }
        />
      ))}
    </ListRows>
  );
}

function Counts({ lang }: { lang?: 'en' }) {
  return (
    <dl className="m-0 grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-3">
      {[1, 2, 3, 5].map((count) => (
        <div key={count} className="contents">
          <dt className="text-[var(--muted-foreground)] [font-variant-numeric:tabular-nums]">{count}</dt>
          <dd className="m-0">
            <Presence people={PEOPLE.slice(0, count)} lang={lang} />
          </dd>
        </div>
      ))}
    </dl>
  );
}

export default examplePage({
  name: 'presence',
  title: 'Presence',
  group: 'Media and identity',
  useWhen:
    'Who else is viewing a record, from the page\'s live feed: a stack of small avatars in the record\'s header, or a dot in a row\'s meta. Not for who owns a record: that is a field, an Avatar beside a name.',
  source: 'registry/new-york/ui/presence.tsx',
  rules: [
    'Δ-277 (proposed, D-113\'s terms, amends D-64): three avatars then +n, the whole named by one sentence, the names in a Tooltip',
    'The avatars are hidden: one role="img" element, a Tab stop, its Tooltip on hover and on keyboard focus',
    'In a ListRow\'s meta the dot takes tabIndex={-1}: the row\'s title stays the one Tab stop and its description carries the sentence; a hover still opens the Tooltip',
    'Ban 12: the +n tag is a tag, never a pill',
    'Nobody: nothing renders; a person on two tabs counts once',
  ],
  examples: [
    {
      name: 'In a record header',
      render: () => (
        <FramedExample component="presence" example="In a record header" title="Presence in a record header, beside its actions" pin="operations" height="16rem">
          <Header />
        </FramedExample>
      ),
    },
    { name: "In a row's meta", render: () => <Rows /> },
    { name: '1, 2, 3 and 5 people', render: () => <Counts /> },
    { name: 'In English', render: () => <Counts lang="en" /> },
  ],
  measure: '[data-slot="presence"]',
}) satisfies ComponentSpec;
