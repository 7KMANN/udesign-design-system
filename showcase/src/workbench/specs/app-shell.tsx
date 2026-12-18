import { useState } from 'react';
import { ClipboardList, Ellipsis, Factory, FileText, LayoutDashboard, Menu, Palette, Users } from 'lucide-react';
import { AppShell, AppShellPane, AppShellPanes, AppShellSidebar, AppShellToolbar } from '@/components/ui/app-shell';
import { Button } from '@/components/ui/button';
import { ChoiceGroup } from '@/components/ui/choice-group';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { IconButton } from '@/components/ui/icon-button';
import { Menu as ActionMenu, MenuContent, MenuItem, MenuTrigger } from '@/components/ui/menu';
import { Input } from '@/components/ui/input';
import { Lockup } from '@/components/ui/lockup';
import { NavGroup, NavItem, SidebarToggle, useSidebarMode } from '@/components/ui/nav-item';
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { OperationsQueue } from '../../../../examples/operations-queue';
import { examplePage, FramedExample, STATIC_LOCKUP, STATIC_LOCKUP_MARK, StaticFrame } from '../example-kit';
import type { ComponentSpec } from '../types';

// The shell fixes the viewport from md (h-svh), so every example is a frame. The reference screen is
// examples/operations-queue.tsx, at a desktop width and at a phone's; "Parts" names each part on the
// screen, at whatever width the cell has. Placeholder data. No static reference screen ships, so the
// static column shows the parts at each width.
// From md the toolbar and the panes sit on one work panel (D-69, W1-10): inset from the canvas, with
// rounded corners and a 1px rim; the sidebar stays on the canvas, with no edge. Below md the panel
// goes full bleed.
const SECTIONS: [string, number][] = [['Tableau', 0], ['Commandes', 14], ['Production', 10], ['Soumissions', 5], ['Clients', 0]];

// One nav, in the sidebar from md and in the phone sheet below it (D-36). NavItem, never the accent:
// the current page is a tab of the work panel.
function Nav({ inSheet = false }: { inSheet?: boolean }) {
  return (
    <nav aria-label="Principal" className="flex flex-col gap-px p-2">
      {SECTIONS.map(([section, count]) => {
        const item = (
          <NavItem key={section} current={section === 'Production'} count={count}>
            {section}
          </NavItem>
        );
        return inSheet ? (
          <SheetClose key={section} render={item} />
        ) : (
          item
        );
      })}
    </nav>
  );
}

function Parts() {
  return (
    <AppShell>
      <AppShellSidebar>
        <div className="flex min-h-[var(--control-height)] items-center border-b border-[var(--sidebar-border)] px-4">
          <Lockup className="h-6" />
        </div>
        <Nav />
      </AppShellSidebar>
      {/* Wraps on phones only: from md the toolbar holds one row (ban 30). */}
      <AppShellToolbar className="max-md:flex-wrap">
        <Sheet>
          <SheetTrigger render={<Button variant="ghost" size="icon" className="md:hidden" aria-label="Menu" />}>
              <Menu className="size-5" aria-hidden="true" />
          </SheetTrigger>
          <SheetContent side="left" closeLabel="Fermer" aria-describedby={undefined} className="w-[min(20rem,85vw)] bg-[var(--sidebar)] text-[var(--sidebar-foreground)]">
            <SheetHeader>
              <SheetTitle>
                <Lockup className="h-6" />
              </SheetTitle>
            </SheetHeader>
            <Nav inSheet />
          </SheetContent>
        </Sheet>
        <h1 className="ud-h1 mr-auto">Toolbar</h1>
        <Input aria-label="Rechercher" placeholder="Rechercher" className="w-full sm:w-56" />
        <Button variant="ghost">Filtrer</Button>
      </AppShellToolbar>
      <AppShellPanes className="md:grid-cols-[minmax(0,1fr)_20rem]">
        <AppShellPane aria-label="Liste">
          <div className="grid gap-2 p-[var(--surface-padding,1rem)]">
            <h2 className="ud-h3">AppShellPane, the list</h2>
            <p className="text-[var(--muted-foreground)]">From md it scrolls on its own, on the work panel, and butts against its neighbour on a hairline.</p>
          </div>
        </AppShellPane>
        <AppShellPane aria-label="Détail" className="bg-[var(--card)]">
          <div className="grid gap-2 p-[var(--surface-padding,1rem)]">
            <h2 className="ud-h3">AppShellPane, the detail</h2>
            <p className="text-[var(--muted-foreground)]">Sized by the panes' column template: 20rem here.</p>
            <div>
              {/* The one accent on this screen: it commits work, in a pane, never in the chrome (rule 5). */}
              <Button>Terminer l’étape</Button>
            </div>
          </div>
        </AppShellPane>
      </AppShellPanes>
    </AppShell>
  );
}

