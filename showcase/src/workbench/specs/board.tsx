import { useLayoutEffect, useRef, useState, type ComponentProps, type CSSProperties, type ReactNode, type RefObject } from 'react';
import { Factory, Package, Plus, Scissors, TriangleAlert } from 'lucide-react';
import { Avatar } from '@/components/ui/avatar';
import { Board, BoardCard, BoardColumn, type BoardOwnerControl } from '@/components/ui/board';
import { DueDate } from '@/components/ui/due-date';
import { IconButton } from '@/components/ui/icon-button';
import { MenuItem } from '@/components/ui/menu';
import { Picker, type PickerOption } from '@/components/ui/picker';
import { examplePage, FramedExample, Note } from '../example-kit';
import type { ComponentSpec } from '../types';

// Wave 5 slice 3 (W5-16, W5-17; D-111 and Δ-231, Δ-232 proposed): the Board. Placeholder jobs, no
// real client. A card shows less (Kaleb, labels: "E. Show less (Recommended)"): its title, its due date
// and its owner; the code and the client are in the peek. Every time reads against Friday 11 December
// 2026, so the page draws the same on any day.
//
// Each example names its board and its columns with words of its own: a column is a labelled
// <section>, a landmark, and one quadrant holds every example (axe's landmark-unique).

const TODAY = '2026-12-11';
const OWNERS: PickerOption[] = ['Léo', 'Marie-Christine', 'Maya', 'Théo'].map((name) => ({ value: name, label: name }));

// The owner is the avatar with the first name beside it, as the queue row's owner (Kaleb, question 73:
// "Show the first name beside it"; D-64, D-104), in the meta line's small text. It is at most as wide
// as the trigger, so a narrow card cuts a long name with an ellipsis (Marie-Christine, below).
const OwnerValue = ({ name }: { name: string }) => (
  <span className="inline-flex min-w-0 max-w-full items-center gap-2">
    <Avatar name={name} size="sm" />
    <span className="truncate">{name}</span>
  </span>
);

function Owner({ name, control }: { name: string; control: BoardOwnerControl }) {
  const [owner, setOwner] = useState(name);
  return (
    <Picker
      label="Responsable"
      trigger="ghost"
      items={OWNERS}
      value={owner}
      open={control.open}
      onOpenChange={control.onOpenChange}
      finalFocus={control.finalFocus}
      onValueChange={(next) => (next ? setOwner(next) : undefined)}
      renderValue={(chosen) => (chosen[0] ? <OwnerValue name={chosen[0].label} /> : null)}
      className="w-auto min-w-[var(--touch-target-min)] text-[length:var(--text-sm,0.875rem)] leading-[var(--text-sm-leading,1.25rem)]"
    />
  );
}

type Job = { id: string; title: string; due: string; owner: string };
const card = (job: Job, extra: Partial<ComponentProps<typeof BoardCard>> = {}) => (
  <BoardCard
    key={job.id}
    value={job.id}
    title={job.title}
    meta={<DueDate value={job.due} today={TODAY} />}
    owner={(control) => <Owner name={job.owner} control={control} />}
    menu={<MenuItem>Ouvrir la commande</MenuItem>}
    {...extra}
  />
);

/**
 * The workbench applies no move: a card lifts and goes back where it was. A board with no onMove is
 * read-only (Δ-269), so the examples that show the lift pass this one.
 */
const nowhere = () => undefined;

/** A board in a cell: as wide as the cell, its columns scrolling sideways inside it. */
const Cell = ({ children, style }: { children: ReactNode; style?: CSSProperties }) => <div lang="fr" style={{ inlineSize: '100%', maxInlineSize: '40rem', ...style }}>{children}</div>;

