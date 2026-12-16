// W3-32 (D-94 proposed): the command menu for the operations screens. One CommandMenuProvider wraps
// the ops pages in App.tsx and owns Ctrl or Cmd+K; this module gives it what every ops screen shares:
// Go to (each showcase page) and Create (New job, an info toast in this preview, no form). The job
// queue adds "Actions for J-2418" or "Actions for 3 jobs" itself (useCommandContext in OpsQueue.tsx).
// No visible button opens it (planner's reading): the shortcut is the way in.

import * as React from 'react';
import { Calculator, FileText, Kanban, LayoutDashboard, LayoutList, ListTodo, LogIn, Plus, Printer, Table2, Wrench, BarChart3, Grid3x3 } from 'lucide-react';
import { CommandMenuProvider, useCommands, type CommandMenuItem } from '@/components/ui/command-menu';
import { toast } from '@/components/ui/toaster';

export type CommandPage = { id: string; label: string };

const PAGE_ICONS: Record<string, React.ReactNode> = {
  system: <Grid3x3 aria-hidden="true" />,
  login: <LogIn aria-hidden="true" />,
  dashboard: <LayoutDashboard aria-hidden="true" />,
  analytics: <BarChart3 aria-hidden="true" />,
  task: <ListTodo aria-hidden="true" />,
  print: <Printer aria-hidden="true" />,
  'ops-queue': <LayoutList aria-hidden="true" />,
  'ops-record': <FileText aria-hidden="true" />,
  'ops-table': <Table2 aria-hidden="true" />,
  'ops-floor': <Wrench aria-hidden="true" />,
  // Wave 5 (W5-01): the board (slice 3) and the cost tables (slice 4).
  'ops-board': <Kanban aria-hidden="true" />,
  'ops-costs': <Calculator aria-hidden="true" />,
};

// Codes and the other language's words, so "file", "dossier" or "tableau" find their screen.
const PAGE_KEYWORDS: Record<string, string[]> = {
  'ops-queue': ['jobs', 'travaux', 'file', 'queue'],
  'ops-record': ['record', 'dossier', 'J-2418'],
  'ops-table': ['table', 'tableau', 'production'],
  'ops-floor': ['floor', 'atelier', 'press'],
  'ops-board': ['board', 'kanban', 'colonnes'],
  'ops-costs': ['costs', 'coûts', 'prix', 'grille'],
  task: ['tasks', 'tâches'],
};

function SharedCommands({ pages, current }: { pages: CommandPage[]; current: string }) {
  const items = React.useMemo<CommandMenuItem[]>(
    () => [
      ...pages.map(
        (page): CommandMenuItem => ({
          id: `goto:${page.id}`,
          label: page.label,
          group: 'goto',
          icon: PAGE_ICONS[page.id],
          keywords: PAGE_KEYWORDS[page.id],
          href: `?page=${page.id}`,
          description: page.id === current ? 'This page' : undefined,
        }),
      ),
      {
        id: 'create:job',
        label: 'New job',
        group: 'create',
        icon: <Plus aria-hidden="true" />,
        keywords: ['create', 'nouveau', 'travail', 'commande'],
        run: () => {
          toast.info('New job', { description: 'The job form is not in this preview.' });
        },
      },
    ],
    [pages, current],
  );
  useCommands(items, [items]);
  return null;
}

/**
 * The provider, around every showcase page so it stays mounted through a Go to (the focus then lands
 * on the new page's heading); Ctrl or Cmd+K opens it on the ops screens only (`enabled`).
 */
export function OpsCommands({ children, enabled, pages, current, onNavigate }: { children: React.ReactNode; enabled: boolean; pages: CommandPage[]; current: string; onNavigate: (page: string) => void }) {
  const navigate = React.useCallback(
    (href: string) => {
      const page = new URLSearchParams(href.replace(/^[^?]*/, '')).get('page');
      if (page) onNavigate(page);
    },
    [onNavigate],
  );
  return (
    <CommandMenuProvider navigate={navigate} lang="en" shortcut={enabled}>
      <SharedCommands pages={pages} current={current} />
      {children}
    </CommandMenuProvider>
  );
}