// The rail (W4-28, D-103 proposed): the same shell with sidebar="rail", the icons alone; the toggle
// (and Ctrl or Cmd+\) opens it full and folds it back. The frame keeps nothing between visits
// (storageKey null). Each item shows its label and count in a Tooltip on its right; the groups stay
// open, their headings hidden; the logo shows its mark.
const RAIL_SECTIONS: [string, number, typeof LayoutDashboard][] = [
  ['Tableau', 0, LayoutDashboard],
  ['Commandes', 14, ClipboardList],
  ['Production', 10, Factory],
  ['Soumissions', 5, FileText],
  ['Clients', 0, Users],
];

function RailParts() {
  const sidebar = useSidebarMode({ storageKey: null, defaultMode: 'rail' });
  return (
    <AppShell sidebar={sidebar.mode}>
      <AppShellSidebar id="rail-nav" aria-label="Espace de travail">
        <div className={`flex min-h-[var(--control-height)] items-center border-b border-[var(--sidebar-border)] ${sidebar.folded ? 'justify-center' : 'px-4'}`}>
          <Lockup variant={sidebar.folded ? 'mark' : 'full'} className="h-6" />
        </div>
        <nav aria-label="Principal" className="grid gap-3 p-2">
          <NavGroup label="Travail">
            {RAIL_SECTIONS.slice(0, 3).map(([section, count, Icon]) => (
              <NavItem key={section} current={section === 'Production'} count={count} icon={<Icon aria-hidden="true" />}>
                {section}
              </NavItem>
            ))}
          </NavGroup>
          <NavGroup label="Ventes">
            {RAIL_SECTIONS.slice(3).map(([section, count, Icon]) => (
              <NavItem key={section} count={count} icon={<Icon aria-hidden="true" />}>
                {section}
              </NavItem>
            ))}
          </NavGroup>
        </nav>
      </AppShellSidebar>
      <AppShellToolbar>
        <SidebarToggle folded={sidebar.folded} onToggle={sidebar.toggle} controls="rail-nav" className="max-md:hidden" />
        <h1 className="ud-h1 mr-auto">Production</h1>
      </AppShellToolbar>
      <AppShellPanes>
        <AppShellPane aria-label="Liste">
          <div className="grid gap-2 p-[var(--surface-padding,1rem)]">
            <h2 className="ud-h3">The rail, 4rem</h2>
            <p className="text-[var(--muted-foreground)]">Point at an item or Tab to it: its name and its count show on its right. The toggle, or Ctrl+\, opens the sidebar full.</p>
          </div>
        </AppShellPane>
      </AppShellPanes>
    </AppShell>
  );
}

// No sidebar (v5.1.0, D-119 proposed, amends D-19): "a tool with one screen does not need a sidebar"
// (Boutique's staff page; Gatts, whose sidebar holds one nav item and the Appearance disclosure). One
// column at every width: the lockup leads the toolbar, the pane fills the width, and from md the work
// panel keeps its inset on the left too. The Appearance setting the sidebar held moves behind a
// toolbar button that opens it in a Dialog (option a, recommended), or into the toolbar's "•••" (option
// b). The frame's theme stays the cell's: the choice here is shown, not applied.
const ORDERS: [string, string, string][] = [
  ['B-1042', 'Équipe Rivière-du-Loup, 24 hoodies', 'À préparer'],
  ['B-1043', 'Club de soccer, 36 maillots', 'En production'],
  ['B-1044', 'École Saint-Jean, 60 t-shirts', 'Prête'],
];
const THEMES = [
  { value: 'light', label: 'Clair' },
  { value: 'dark', label: 'Sombre' },
  { value: 'system', label: 'Système' },
];

/** The Appearance setting in a Dialog, as the sidebar's disclosure held it. */
function AppearanceDialogBody() {
  const [theme, setTheme] = useState('system');
  return (
    <DialogContent closeLabel="Fermer">
      <DialogHeader>
        <DialogTitle>Apparence</DialogTitle>
        <DialogDescription>S’applique à tout l’outil, sur cet appareil.</DialogDescription>
      </DialogHeader>
      <div className="grid gap-2">
        <span id="no-sidebar-theme" className="font-medium">
          Thème
        </span>
        <ChoiceGroup aria-labelledby="no-sidebar-theme" choices={THEMES} value={theme} onValueChange={setTheme} />
      </div>
    </DialogContent>
  );
}