/** Puts each named card's title (or the card) in a forced state, as the matrix does a whole cell. */
function useForced(ref: RefObject<HTMLDivElement | null>, forced: Record<string, [string, 'card' | 'title']>, keyboard = false) {
  useLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    for (const [value, [state, on]] of Object.entries(forced)) {
      const node = root.querySelector<HTMLElement>(`[data-slot="board-card"][data-value="${value}"]`);
      const target = on === 'card' ? node : node?.querySelector<HTMLElement>('[data-slot="board-card-title"]');
      target?.setAttribute('data-ud-force', state);
    }
    if (keyboard) root.querySelector('[data-slot="board"]')?.setAttribute('data-keyboard', '');
  });
}

function Limits({ lang = 'fr' }: { lang?: 'fr' | 'en' }) {
  return (
    <Cell>
      <div lang={lang}>
        <Board onMove={nowhere} label={lang === 'fr' ? 'Tableau, limites' : 'Board, in English'}>
          <BoardColumn value="todo" label={lang === 'fr' ? 'À faire' : 'To do'} icon={<Package />} limit={3}>
            {card({ id: 'L-1', title: '40 tuques, écusson tissé', due: '2026-12-18', owner: 'Maya' })}
            {card({ id: 'L-2', title: '24 casquettes brodées', due: '2026-12-22', owner: 'Léo' })}
          </BoardColumn>
          <BoardColumn
            value="press-1"
            label={lang === 'fr' ? 'Presse 1' : 'Press 1'}
            icon={<Factory />}
            limit={2}
            sum={lang === 'fr' ? '38 pièces' : '38 pieces'}
            actions={<IconButton variant="ghost" icon={<Plus />} label={lang === 'fr' ? 'Nouvelle commande' : 'New job'} />}
          >
            {card({ id: 'L-3', title: '120 t-shirts DTF, dos complet', due: '2026-12-10', owner: 'Théo' })}
            {card({ id: 'L-4', title: '18 vestes polaires', due: '2026-12-15', owner: 'Maya' })}
          </BoardColumn>
          <BoardColumn value="press-2" label={lang === 'fr' ? 'Presse 2' : 'Press 2'} icon={<Factory />} limit={1}>
            {card({ id: 'L-5', title: '60 cotons ouatés, écusson et numéros', due: '2026-12-16', owner: 'Léo' })}
            {card({ id: 'L-6', title: '12 polos brodés', due: '2026-12-19', owner: 'Théo' })}
          </BoardColumn>
        </Board>
      </div>
    </Cell>
  );
}

function Columns() {
  return (
    <Cell>
      <Board onMove={nowhere} label="Tableau, colonnes">
        <BoardColumn value="drafts" label="Brouillons" icon={<Scissors />} />
        <BoardColumn value="shipping" label="Expédition" icon={<Package />} loading />
        <BoardColumn value="delivered" label="Livrées" icon={<Package />} defaultCollapsed count={12} />
      </Board>
    </Cell>
  );
}

function CardStates() {
  const ref = useRef<HTMLDivElement>(null);
  useForced(ref, { 'S-2': ['hover', 'card'], 'S-3': ['active', 'title'], 'S-4': ['focus-visible', 'title'] }, true);
  return (
    <Cell>
      <div ref={ref}>
        <Board onMove={nowhere} label="Tableau, états des cartes" highlight="S-5">
          <BoardColumn value="workshop" label="Atelier" icon={<Scissors />}>
            {card({ id: 'S-1', title: 'Au repos', due: '2026-12-18', owner: 'Maya' })}
            {card({ id: 'S-2', title: 'Survol', due: '2026-12-18', owner: 'Léo' })}
            {card({ id: 'S-3', title: 'Enfoncée', due: '2026-12-18', owner: 'Théo' })}
            {card({ id: 'S-4', title: 'Focus visible', due: '2026-12-18', owner: 'Maya' })}
            {card({ id: 'S-5', title: 'Surlignée par J et K', due: '2026-12-18', owner: 'Léo' })}
            {card({ id: 'S-6', title: 'Ouverte dans le panneau', due: '2026-12-18', owner: 'Théo' }, { current: true })}
          </BoardColumn>
        </Board>
      </div>
    </Cell>
  );
}

