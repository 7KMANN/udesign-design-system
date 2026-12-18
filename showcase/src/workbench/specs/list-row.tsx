import { useId, useState, type CSSProperties, type ReactNode } from 'react';
import { Avatar } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { ListRow, ListRowGroup, ListRowMeta, ListRows, ListRowsSelectAll } from '@/components/ui/list-row';
import { Picker, type PickerOption } from '@/components/ui/picker';
import { StatusBadge } from '@/components/ui/status-badge';
import { useSelection } from '@/components/ui/use-selection';
import { examplePage, FramedExample, Note } from '../example-kit';
import type { ComponentSpec, MatrixCell, MatrixState } from '../types';

// Placeholder jobs, no real client. A row shows less (D-75, Kaleb: "E. Show less (Recommended)"):
// the title, due or Overdue, the status as its one box, the owner. The code and the client are in
// the peek, so the specimen has none.
const JOBS = [
  { id: 'J-2418', title: '24 casquettes brodées', due: '18 déc.', late: false, status: 'production', owner: 'Maya' },
  { id: 'J-2419', title: '48 t-shirts, impression DTF', due: '12 déc.', late: true, status: 'waiting', owner: 'Léo' },
  { id: 'J-2420', title: '60 tuques avec écusson', due: '20 déc.', late: false, status: 'ready', owner: 'Maya' },
  { id: 'J-2421', title: '36 cotons ouatés, broderie', due: '22 déc.', late: false, status: 'production', owner: 'Théo' },
] as const;

const STATUS: Record<string, { label: string; tone: 'neutral' | 'progress' | 'success' }> = {
  waiting: { label: 'En attente', tone: 'neutral' },
  production: { label: 'En production', tone: 'progress' },
  ready: { label: 'Prêt', tone: 'success' },
};
const STATUS_OPTIONS: PickerOption[] = Object.entries(STATUS).map(([value, { label }]) => ({ value, label }));
const OWNERS: PickerOption[] = ['Léo', 'Maya', 'Théo'].map((name) => ({ value: name, label: name }));

// The single-row examples fill their cell, narrower than a 40rem list, so they show the stacked form
// and the title ends in an ellipsis where the cell is narrow; the whole lists below span the row and
// show one line.
const CELL: CSSProperties = { inlineSize: '100%', maxInlineSize: '17rem' };

const Due = ({ job }: { job: (typeof JOBS)[number] }) =>
  job.late ? (
    // Overdue is the warning tone's fixed icon and the word (D-72 B), never a box (D-75).
    <StatusBadge variant="icon" tone="warning">
      <span>En retard, {job.due}</span>
    </StatusBadge>
  ) : (
    <span>Pour le {job.due}</span>
  );

function Controls({ job, interactive }: { job: (typeof JOBS)[number]; interactive: boolean }) {
  const [status, setStatus] = useState<string>(job.status);
  const [owner, setOwner] = useState<string>(job.owner);
  const classes = 'mx-0 w-auto py-0';
  return (
    <>
      <Picker
        label="Statut"
        trigger="ghost"
        items={STATUS_OPTIONS}
        value={status}
        disabled={!interactive}
        onValueChange={(next) => (next ? setStatus(next) : undefined)}
        renderValue={(chosen) => (chosen[0] ? <StatusBadge tone={STATUS[chosen[0].value].tone}>{chosen[0].label}</StatusBadge> : null)}
        className={classes}
      />
      <Picker
        label="Responsable"
        trigger="ghost"
        items={OWNERS}
        value={owner}
        disabled={!interactive}
        onValueChange={(next) => (next ? setOwner(next) : undefined)}
        className={classes}
      />
    </>
  );
}

// Wave 4 (W4-34, Δ-215): "With its check" shows none at rest; hover (a mouse from 768px)
// shows it. "With a 24px avatar" swaps its lead for the check in the same box.
type Kind = 'Title only' | 'With its check' | 'With a 24px avatar' | 'Ticked' | 'Highlighted by J and K' | 'Open in the peek';