function OneScreenPanes() {
  return (
    <AppShellPanes>
      <AppShellPane aria-label="Commandes">
        <div className="grid gap-2 p-[var(--surface-padding,1rem)]">
          <h2 className="ud-h3">Commandes de la boutique</h2>
          <ul className="m-0 grid gap-2 p-0 [list-style:none]">
            {ORDERS.map(([code, title, status]) => (
              <li key={code} className="grid gap-px">
                <span className="font-medium">{`${code} · ${title}`}</span>
                <span className="text-[var(--muted-foreground)]">{status}</span>
              </li>
            ))}
          </ul>
        </div>
      </AppShellPane>
    </AppShellPanes>
  );
}

function NoSidebar() {
  return (
    <AppShell sidebar="none">
      <AppShellToolbar>
        <Lockup className="h-6" />
        <h1 className="ud-h1 mr-auto min-w-0 truncate">Commandes</h1>
        <Dialog>
          <DialogTrigger render={<IconButton variant="ghost" icon={<Palette aria-hidden="true" />} label="Apparence" />} />
          <AppearanceDialogBody />
        </Dialog>
      </AppShellToolbar>
      <OneScreenPanes />
    </AppShell>
  );
}

/** Option b: Appearance as an item of the toolbar's "•••", which opens the same Dialog. */
function NoSidebarMore() {
  const [open, setOpen] = useState(false);
  return (
    <AppShell sidebar="none">
      <AppShellToolbar>
        <Lockup className="h-6" />
        <h1 className="ud-h1 mr-auto min-w-0 truncate">Commandes</h1>
        <ActionMenu>
          <MenuTrigger render={<IconButton variant="ghost" icon={<Ellipsis aria-hidden="true" />} label="Plus d’actions" />} />
          <MenuContent align="end">
            <MenuItem icon={<Palette />} onClick={() => setOpen(true)}>
              Apparence
            </MenuItem>
          </MenuContent>
        </ActionMenu>
        <Dialog open={open} onOpenChange={setOpen}>
          <AppearanceDialogBody />
        </Dialog>
      </AppShellToolbar>
      <OneScreenPanes />
    </AppShell>
  );
}

const STATIC_NO_SIDEBAR = `
<style>body { margin: 0; }</style>
<div class="ud-app-shell" data-sidebar="none">
  <header class="ud-app-shell-toolbar">
    ${STATIC_LOCKUP.replace('<svg class="ud-lockup"', '<svg class="ud-lockup" style="height: 1.5rem"')}
    <h1 class="ud-h1" style="margin: 0 auto 0 0;">Commandes</h1>
    <button class="ud-btn ud-btn-ghost" type="button">Apparence</button>
  </header>
  <main class="ud-app-shell-panes">
    <section class="ud-app-shell-pane" aria-label="Commandes" style="padding: var(--surface-padding, 1rem);">
      <h2 class="ud-h3">ud-app-shell[data-sidebar="none"]</h2>
      <p class="ud-label">One column at every width; from 768px the panel keeps its inset on four sides. A real page writes the attribute on its body: &lt;body class="ud-app-shell" data-sidebar="none"&gt;.</p>
    </section>
  </main>
</div>`;

// The rail's static twin: ud-app-shell[data-sidebar="rail"], each item's title its tooltip, no script.
// The groups are written open: a closed <details> keeps its items folded, with no heading to open it.
const RAIL_ICONS: Record<string, string> = {
  Tableau: '<rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/>',
  Commandes: '<rect width="8" height="4" x="8" y="2" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4"/><path d="M12 16h4"/><path d="M8 11h.01"/><path d="M8 16h.01"/>',
  Production: '<path d="M2 20a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V8l-7 5V8l-7 5V4a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M17 18h1"/><path d="M12 18h1"/><path d="M7 18h1"/>',
  Soumissions: '<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M10 9H8"/><path d="M16 13H8"/><path d="M16 17H8"/>',
  Clients: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
};
const railLink = ([section, count]: [string, number, unknown]) =>
  `<a class="ud-nav-item" href="#" title="${count ? `${section}, ${count}` : section}"${section === 'Production' ? ' aria-current="page"' : ''}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${RAIL_ICONS[section]}</svg><span>${section}</span>${count ? `<span class="ud-counter">${count}</span>` : ''}</a>`;