function Moving() {
  return (
    <Cell>
      <Board onMove={nowhere} label="Tableau, déplacement">
        <BoardColumn value="sewing" label="Couture" icon={<Scissors />} count={2}>
          {card({ id: 'M-1', title: '30 vestes de travail, nom brodé', due: '2026-12-19', owner: 'Théo' })}
          {/* The keyboard's lifted card as the Board draws it in its slot: a copy, raised, ringed. */}
          <li aria-hidden="true" className="ud-board-card" data-lifted="">
            <span className="ud-board-card-title">36 casquettes, devant brodé</span>
            <span className="ud-board-card-meta">Soulevée</span>
          </li>
        </BoardColumn>
        <BoardColumn value="embroidery" label="Broderie" icon={<Factory />} data-drop-target="">
          {card({ id: 'M-2', title: '48 cotons ouatés, poitrine gauche', due: '2026-12-18', owner: 'Maya' })}
        </BoardColumn>
      </Board>
    </Cell>
  );
}

function Locked() {
  return (
    <Cell>
      <Board onMove={nowhere} label="Tableau, verrous">
        <BoardColumn value="control" label="Contrôle" icon={<Package />}>
          {card({ id: 'K-1', title: 'Facturée, verrouillée', due: '2026-12-12', owner: 'Marie-Christine' }, { locked: true })}
          {card({ id: 'K-2', title: 'En cours d’enregistrement', due: '2026-12-14', owner: 'Léo' }, { pending: true })}
        </BoardColumn>
      </Board>
    </Cell>
  );
}

// Δ-269 (proposed): no onMove, so a view others move. Nothing lifts; the "•••" holds only the page's
// items (the second card has none, so no "•••"); Enter or a click opens, here marking the card current.
function ReadOnly() {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <Cell>
      <Board label="Tableau, lecture seule" onOpen={(value) => setOpen(value)}>
        <BoardColumn value="view-press" label="Presse" icon={<Factory />} limit={3}>
          {card({ id: 'R-1', title: '72 t-shirts DTF, poitrine', due: '2026-12-17', owner: 'Maya' }, { current: open === 'R-1' })}
          {card({ id: 'R-2', title: '30 sacs, écusson', due: '2026-12-21', owner: 'Léo' }, { current: open === 'R-2', menu: undefined })}
        </BoardColumn>
        <BoardColumn value="view-ready" label="Prêtes" icon={<Package />}>
          {card({ id: 'R-3', title: '16 vestes, dos brodé', due: '2026-12-14', owner: 'Théo' }, { current: open === 'R-3', locked: true })}
        </BoardColumn>
      </Board>
    </Cell>
  );
}

function Compact() {
  return (
    <Cell>
      <div data-density="compact">
        <Board onMove={nowhere} label="Tableau, compact">
          <BoardColumn value="finishing" label="Finition" icon={<Scissors />}>
            {card({ id: 'C-1', title: '80 camisoles DTF, devant et dos', due: '2026-12-12', owner: 'Maya' })}
            {card({ id: 'C-2', title: '50 cols ronds, manche brodée', due: '2026-12-11', owner: 'Théo' })}
          </BoardColumn>
        </Board>
      </div>
    </Cell>
  );
}

function Panel() {
  return (
    <Cell style={{ padding: 'var(--space-3)', background: 'var(--shell-panel, var(--card))', borderRadius: 'var(--radius-lg)' }}>
      <Board onMove={nowhere} label="Tableau, panneau de travail">
        <BoardColumn value="cutting" label="Découpe" icon={<Scissors />}>
          {card({ id: 'P-1', title: '6 feuilles de transferts DTF', due: '2026-12-16', owner: 'Léo' })}
        </BoardColumn>
        <BoardColumn value="pressing" label="Pressage" icon={<Factory />}>
          {card({ id: 'P-2', title: '150 t-shirts de sport, poitrine', due: '2026-12-15', owner: 'Maya' })}
        </BoardColumn>
      </Board>
    </Cell>
  );
}

