import { useMemo, useState } from 'react';
import { AppShell, AppShellPane, AppShellPanes } from '@/components/ui/app-shell';
import { Avatar } from '@/components/ui/avatar';
import { DescriptionDetails, DescriptionList, DescriptionTerm } from '@/components/ui/description-list';
import { ListRow, ListRowMeta, ListRows } from '@/components/ui/list-row';
import { Peek, PeekBody, PeekSection, PeekTitle, usePeek } from '@/components/ui/peek';
import { memoryAddress } from '@/components/ui/view-state';
import { StatusBadge } from '@/components/ui/status-badge';
import { examplePage, FramedExample } from '../example-kit';
import type { ComponentSpec } from '../types';

// Wave 4 slice 2 (W4-11, D-96 proposed): the Peek, a side panel beside a list, never modal. Docked
// from 1024px, floating over the list's end from 768, a full-height drawer under 768. The workbench
// keeps its own address (memoryAddress), so the page's own ?component= never gains an ?item=.

type Job = { code: string; title: string; client: string; owner: string; due: string; quantity: number; status: 'info' | 'warning' | 'success'; word: string };

const JOBS: Job[] = [
  { code: 'UD-1050', title: '48 hoodies brodés, cœur', client: 'Atelier Montréal', owner: 'Théo Gagnon', due: 'ven. 18 déc.', quantity: 48, status: 'info', word: 'Vêtements commandés' },
  { code: 'UD-1051', title: '120 t-shirts DTF, dos complet', client: 'Club de hockey des Cantons', owner: 'Rosalie Côté', due: 'mar. 15 déc.', quantity: 120, status: 'warning', word: 'En production' },
  { code: 'UD-1052', title: '36 casquettes, écusson avant', client: 'Brasserie du Lac', owner: 'Samuel Roy', due: 'mar. 22 déc.', quantity: 36, status: 'success', word: 'Prête' },
  { code: 'UD-1053', title: '24 hauts médicaux, logo', client: 'Clinique Belvédère', owner: 'Maya Tremblay', due: 'ven. 8 janv.', quantity: 24, status: 'info', word: 'Soumission envoyée' },
];

function JobBody({ job }: { job: Job }) {
  return (
    <PeekBody>
      <div className="grid gap-2">
        <PeekTitle code={job.code}>{job.title}</PeekTitle>
        <div className="flex flex-wrap items-center gap-3">
          <StatusBadge tone={job.status}>{job.word}</StatusBadge>
          <span className="inline-flex items-center gap-2 text-[length:var(--text-sm,0.875rem)]">
            <Avatar name={job.owner} size="sm" />
            {job.owner}
          </span>
        </div>
      </div>
      <PeekSection title="Détails">
        <DescriptionList variant="dense">
          <DescriptionTerm>Client</DescriptionTerm>
          <DescriptionDetails>{job.client}</DescriptionDetails>
          <DescriptionTerm>Quantité</DescriptionTerm>
          <DescriptionDetails>{job.quantity} pièces</DescriptionDetails>
          <DescriptionTerm>Échéance</DescriptionTerm>
          <DescriptionDetails>{job.due}</DescriptionDetails>
        </DescriptionList>
      </PeekSection>
    </PeekBody>
  );
}

/** A list and its peek in a shell's panes, on an address of their own. */
function ListAndPeek({ start = 'UD-1050', mode }: { start?: string | null; mode?: 'docked' | 'floating' | 'drawer' }) {
  const address = useMemo(() => memoryAddress(start ? `?item=${start}` : ''), [start]);
  const ids = JOBS.map((job) => job.code);
  const peek = usePeek({ ids, address, listId: 'wb-peek-list' });
  const [highlight, setHighlight] = useState<string | null>(start);
  const job = JOBS.find((item) => item.code === peek.item) ?? null;
  return (
    // A shell with no sidebar: the panes take the frame's whole width and height.
    <AppShell className="h-svh min-h-0 grid-rows-[minmax(0,1fr)] md:grid-cols-[minmax(0,1fr)]">
      <AppShellPanes>
        <AppShellPane aria-label="Commandes">
          <ListRows
            id="wb-peek-list"
            aria-label="Commandes"
            highlight={highlight}
            onHighlightChange={(value) => {
              setHighlight(value);
              peek.follow(value);
            }}
            onEscape={peek.escape}
          >
            {JOBS.map((item) => (
              <ListRow
                key={item.code}
                value={item.code}
                title={item.title}
                current={peek.item === item.code}
                onOpen={(event) => peek.openFromRow(item.code, event)}
                meta={<ListRowMeta>{item.due}</ListRowMeta>}
              />
            ))}
          </ListRows>
        </AppShellPane>
        <Peek {...peek.props} open={job !== null} label="Commandes" mode={mode} link={job ? `https://app.udesign.ca/commandes/${job.code}` : null}>
          {job ? <JobBody job={job} /> : null}
        </Peek>
      </AppShellPanes>
    </AppShell>
  );
}