const STATIC_RAIL = `
<aside class="ud-app-shell-sidebar" id="nav" popover aria-label="Espace de travail">
  <div style="display: flex; align-items: center; justify-content: center; min-height: var(--control-height); border-bottom: 1px solid var(--sidebar-border);">${STATIC_LOCKUP_MARK.replace('<svg class="ud-lockup"', '<svg class="ud-lockup" style="height: 1.5rem"')}</div>
  <nav class="ud-nav" aria-label="Principal">
    <details class="ud-nav-group" open><summary>Travail</summary>
${RAIL_SECTIONS.slice(0, 3).map(railLink).join('\n')}
    </details>
    <details class="ud-nav-group" open><summary>Ventes</summary>
${RAIL_SECTIONS.slice(3).map(railLink).join('\n')}
    </details>
  </nav>
</aside>
<header class="ud-app-shell-toolbar">
  <button class="ud-btn ud-btn-ghost ud-app-shell-menu" type="button" popovertarget="nav">Menu</button>
  <h1 class="ud-h1" style="margin: 0 auto 0 0;">Production</h1>
</header>
<main class="ud-app-shell-panes">
  <section class="ud-app-shell-pane" aria-label="Liste" style="padding: var(--surface-padding, 1rem);">
    <h2 class="ud-h3">ud-app-shell[data-sidebar="rail"]</h2>
    <p class="ud-label">Each item's title is its tooltip, with no script. Under 768px the nav opens in its sheet, as before.</p>
  </section>
</main>`;

// The static twin of Parts, as css/components.css describes it: the native popover opens the nav on a phone.
const NAV_LINKS = SECTIONS.map(
  ([section, count]) =>
    `<a class="ud-nav-item" href="#"${section === 'Production' ? ' aria-current="page"' : ''}><span>${section}</span>${count ? `<span class="ud-counter">${count}</span>` : ''}</a>`,
).join('\n');
const STATIC_PARTS = `
<aside class="ud-app-shell-sidebar" id="nav" popover>
  <div style="display: flex; align-items: center; min-height: var(--control-height); padding-inline: var(--space-4); border-bottom: 1px solid var(--sidebar-border);">${STATIC_LOCKUP.replace('<svg class="ud-lockup"', '<svg class="ud-lockup" style="height: 1.5rem"')}</div>
  <nav class="ud-nav" aria-label="Principal">
${NAV_LINKS}
  </nav>
</aside>
<header class="ud-app-shell-toolbar">
  <button class="ud-btn ud-btn-ghost ud-app-shell-menu" type="button" popovertarget="nav">Menu</button>
  <h1 class="ud-h1" style="margin: 0 auto 0 0;">Toolbar</h1>
  <input class="ud-input" aria-label="Rechercher" placeholder="Rechercher" style="inline-size: 14rem; max-inline-size: 100%;">
  <button class="ud-btn ud-btn-ghost" type="button">Filtrer</button>
</header>
<main class="ud-app-shell-panes" style="--pane-columns: minmax(0, 1fr) 20rem;">
  <section class="ud-app-shell-pane" aria-label="Liste" style="padding: var(--surface-padding, 1rem);">
    <h2 class="ud-h3">ud-app-shell-pane, the list</h2>
    <p class="ud-label">From 768px it scrolls on its own, on the work panel, and butts against its neighbour on a hairline.</p>
  </section>
  <section class="ud-app-shell-pane" aria-label="Détail" style="padding: var(--surface-padding, 1rem); background: var(--card);">
    <h2 class="ud-h3">ud-app-shell-pane, the detail</h2>
    <p class="ud-label">Sized by --pane-columns: 20rem here.</p>
    <button class="ud-btn ud-btn-primary" type="button">Terminer l’étape</button>
  </section>
</main>`;