function Phone() {
  return (
    <Board onMove={nowhere} label="Tableau, téléphone" lang="fr">
      <BoardColumn value="phone-todo" label="À faire" icon={<Package />} limit={6}>
        {card({ id: 'T-1', title: '40 tuques, écusson tissé', due: '2026-12-18', owner: 'Maya' })}
        {card({ id: 'T-2', title: '24 casquettes brodées', due: '2026-12-09', owner: 'Marie-Christine' })}
      </BoardColumn>
      <BoardColumn value="phone-doing" label="En production" icon={<Factory />}>
        {card({ id: 'T-3', title: '120 t-shirts DTF', due: '2026-12-15', owner: 'Théo' })}
      </BoardColumn>
      <BoardColumn value="phone-done" label="Livrées" icon={<Package />} defaultCollapsed count={8} />
    </Board>
  );
}

// The static twin: the same classes, no script (no drag, no keys, no menu).
const StaticHeader = ({ id, name, count, over }: { id: string; name: string; count: string; over?: boolean }) => (
  <div className="ud-board-column-header">
    <h2 id={id}>
      {name}
      <span data-slot="board-column-count">{`, ${over ? '2 commandes sur 1, plein' : count}`}</span>
    </h2>
    <span aria-hidden="true" className="ud-board-limit" data-over={over ? '' : undefined}>
      {over ? (
        <>
          2 / 1 <TriangleAlert /> Plein
        </>
      ) : (
        count.split(' ')[0]
      )}
    </span>
  </div>
);
// The owner's avatar is an aria-hidden initial, so the name follows it in data-slot="board-card-owner-name":
// the first name beside the initial (Kaleb, question 73), cut with an ellipsis on a narrow card.
const StaticCard = ({ title, due, owner = 'Maya' }: { title: string; due: string; owner?: string }) => (
  <li className="ud-board-card">
    <a className="ud-board-card-title" href="#commande">
      {title}
    </a>
    <div className="ud-board-card-meta">
      <time dateTime="2026-12-18">{due}</time>
      <span className="ud-avatar ud-avatar-sm" aria-hidden="true">
        {owner.charAt(0)}
      </span>
      <span data-slot="board-card-owner-name">{owner}</span>
    </div>
  </li>
);

const STATIC_LIMITS = (
  <Cell>
    <div className="ud-board" role="region" aria-label="Tableau statique, limites" tabIndex={0}>
      <section className="ud-board-column" aria-labelledby="wb-static-cut">
        <StaticHeader id="wb-static-cut" name="À couper" count="2 commandes" />
        <ul className="ud-board-cards" role="list">
          <StaticCard title="40 tuques, écusson tissé" due="ven. 18 déc." />
          <StaticCard title="24 casquettes brodées" due="mar. 22 déc." />
        </ul>
      </section>
      <section className="ud-board-column" aria-labelledby="wb-static-table">
        <StaticHeader id="wb-static-table" name="Table 2" count="" over />
        <ul className="ud-board-cards" role="list">
          <StaticCard title="60 cotons ouatés" due="mer. 16 déc." />
          <StaticCard title="12 polos brodés" due="sam. 19 déc." owner="Marie-Christine" />
        </ul>
      </section>
    </div>
  </Cell>
);

const STATIC_COLUMNS = (
  <Cell>
    <div className="ud-board" role="region" aria-label="Tableau statique, colonnes" tabIndex={0}>
      <section className="ud-board-column" aria-labelledby="wb-static-empty">
        <StaticHeader id="wb-static-empty" name="Retouches" count="0 commande" />
        <p data-slot="board-empty">Aucune commande</p>
        <ul className="ud-board-cards" role="list" />
      </section>
      <section className="ud-board-column" data-collapsed="" aria-labelledby="wb-static-folded">
        <div className="ud-board-column-header">
          <h2 id="wb-static-folded">
            Archivées <span aria-hidden="true" className="ud-board-limit">12</span>
            <span data-slot="board-column-count">, 12 commandes</span>
          </h2>
        </div>
      </section>
    </div>
  </Cell>
);

