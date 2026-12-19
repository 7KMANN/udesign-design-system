import { useState } from 'react';
import { Copy, Ellipsis } from 'lucide-react';
import { AppShell, AppShellHeader, AppShellPane, AppShellPanes } from '@/components/ui/app-shell';
import { Breadcrumbs, type BreadcrumbItem } from '@/components/ui/breadcrumbs';
import { Button } from '@/components/ui/button';
import { IconButton } from '@/components/ui/icon-button';
import { LinkTab, LinkTabs } from '@/components/ui/link-tabs';
import { Menu, MenuContent, MenuItem, MenuTrigger } from '@/components/ui/menu';
import { Picker, type PickerOption } from '@/components/ui/picker';
import { examplePage, FramedExample } from '../example-kit';
import type { ComponentSpec } from '../types';

// Wave 4 slice 3 (W4-20, D-102 proposed): the top of a record or a list page, a part of
// registry/new-york/ui/app-shell.tsx with a page of its own. It sits where AppShellToolbar sits, on the
// work panel's top, so every example is a frame pinned to operations. Placeholder data.

const TRAIL: BreadcrumbItem[] = [
  { label: 'Commandes', href: '#commandes' },
  { label: 'En production', href: '#production' },
  { label: 'J-2418' },
];

const STATUS: PickerOption[] = [
  { value: 'waiting', label: 'En attente des articles' },
  { value: 'production', label: 'En production' },
  { value: 'ready', label: 'Prête' },
];

function Status() {
  const [value, setValue] = useState<string | null>('production');
  return <Picker label="Statut" trigger="chip" items={STATUS} value={value} onValueChange={setValue} />;
}

function Actions({ fold = false }: { fold?: boolean }) {
  return (
    <>
      {fold ? null : <IconButton variant="ghost" icon={<Copy />} label="Copier le lien" />}
      <Menu>
        <MenuTrigger render={<IconButton variant="ghost" icon={<Ellipsis />} label="Plus d'actions" />} />
        <MenuContent>
          {fold ? <MenuItem>Copier le lien</MenuItem> : null}
          <MenuItem>Dupliquer</MenuItem>
          <MenuItem>Archiver</MenuItem>
        </MenuContent>
      </Menu>
    </>
  );
}

const Tabs = () => (
  <LinkTabs aria-label="Sections de la commande">
    <LinkTab href="#apercu" current>
      Aperçu
    </LinkTab>
    <LinkTab href="#articles">Articles</LinkTab>
    <LinkTab href="#activite">Activité</LinkTab>
  </LinkTabs>
);

/** A record page's top, as a product composes it. */
function RecordHeader({ phone = false, tabs = true, title = '48 casquettes brodées' }: { phone?: boolean; tabs?: boolean; title?: string }) {
  return (
    <AppShellHeader
      breadcrumbs={<Breadcrumbs items={TRAIL} lang="fr" />}
      actions={<Actions fold={phone} />}
      accent={<Button>Facturer</Button>}
      title={title}
      // v5.2.0 (P-17): the status is the one box, after the title; the category is words in the line
      // under it (D-75), and the status slot before the title is for an icon only.
      badge={<Status />}
      description="Brodé · Club de soccer Les Faucons, livrée le 18 décembre"
      tabs={tabs ? <Tabs /> : undefined}
    />
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <AppShell className="md:grid-cols-[minmax(0,1fr)]">
      {children}
      <AppShellPanes>
        <AppShellPane aria-label="Aperçu">
          <div className="grid gap-2 p-[var(--surface-padding,1rem)]">
            <p className="text-[var(--muted-foreground)]">Le contenu de l'onglet Aperçu.</p>
          </div>
        </AppShellPane>
      </AppShellPanes>
    </AppShell>
  );
}

export default examplePage({
  name: 'app-shell-header',
  title: 'AppShellHeader',
  group: 'Shells',
  useWhen:
    'The top of a record or a list page in AppShell, in place of AppShellToolbar: where the page sits (Breadcrumbs), its actions and its one accent action, its title with the status and a tag, a line under it, and its sections. A list page uses the breadcrumbs, the title and the actions alone.',
  source: 'registry/new-york/ui/app-shell.tsx',
  rules: [
    'D-102 (proposed): a new decision beside D-52, the top of a record page; AppShellHeader ships in app-shell',
    'Breadcrumbs first, the actions on the right, the accent last in the first row from 768px; under 768px the accent goes full width under the title and the actions fold into "•••"',
    'The title is the page\'s h1 at --text-h1 (20/600 in operations), its status the one box after it (D-107, D-75); a category is words in the line under it',
    'P-17 (v5.2.0, proposed): the title row wraps, so the status drops under a long title instead of squeezing it; the status slot before the title takes an icon only',
    'Rule 14: one accent button at most on the page',
    'The tabs\' line replaces the header\'s bottom rule; without tabs the header keeps the toolbar\'s divider',
    'D-69 (proposed): it sits on the work panel\'s top, as the toolbar: the card fill, the rim from md, the panel\'s hover ladder',
  ],
  examples: [
    {
      name: 'Record, 1280px',
      render: () => (
        <FramedExample component="app-shell-header" example="Record, 1280px" title="AppShellHeader, a record at 1280px" pin="operations" width={1280} height="20rem">
          <Shell>
            <RecordHeader />
          </Shell>
        </FramedExample>
      ),
    },
    {
      name: 'Record, 375px',
      render: () => (
        <FramedExample component="app-shell-header" example="Record, 375px" title="AppShellHeader, a record at 375px" pin="operations" width={375} height="26rem">
          <Shell>
            <RecordHeader phone />
          </Shell>
        </FramedExample>
      ),
    },
    {
      name: 'Record, a long title, 375px',
      render: () => (
        <FramedExample component="app-shell-header" example="Record, a long title, 375px" title="AppShellHeader, a record with a long title at 375px" pin="operations" width={375} height="28rem">
          <Shell>
            <RecordHeader phone title="Trousse du personnel : t-shirts, casquettes et tabliers brodés" />
          </Shell>
        </FramedExample>
      ),
    },
    {
      name: 'A list page, 1024px',
      render: () => (
        <FramedExample component="app-shell-header" example="A list page, 1024px" title="AppShellHeader, a list page at 1024px" pin="operations" width={1024} height="14rem">
          <Shell>
            <AppShellHeader
              breadcrumbs={<Breadcrumbs items={[{ label: 'Atelier', href: '#atelier' }, { label: 'Commandes' }]} lang="fr" />}
              actions={<Actions />}
              title="Commandes"
            />
          </Shell>
        </FramedExample>
      ),
    },
    {
      name: 'Record, no tabs',
      render: () => (
        <FramedExample component="app-shell-header" example="Record, no tabs" title="AppShellHeader, a record with no tabs" pin="operations" width={1024} height="16rem">
          <Shell>
            <RecordHeader tabs={false} />
          </Shell>
        </FramedExample>
      ),
    },
  ],
}) satisfies ComponentSpec;