export default examplePage({
  name: 'app-shell',
  title: 'AppShell',
  group: 'Shells',
  useWhen:
    'The operations shell: a fixed viewport with a sidebar, a toolbar and panes that scroll on their own; below md the page scrolls and the nav opens in a sheet. Use it for every screen operated by someone: production, scheduling, accounting, administration.',
  source: 'registry/new-york/ui/app-shell.tsx',
  rules: [
    'Rule 6: "Operated by someone: operations in AppShell."',
    'Ban 27: an operations screen is always composed in AppShell',
    'D-36, DESIGN.md "Layout": below md "the same navigation opens in a Sheet (side=\\"left\\") from a menu button first in the toolbar"',
    'D-42: "the toolbar takes its own height and the panes take the rest"',
    'Ban 30: from md the toolbar holds one row',
    'Rule 5: "in operations the accent never appears in chrome, navigation, or any repeated block"',
    'D-69 (proposed): from md the toolbar and panes are one work panel, inset 8px from the canvas with 10px corners and a 1px rim; full bleed below md',
    'D-69 (proposed): the toolbar is 44px and its controls keep their own size, 32px on a mouse from md',
    'D-103 (proposed): sidebar="rail" is --sidebar-rail-width (4rem) from md, the icons alone, each item\'s name and count in a Tooltip; "auto" folds at 880px or less; the toggle and Ctrl or Cmd+\\ keep the person\'s choice (ud-sidebar)',
    'D-119 (proposed, amends D-19): a tool with one screen has no sidebar, sidebar="none": one column, the lockup at the toolbar\'s start, Appearance behind a toolbar button',
  ],
  examples: [
    {
      name: 'Desktop, 1280px',
      render: () => (
        <FramedExample component="app-shell" example="Desktop, 1280px" title="AppShell, the operations reference screen at 1280px" pin="operations" width={1280} height="50rem">
          <OperationsQueue />
        </FramedExample>
      ),
      static: () => (
        <StaticFrame title="ud-app-shell at 1280px" pin="operations" width={1280} height="50rem" html={{ body: STATIC_PARTS, bodyClass: 'ud-app-shell' }} />
      ),
    },
    {
      name: 'Phone, 375px',
      render: () => (
        <FramedExample component="app-shell" example="Phone, 375px" title="AppShell at 375px" pin="operations" width={375} height="40rem">
          <OperationsQueue />
        </FramedExample>
      ),
      static: () => (
        <StaticFrame title="ud-app-shell at 375px" pin="operations" width={375} height="40rem" html={{ body: STATIC_PARTS, bodyClass: 'ud-app-shell' }} />
      ),
    },
    {
      name: 'Rail, 1280px',
      render: () => (
        <FramedExample component="app-shell" example="Rail, 1280px" title="AppShell with the sidebar as a rail, at 1280px" pin="operations" width={1280} height="26rem">
          <RailParts />
        </FramedExample>
      ),
      static: () => (
        <StaticFrame title="ud-app-shell with the rail at 1280px" pin="operations" width={1280} height="26rem" html={{ body: STATIC_RAIL, bodyClass: 'ud-app-shell', bodySidebar: 'rail' }} />
      ),
    },
    {
      name: 'No sidebar, 1280px',
      render: () => (
        <FramedExample component="app-shell" example="No sidebar, 1280px" title="AppShell with no sidebar at 1280px" pin="operations" width={1280} height="26rem">
          <NoSidebar />
        </FramedExample>
      ),
      static: () => (
        <StaticFrame title="ud-app-shell with no sidebar at 1280px" pin="operations" width={1280} height="26rem" html={{ body: STATIC_NO_SIDEBAR }} />
      ),
    },
    {
      name: 'No sidebar, phone 375px',
      render: () => (
        <FramedExample component="app-shell" example="No sidebar, phone 375px" title="AppShell with no sidebar at 375px" pin="operations" width={375} height="30rem">
          <NoSidebar />
        </FramedExample>
      ),
      static: () => (
        <StaticFrame title="ud-app-shell with no sidebar at 375px" pin="operations" width={375} height="30rem" html={{ body: STATIC_NO_SIDEBAR }} />
      ),
    },
    {
      name: 'No sidebar, Appearance in •••',
      render: () => (
        <FramedExample component="app-shell" example="No sidebar, Appearance in •••" title="AppShell with no sidebar, Appearance in the toolbar's menu, at 1280px" pin="operations" width={1280} height="26rem">
          <NoSidebarMore />
        </FramedExample>
      ),
      static: 'Option b of the approval question; the static page is the same as option a.',
    },
    {
      name: 'Parts, at the cell\'s width',
      render: () => (
        <FramedExample component="app-shell" example="Parts" title="AppShell, each part named" pin="operations" height="26rem">
          <Parts />
        </FramedExample>
      ),
      static: () => (
        <StaticFrame title="ud-app-shell, each part named" pin="operations" height="26rem" html={{ body: STATIC_PARTS, bodyClass: 'ud-app-shell' }} />
      ),
    },
  ],
  staticLabel: 'Static ud-app-shell',
  staticClasses: () => 'ud-app-shell',
}) satisfies ComponentSpec;