export default examplePage({
  name: 'board',
  title: 'Board',
  group: 'Content',
  useWhen:
    'Work that moves through stages, such as jobs through production, seen as columns of cards and moved by the pointer, the keys or the card’s menu. A list someone works through is a ListRow list; figures to compare are a table.',
  source: 'registry/new-york/ui/board.tsx',
  rules: [
    'D-111: white cards in a stone column, no border ever (Kaleb, cards); a card shows its title, its due date and its owner (Labels E), the first name beside the avatar (question 73)',
    'Q3: a move applies at once with an 8s Annuler; the Board only draws, onMove gives the move',
    'WCAG 2.1.1 and 2.5.7: the keys (Space, arrows, Space), S, and the card’s menu move a card without a drag',
    'One Tab stop for the cards (roving); J, K, the arrows, Home, End, Enter, O, S, A, Shift+F10',
    'Limits are advisory: "4 / 6", "Plein" in the warning tone over it',
    'Under 768px the board snaps by column, each the width less 3rem; targets are 44',
    'Δ-269 (proposed): without onMove the board is read-only, a view others move: no lift, no moves in the menu, Enter opens',
  ],
  examples: [
    { name: 'A limit, at it, over it, a sum', render: () => <Limits />, static: () => STATIC_LIMITS },
    { name: 'Empty, loading, collapsed', render: () => <Columns />, static: () => STATIC_COLUMNS },
    {
      name: 'Cards: rest, hover, pressed, focus, highlighted, open',
      render: () => <CardStates />,
      static: 'The same classes: a static card has its hover, its press and its ring from the stylesheet; no J and K, no peek.',
    },
    {
      name: 'Lifted and the drop target',
      render: () => <Moving />,
      static: 'A static board moves nothing: the lifted copy and the drop target need script.',
    },
    { name: 'Locked and pending', render: () => <Locked />, static: 'A static card shows its lock as an icon with its words; it has no pending state.' },
    {
      name: 'Read-only',
      render: () => (
        <>
          <ReadOnly />
          <Note>No onMove (Δ-269, proposed): Space, S, a held press and a drag lift nothing; the &quot;•••&quot; holds the page&apos;s items only, and the second card has none; the arrows move, Enter or a press opens (here it marks the card current). The lock still shows.</Note>
        </>
      ),
      static: 'A static board is read-only already: the same classes, nothing lifts.',
    },
    { name: 'Compact', render: () => <Compact />, static: 'The same classes under data-density="compact": 8px inside each card.' },
    { name: 'In the work panel', render: () => <Panel />, static: 'The same classes on the panel.' },
    { name: 'In English', render: () => <Limits lang="en" />, static: 'The same classes, the words in English.' },
    {
      name: 'On a phone, 375px',
      render: () => (
        <>
          <FramedExample component="board" example="On a phone, 375px" title="Board, a phone at 375px" width={375} height="28rem">
            <div lang="fr" style={{ padding: 'var(--space-4)' }}>
              <Phone />
            </div>
          </FramedExample>
          <Note>One column a screen, snapped; the next one&apos;s edge shows. The card&apos;s &quot;•••&quot; always shows: Déplacer vers… is the phone&apos;s way.</Note>
        </>
      ),
      static: 'The same classes: under 768px ud-board snaps by column too.',
    },
  ],
  staticLabel: 'Static ud-board',
  staticClasses: () => 'ud-board ud-board-column ud-board-column-header ud-board-limit ud-board-cards ud-board-card ud-board-card-title ud-board-card-meta',
  measure: '.ud-board-card',
}) satisfies ComponentSpec;