/** One row in a list of one, in the cell's state. keys="none": the page's other lists keep J and K. */
function OneRow({ kind, state, label }: { kind: Kind; state: MatrixState; label: string }) {
  const job = JOBS[0];
  const selection = useSelection({ ids: [job.id], defaultValue: kind === 'Ticked' ? { mode: 'some', ids: new Set([job.id]), anchor: job.id } : undefined });
  const checked = kind !== 'Title only';
  return (
    <ListRows
      aria-label={label}
      keys="none"
      selection={checked ? selection : undefined}
      highlight={kind === 'Highlighted by J and K' ? job.id : null}
      data-keyboard={kind === 'Highlighted by J and K' ? '' : undefined}
      style={CELL}
    >
      <ListRow
        value={job.id}
        title={job.title}
        onOpen={() => undefined}
        current={kind === 'Open in the peek'}
        disabled={state === 'disabled'}
        leading={kind === 'With a 24px avatar' ? <Avatar name={job.owner} size="sm" /> : undefined}
        meta={<ListRowMeta><Due job={job} /></ListRowMeta>}
      />
    </ListRows>
  );
}

function StaticRow({ kind, state, label }: { kind: Kind; state: MatrixState; label: string }) {
  const job = JOBS[0];
  const id = `wb-lr-${kind.replace(/\W+/g, '-')}-${state}`;
  const disabled = state === 'disabled';
  return (
    <div className="ud-list-rows" style={CELL}>
      <ul aria-label={label}>
        <li className="ud-list-row" data-disabled={disabled ? '' : undefined} data-lead={kind === 'With a 24px avatar' ? '' : undefined}>
          {kind !== 'Title only' ? (
            <span className="ud-list-row-check">
              <input type="checkbox" className="ud-checkbox" aria-label={`Sélectionner ${job.title}`} defaultChecked={kind === 'Ticked'} disabled={disabled} />
            </span>
          ) : null}
          <button type="button" className="ud-list-row-title" aria-describedby={id} aria-current={kind === 'Open in the peek' ? 'true' : undefined} disabled={disabled}>
            {kind === 'With a 24px avatar' ? (
              <span className="ud-list-row-lead" aria-hidden="true">
                <span className="ud-avatar ud-avatar-sm">{job.owner[0]}</span>
              </span>
            ) : null}
            {job.title}
          </button>
          <span className="ud-list-row-meta" id={id}>
            <span>Pour le {job.due}</span>
          </span>
        </li>
      </ul>
    </div>
  );
}

// v5.1.0 (Δ-261, list-row-static): a row with nothing to open, a machine with its switch. Its title is
// text, in the Tab order, with no hover and no press; its control works in place.
const NOTHING_TO_OPEN = 'Nothing to open';
const MACHINE = { id: 'M-01', name: 'Brodeuse Brother PR1050X' } as const;

function MachineRow({ state, label }: { state: MatrixState; label: string }) {
  const [running, setRunning] = useState(true);
  const disabled = state === 'disabled';
  return (
    <ListRows aria-label={label} keys="none" style={CELL}>
      <ListRow
        value={MACHINE.id}
        title={MACHINE.name}
        disabled={disabled}
        meta={<ListRowMeta data-testid="machine-state">{running ? 'En marche' : 'Arrêtée'}</ListRowMeta>}
        controls={
          <Button variant="ghost" disabled={disabled} onClick={() => setRunning((on) => !on)}>
            {running ? 'Arrêter' : 'Démarrer'}
          </Button>
        }
      />
    </ListRows>
  );
}

function StaticMachineRow({ state, label }: { state: MatrixState; label: string }) {
  const id = useId();
  const disabled = state === 'disabled';
  return (
    <div className="ud-list-rows" style={CELL}>
      <ul aria-label={label}>
        <li className="ud-list-row" data-static="" data-disabled={disabled ? '' : undefined}>
          <span className="ud-list-row-title" tabIndex={0} aria-describedby={id} aria-disabled={disabled || undefined}>
            {MACHINE.name}
          </span>
          <span className="ud-list-row-meta" id={id}>
            <span>En marche</span>
          </span>
          <span className="ud-list-row-controls">
            <button type="button" className="ud-btn ud-btn-ghost" disabled={disabled}>
              Arrêter
            </button>
          </span>
        </li>
      </ul>
    </div>
  );
}