// v5.1.0 (Δ-265, peek-two-lists): two lists on one page share one peek, one usePeek above both,
// listId naming both and ids holding both lists' rows in page order. One hook, one history entry: a
// row of the second list opened while the first's shows replaces the entry, so one Back closes the
// peek and the page stays. This frame keeps the browser's own address (the frame's), so Back is real.
type Machine = { code: string; title: string; state: string; operator: string };
const MACHINES: Machine[] = [
  { code: 'M-01', title: 'Brodeuse Brother PR1050X', state: 'En marche', operator: 'Théo Gagnon' },
  { code: 'M-02', title: 'Presse à chaud Hotronix', state: 'Arrêtée', operator: 'Rosalie Côté' },
];
const TWO_LISTS = 'Two lists, one peek';

function TwoListsOnePeek() {
  const ids = [...JOBS.map((job) => job.code), ...MACHINES.map((machine) => machine.code)];
  const peek = usePeek({ ids, listId: ['wb-peek-jobs', 'wb-peek-machines'] });
  const job = JOBS.find((item) => item.code === peek.item) ?? null;
  const machine = MACHINES.find((item) => item.code === peek.item) ?? null;
  return (
    <AppShell className="h-svh min-h-0 grid-rows-[minmax(0,1fr)] md:grid-cols-[minmax(0,1fr)]">
      <AppShellPanes>
        <AppShellPane aria-label="Atelier">
          <h2 className="ud-h3 m-0 px-[var(--space-4)] pt-[var(--space-3)]">Commandes</h2>
          <ListRows id="wb-peek-jobs" aria-label="Commandes" onEscape={peek.escape}>
            {JOBS.map((item) => (
              <ListRow
                key={item.code}
                value={item.code}
                title={item.title}
                current={peek.item === item.code}
                onOpen={(event) => peek.openFromRow(item.code, event)}
                meta={<ListRowMeta>{item.due}</ListRowMeta>}
              />
            ))}
          </ListRows>
          <h2 className="ud-h3 m-0 px-[var(--space-4)] pt-[var(--space-6)]">Machines</h2>
          <ListRows id="wb-peek-machines" aria-label="Machines" keys="none" onEscape={peek.escape}>
            {MACHINES.map((item) => (
              <ListRow
                key={item.code}
                value={item.code}
                title={item.title}
                current={peek.item === item.code}
                onOpen={(event) => peek.openFromRow(item.code, event)}
                meta={<ListRowMeta>{item.state}</ListRowMeta>}
              />
            ))}
          </ListRows>
        </AppShellPane>
        <Peek {...peek.props} open={job !== null || machine !== null} label="Atelier">
          {job ? <JobBody job={job} /> : null}
          {machine ? (
            <PeekBody>
              <PeekTitle code={machine.code}>{machine.title}</PeekTitle>
              <PeekSection title="Détails">
                <DescriptionList variant="dense">
                  <DescriptionTerm>État</DescriptionTerm>
                  <DescriptionDetails>{machine.state}</DescriptionDetails>
                  <DescriptionTerm>Opérateur</DescriptionTerm>
                  <DescriptionDetails>{machine.operator}</DescriptionDetails>
                </DescriptionList>
              </PeekSection>
            </PeekBody>
          ) : null}
        </Peek>
      </AppShellPanes>
    </AppShell>
  );
}