// v5.1.0 (Δ-263, row-unselectable-reason): a line a bulk action cannot apply to, such as an unpaid
// one. Its id is left out of useSelection's ids. One row is ticked, so every check shows; the unpaid
// line's check is disabled and its reason shows beside it, in the meta's place. Its title still opens.
const CANNOT_TICK = 'Cannot be ticked';
const CANNOT_TICK_PHONE = 'At 375, a row that cannot be ticked';
const UNPAID = 'J-2419';
const TICKED = 'J-2418';

function UnpaidList({ label, phone = false }: { label: string; phone?: boolean }) {
  const jobs = phone ? JOBS : JOBS.slice(0, 2);
  const ids = jobs.filter((job) => job.id !== UNPAID).map((job) => job.id);
  const selection = useSelection({ ids, defaultValue: { mode: 'some', ids: new Set([TICKED]), anchor: TICKED } });
  return (
    <ListRows aria-label={label} keys="none" selection={selection} defaultSelecting={phone} selectionBack={false} style={phone ? undefined : CELL}>
      {jobs.map((job) => (
        <ListRow
          key={job.id}
          value={job.id}
          title={job.title}
          onOpen={() => undefined}
          unselectable={job.id === UNPAID ? 'Non payée' : undefined}
          meta={<ListRowMeta><Due job={job} /></ListRowMeta>}
        />
      ))}
    </ListRows>
  );
}

function StaticUnpaidList({ label }: { label: string }) {
  const base = useId();
  return (
    <div className="ud-list-rows" style={CELL}>
      <ul aria-label={label}>
        {JOBS.slice(0, 2).map((job) => {
          const unpaid = job.id === UNPAID;
          return (
            <li key={job.id} className="ud-list-row">
              <span className="ud-list-row-check">
                <input
                  type="checkbox"
                  className="ud-checkbox"
                  aria-label={`Sélectionner ${job.title}`}
                  defaultChecked={job.id === TICKED}
                  disabled={unpaid}
                  aria-describedby={unpaid ? `${base}-reason` : undefined}
                />
              </span>
              <button type="button" className="ud-list-row-title" aria-describedby={`${base}-${job.id}`}>
                {job.title}
              </button>
              {unpaid ? (
                <span className="ud-list-row-unselectable" id={`${base}-reason`}>
                  Non payée
                </span>
              ) : null}
              <span className="ud-list-row-meta" id={`${base}-${job.id}`}>
                <span>{job.late ? `En retard, ${job.due}` : `Pour le ${job.due}`}</span>
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

// v5.1.0 (Δ-264, select-all): "Tout sélectionner" at the list's head, in its toolbar, on the list's
// useSelection. One row is ticked, so it shows mixed; a press ticks the page, a second clears it.
const SELECT_ALL = 'Tout sélectionner at its head';

function SelectAllList({ label }: { label: string }) {
  const selection = useSelection({ ids: JOBS.map((job) => job.id), defaultValue: { mode: 'some', ids: new Set(['J-2420']), anchor: 'J-2420' } });
  return (
    <div style={{ inlineSize: '100%' }}>
      <div className="flex items-center px-[var(--space-1)]">
        <ListRowsSelectAll selection={selection} />
      </div>
      <ListRows aria-label={label} keys="none" selection={selection}>
        {JOBS.map((job) => (
          <ListRow key={job.id} value={job.id} title={job.title} onOpen={() => undefined} meta={<ListRowMeta><Due job={job} /></ListRowMeta>} />
        ))}
      </ListRows>
    </div>
  );
}

/** The whole list: four rows, one ticked, the second highlighted, pickers that work in place. */
function WholeList({ label, width, inset = false }: { label: string; width?: string; inset?: boolean }) {
  const selection = useSelection({ ids: JOBS.map((job) => job.id), defaultValue: { mode: 'some', ids: new Set(['J-2420']), anchor: 'J-2420' } });
  const [highlight, setHighlight] = useState<string | null>('J-2419');
  const [open, setOpen] = useState<string | null>(null);
  const style: CSSProperties = { inlineSize: width ?? '100%', ...(inset ? ({ '--row-inset': '6px', '--row-radius': 'var(--radius)' } as CSSProperties) : null) };
  return (
    <ListRows aria-label={label} keys="list" selection={selection} highlight={highlight} onHighlightChange={setHighlight} style={style}>
      {JOBS.map((job) => (
        <ListRow
          key={job.id}
          value={job.id}
          title={job.title}
          onOpen={() => setOpen(job.id)}
          current={open === job.id}
          meta={<ListRowMeta><Due job={job} /></ListRowMeta>}
          controls={<Controls job={job} interactive />}
        />
      ))}
    </ListRows>
  );
}

function Grouped({ label }: { label: string }) {
  const groups = [
    { value: 'g-production', label: 'En production', jobs: JOBS.filter((job) => job.status === 'production') },
    { value: 'g-other', label: 'En attente et prêts', jobs: JOBS.filter((job) => job.status !== 'production') },
  ];
  const [folded, setFolded] = useState<Record<string, boolean>>({});
  const shown = groups.flatMap((group) => (folded[group.value] ? [] : group.jobs.map((job) => job.id)));
  const selection = useSelection({ ids: shown });
  return (
    <ListRows aria-label={label} keys="list" grouped selection={selection} style={{ inlineSize: '100%' }}>
      {groups.map((group) => (
        <ListRowGroup
          key={group.value}
          value={group.value}
          label={group.label}
          count={group.jobs.length}
          open={!folded[group.value]}
          onOpenChange={(open) => setFolded((prev) => ({ ...prev, [group.value]: !open }))}
        >
          {group.jobs.map((job) => (
            <ListRow key={job.id} value={job.id} title={job.title} onOpen={() => undefined} meta={<ListRowMeta><Due job={job} /></ListRowMeta>} />
          ))}
        </ListRowGroup>
      ))}
    </ListRows>
  );
}

/**
 * A phone's list (W4-34, Δ-215), in a frame at 375 with touch's sizes: at rest no check; in
 * selection mode (a long press entered it) every check shows, one row ticked, the rows as tall as at rest.
 */
function PhoneList({ selecting }: { selecting: boolean }) {
  const selection = useSelection({ ids: JOBS.map((job) => job.id), defaultValue: selecting ? { mode: 'some', ids: new Set(['J-2419']), anchor: 'J-2419' } : undefined });
  return (
    <div className="p-0">
      <ListRows aria-label={selecting ? 'Travaux, mode sélection' : 'Travaux, au repos'} keys="none" selection={selection} defaultSelecting={selecting} selectionBack={false}>
        {JOBS.map((job) => (
          <ListRow
            key={job.id}
            value={job.id}
            title={job.title}
            onOpen={() => undefined}
            meta={<ListRowMeta><Due job={job} /></ListRowMeta>}
            controls={<Controls job={job} interactive />}
          />
        ))}
      </ListRows>
    </div>
  );
}

const ROWS: Kind[] = ['Title only', 'With its check', 'With a 24px avatar', 'Ticked', 'Highlighted by J and K', 'Open in the peek'];
const FRAMES = ['At 375, at rest', 'At 375, selection mode'] as const;
const LISTS = ['A list, one line from 40rem', 'Stacked under 40rem', 'Grouped, folds with its heading', 'Inset pill'] as const;

const ONE_LIST = 'A whole list: its rows take hover, press and focus as the single rows above do. Try J, K, X, Shift+click and Escape inside it.';

const named = (cell: MatrixCell, example: string) => `Travaux, ${example.toLowerCase()}, ${cell.state}`;

/** The static row's classes, where they are not the plain row and its check. */
const STATIC_CLASSES: Record<string, string> = {
  'Title only': 'ud-list-row',
  'With a 24px avatar': 'ud-list-row, ud-list-row-lead, ud-avatar-sm',
  [NOTHING_TO_OPEN]: 'ud-list-row[data-static], ud-btn-ghost',
  [CANNOT_TICK]: 'ud-list-row-unselectable, ud-checkbox:disabled',
};

const listFor = (example: string, label: string): ReactNode => {
  if (example === 'Stacked under 40rem') return <WholeList label={label} width="22rem" />;
  if (example === 'Grouped, folds with its heading') return <Grouped label={label} />;
  if (example === 'Inset pill')
    return (
      <>
        <WholeList label={label} inset />
        <Note>--row-inset: 6px and --row-radius on the list: each row is a pill inside it.</Note>
      </>
    );
  return (
    <>
      <WholeList label={label} />
      <Note>The second row is highlighted (J and K), the third ticked. The status and the owner are ghost Pickers: they open in place and never open the row.</Note>
    </>
  );
};

export default examplePage({
  name: 'list-row',
  title: 'ListRow',
  group: 'Content',
  useWhen:
    'One item of a list someone works through, such as a job queue. Its title is the one press, stretched over the row: a press anywhere on it opens the item. The check, the pickers and the actions sit on top and work in place. J and K move a highlight apart from the ticks; the list is one Tab stop. No line between rows (tables keep a light one). A clickable card is Pressable; a table of figures is DataTable.',
  source: 'registry/new-york/ui/list-row.tsx',
  rules: [
    'D-86 (proposed): Kaleb, Q2: "Title opens, controls work (Recommended)"',
    'D-87 (proposed): the selection, the range and the bulk bar',
    'D-88 (proposed): the keyboard map; single keys stand down with data-single-keys="off"',
    'D-75 (proposed): "E. Show less (Recommended)": title, due or Overdue, the status, the owner',
    'D-70 (proposed): "Lists none, tables light (Recommended)"',
    'Rule 2: a row that holds controls is a ListRow',
    'Ban 11: a ticked row is a fill, a bar and the box, never a colour alone',
    'Ban 16: no control without a pressed state',
    'Δ-215 (proposed, W4-34): no check at rest; hover on a mouse, a long press on touch; same row height',
    'Δ-261 (proposed, v5.1.0): a row with nothing to open has a text title, in the Tab order: no hand, no hover, no press; its controls work in place',
    'Δ-263 (proposed, v5.1.0): a row that cannot be ticked says why beside its disabled check, whenever the checks show; its title still opens',
    'Δ-264 (proposed, v5.1.0): a visible "Tout sélectionner" (ListRowsSelectAll) at the list\'s head ticks the page, as Ctrl or Cmd+A does',
  ],
  examples: [
    ...ROWS.map((kind) => ({
      name: kind,
      render: (cell: MatrixCell) => <OneRow kind={kind} state={cell.state} label={named(cell, kind)} />,
      static:
        kind === 'Highlighted by J and K'
          ? 'A static list has no J and K: the highlight needs ListRow.'
          : (cell: MatrixCell) => <StaticRow kind={kind} state={cell.state} label={`${named(cell, kind)}, statique`} />,
    })),
    {
      name: NOTHING_TO_OPEN,
      render: (cell: MatrixCell) => <MachineRow state={cell.state} label={`Machines, ${cell.state}`} />,
      static: (cell: MatrixCell) => <StaticMachineRow state={cell.state} label={`Machines, ${cell.state}, statique`} />,
    },
    {
      name: CANNOT_TICK,
      render: (cell: MatrixCell) => <UnpaidList label={named(cell, CANNOT_TICK)} />,
      static: (cell: MatrixCell) => <StaticUnpaidList label={`${named(cell, CANNOT_TICK)}, statique`} />,
    },
    {
      name: SELECT_ALL,
      render: (cell: MatrixCell) => <SelectAllList label={named(cell, SELECT_ALL)} />,
      static: 'A static list has no page model: its head is a <label> with a native ud-checkbox, and the page\'s own script ticks its rows.',
    },
    {
      name: CANNOT_TICK_PHONE,
      render: () => (
        <FramedExample component="list-row" example={CANNOT_TICK_PHONE} title={`ListRow, ${CANNOT_TICK_PHONE.toLowerCase()}`} width={375} height="21rem">
          <UnpaidList label="Travaux, mode sélection, une ligne non payée" phone />
        </FramedExample>
      ),
      static: 'Selection mode needs ListRows: a static list has no long press. Its reason shows whenever its checks show, as above.',
    },
    ...LISTS.map((example) => ({
      name: example,
      render: (cell: MatrixCell) => listFor(example, named(cell, example)),
      // A whole static list needs the row's width, which a static row of this matrix does not take: it
      // is in examples/static-catalog.html, with its groups. Each static row is above, state by state.
      static:
        example === 'Inset pill'
          ? 'The static row reads the same two hooks: set --row-inset and --row-radius on the list.'
          : example === 'Grouped, folds with its heading'
            ? 'A static group is a <details class="ud-list-group"> with its summary: see "Commandes de l’équipe" in examples/static-catalog.html.'
            : 'A whole static list is "Commandes de l’équipe" in examples/static-catalog.html; each static row is above.',
    })),
    ...FRAMES.map((example) => ({
      name: example,
      render: () => (
        <FramedExample component="list-row" example={example} title={`ListRow, ${example.toLowerCase()}`} width={375} height="21rem">
          <PhoneList selecting={example === 'At 375, selection mode'} />
        </FramedExample>
      ),
      static:
        example === 'At 375, at rest'
          ? 'A static list on touch always shows its checks: it has no long press (a known limit, DESIGN.md "Lists and rows").'
          : 'Selection mode needs ListRows: a static list has no long press.',
    })),
  ],
  states: ['rest', 'hover', 'pressed', 'focus-visible', 'disabled'],
  notApplicable: (example, state) =>
    (LISTS as readonly string[]).includes(example) && state !== 'rest'
      ? ONE_LIST
      : ([...FRAMES, CANNOT_TICK_PHONE] as readonly string[]).includes(example) && state !== 'rest'
        ? 'A phone has no hover, and its press is the long press: tests/e2e/peek.spec.ts holds a row 650ms at 375 and finds it ticked.'
        : example === SELECT_ALL && state !== 'rest'
          ? 'Its box is the registry Checkbox, whose hover, press and focus are on the Checkbox page; the list under it is the whole list above.'
          : example === CANNOT_TICK && state !== 'rest'
            ? 'Its title takes hover, press and focus as any row above; its check is disabled in every state, and its reason stays.'
            : null,
  notInMatrix: {
    Pending: 'A row has no pending state: a change saves in its Picker, which shows its own (D-79).',
    'Static keys': 'A static list has no J and K, no range and no bulk bar: those need ListRow (plan 3.10).',
    Touch:
      'No check shows at rest (W4-34, Kaleb: "the checkboxes  deefault dont appear"). On a mouse from 768px it shows on hover, on the highlighted row and once a row is ticked. On touch and under 768px a long press (500ms, a move over 8px cancels it) ticks the row and enters selection mode, where every check shows and a tap toggles; Clear, Escape and Back end it. The two frames at 375 show rest and selection mode.',
  },
  staticLabel: 'Static ud-list-row',
  // Short, so the row heading does not run into its cells; the full family is in the stylesheet.
  staticClasses: (example) =>
    STATIC_CLASSES[example] !== undefined
      ? STATIC_CLASSES[example]
      : [...LISTS, ...FRAMES, CANNOT_TICK_PHONE, SELECT_ALL].includes(example as never)
        ? null
        : 'ud-list-row, ud-checkbox',
  measure: '[data-slot="list-row"], .ud-list-row',
}) satisfies ComponentSpec;