// The static twin (W4-12, Δ-202): ud-list-detail. :target picks the record; with none targeted the
// first shows. From 1024px the two sit side by side behind a 1px seam, below they stack.
function StaticListDetail() {
  return (
    <div className="ud-list-detail">
      <div className="ud-list-rows ud-list-detail-list">
        <ul aria-label="Commandes, statique">
          {JOBS.slice(0, 3).map((job, index) => (
            <li key={job.code} className="ud-list-row">
              <span className="ud-list-row-check">
                <input className="ud-checkbox" type="checkbox" aria-label={`Sélectionner ${job.title}`} />
              </span>
              <a className="ud-list-row-title" href={`#wb-static-${job.code}`} aria-current={index === 0 ? 'true' : undefined}>
                {job.title}
              </a>
              <span className="ud-list-row-meta">{job.due}</span>
            </li>
          ))}
        </ul>
      </div>
      <aside className="ud-list-detail-panel" aria-label="Aperçu, statique">
        {JOBS.slice(0, 3).map((job) => (
          <article key={job.code} id={`wb-static-${job.code}`} tabIndex={-1} aria-label={job.title}>
            <p className="ud-label" style={{ margin: 0, fontFamily: 'var(--font-mono)' }}>{job.code}</p>
            <h3 className="ud-h3" style={{ margin: 0 }}>{job.title}</h3>
            <dl className="ud-description-list ud-description-list-dense">
              <dt>Client</dt>
              <dd>{job.client}</dd>
              <dt>Responsable</dt>
              <dd style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                <span className="ud-avatar ud-avatar-sm" aria-hidden="true">{job.owner[0]}</span>
                {job.owner}
              </dd>
            </dl>
          </article>
        ))}
      </aside>
    </div>
  );
}

export default examplePage({
  name: 'peek',
  title: 'Peek',
  group: 'Content',
  useWhen:
    'A side panel beside a list: a press on a row shows the record next to it while the list stays live, as Linear and GitHub do. Never modal. The record page is the full view; the peek holds what left the row (D-75: the code, the client, the quantity).',
  source: 'registry/new-york/ui/peek.tsx',
  rules: [
    'D-96 (proposed): docked from 1024px, its own column with a 1px seam and no shadow; a full-height Drawer under 768 (Δ-199)',
    'Δ-196 (proposed): from 768 to 1023 it floats over the list\'s end, raised, not modal and with no backdrop, so J and K keep moving the list behind it',
    'D-96: an aside named by its title, never role=dialog; Close always shows (D-40)',
    'D-96: a press on a row opens it and focuses its title; Enter or O opens it, keeps the focus on the row and says the title once',
    'Δ-198 (proposed): Space keeps ticking; Enter on the row it shows, or Open the page, opens the full record',
    'D-96: Escape closes a popup first, then the peek, then the ticks; the focus goes back to the row',
    'Δ-197 (proposed): ?item= in the address; opening pushes, Previous and Next replace, Back closes',
    'D-96: the width is 360 to 720, never leaving the list under 22rem; a separator drags it, the arrows step it 16 (Shift 64), Enter resets it; ud-peek-width keeps it',
    'Rule 4: it comes in on standard and leaves on fast, opacity and 16px only; J and K swap the content with no motion',
    'Δ-265 (proposed, v5.1.0): two lists on one page share one peek: one usePeek above both, listId naming both; one Back closes it',
  ],
  examples: [
    {
      name: 'Docked, desk',
      render: () => (
        <FramedExample component="peek" example="Docked, desk" title="Peek docked beside the list at 1200px" width={1200} height="34rem">
          <ListAndPeek />
        </FramedExample>
      ),
      static: () => <StaticListDetail />,
    },
    {
      name: 'Floating, 1000',
      render: () => (
        <FramedExample component="peek" example="Floating, 1000" title="Peek floating over the list at 1000px" width={1000} height="34rem">
          <ListAndPeek start="UD-1051" />
        </FramedExample>
      ),
    },
    {
      name: 'Drawer, phone',
      render: () => (
        <FramedExample component="peek" example="Drawer, phone" title="Peek as a full-height drawer at 375px" width={375} height="40rem">
          <ListAndPeek start="UD-1052" />
        </FramedExample>
      ),
    },
    {
      name: TWO_LISTS,
      render: () => (
        <FramedExample component="peek" example={TWO_LISTS} title="Two lists, one peek, at 1200px" width={1200} height="34rem">
          <TwoListsOnePeek />
        </FramedExample>
      ),
    },
    {
      name: 'Closed',
      render: () => (
        <FramedExample component="peek" example="Closed" title="The list with no peek at 1200px" width={1200} height="22rem">
          <ListAndPeek start={null} />
        </FramedExample>
      ),
    },
  ],
  staticLabel: 'Static ud-list-detail',
  staticClasses: () => 'ud-list-detail, ud-list-detail-list, ud-list-detail-panel',
  notInMatrix: {
    Resize:
      'The separator is measured, not drawn: tests/components/peek.test.tsx steps it by the arrows and tests/e2e/peek.spec.ts drags it on the job queue and reloads.',
    Address: 'Back, a deep link and Copy link run on the job queue: tests/e2e/peek.spec.ts.',
    'Static twin':
      'ud-list-detail is the list and one record beside it from 1024px, the record under the list below; :target picks the record, so a static page needs no script. Shown in examples/static-catalog.html.',
  },
}) satisfies ComponentSpec;
