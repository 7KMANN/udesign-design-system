import { DueDate } from '@/components/ui/due-date';
import { ListRow, ListRowMeta, ListRows } from '@/components/ui/list-row';
import { examplePage, Note } from '../example-kit';
import type { ComponentSpec } from '../types';

// Wave 4 slice 1 (W4-06, D-99 proposed): the due mark of every list, peek and record. Every example
// reads today as Friday 11 December 2026 in Toronto, so the page draws the same on any day. Its words
// follow the nearest lang: French here unless the example says English.
const TODAY = '2026-12-11';
const ZONE = 'America/Toronto';

/** The static twin: the generator writes the words; overdue is Badge B, the rest a plain <time>. */
function StaticDue({ day, words, long, overdue = false }: { day: string; words: string; long: string; overdue?: boolean }) {
  return overdue ? (
    <time className="ud-badge ud-badge-warning ud-badge-icon" dateTime={day} title={long}>
      {words}
    </time>
  ) : (
    <time dateTime={day} title={long}>
      {words}
    </time>
  );
}

/** A list row's meta, where the row form lives (D-75: title, due or Overdue, status, owner). */
function InRow({ value, done = false }: { value: string; done?: boolean }) {
  return (
    <ListRows aria-label="Commandes" keys="none" lang="fr" style={{ inlineSize: '100%', maxInlineSize: '28rem' }}>
      <ListRow value={value} title="24 casquettes brodées" onOpen={() => {}} meta={<ListRowMeta><DueDate value={value} done={done} today={TODAY} lang="fr" /></ListRowMeta>} />
    </ListRows>
  );
}

export default examplePage({
  name: 'due-date',
  title: 'DueDate',
  group: 'Status',
  useWhen:
    'When something is due and where that stands, in a list row (the row form: the date, or Bientôt, Aujourd\'hui, En retard) or in a peek and a record (the full form, the word and the date). Done drops the status. One mark everywhere: a product never draws its own.',
  source: 'registry/new-york/ui/due-date.tsx',
  rules: [
    'D-99 (proposed): due status in one component; date-core.ts holds the days, Monday weeks',
    'D-65: overdue takes the warning tone, now system-wide; D-72: Badge B, the tone\'s fixed icon beside the word',
    'D-75: a date that is not late, today\'s included, is plain text, so only overdue draws an icon',
    'P-12 (v5.2.0, proposed): a date that is not near takes the colour around it, muted in a list\'s meta, ink in a property\'s value',
    'Ban 11: never colour alone, the word carries every state',
    'A <time dateTime>; the accessible text holds the whole date and the status',
  ],
  examples: [
    {
      name: 'Later, row form',
      render: () => <DueDate value="2026-12-18" today={TODAY} zone={ZONE} lang="fr" />,
      static: () => <StaticDue day="2026-12-18" words="ven. 18 déc." long="vendredi 18 décembre 2026" />,
    },
    {
      name: 'Soon, row form',
      render: () => <DueDate value="2026-12-13" today={TODAY} lang="fr" />,
      static: () => <StaticDue day="2026-12-13" words="Bientôt" long="dimanche 13 décembre 2026" />,
    },
    {
      name: 'Today, row form',
      render: () => <DueDate value={TODAY} today={TODAY} lang="fr" />,
      static: () => <StaticDue day={TODAY} words="Aujourd'hui" long="vendredi 11 décembre 2026" />,
    },
    {
      name: 'Overdue, row form',
      render: () => <DueDate value="2026-12-09" today={TODAY} lang="fr" />,
      static: () => <StaticDue day="2026-12-09" words="En retard" long="mercredi 9 décembre 2026" overdue />,
    },
    {
      name: 'Overdue, full form',
      render: () => <DueDate value="2026-12-09" today={TODAY} lang="fr" form="full" />,
      static: () => <StaticDue day="2026-12-09" words="En retard · mer. 9 déc." long="mercredi 9 décembre 2026" overdue />,
    },
    {
      name: 'Soon, full form',
      render: () => <DueDate value="2026-12-12" today={TODAY} lang="fr" form="full" />,
      static: () => <StaticDue day="2026-12-12" words="Bientôt · sam. 12 déc." long="samedi 12 décembre 2026" />,
    },
    {
      name: 'Done, was late',
      render: () => <DueDate value="2026-12-09" done today={TODAY} lang="fr" />,
      static: () => <StaticDue day="2026-12-09" words="mer. 9 déc." long="mercredi 9 décembre 2026" />,
    },
    {
      name: 'Another year',
      render: () => <DueDate value="2027-01-05" today={TODAY} lang="fr" form="full" />,
      static: () => <StaticDue day="2027-01-05" words="mar. 5 janv. 2027" long="mardi 5 janvier 2027" />,
    },
    {
      name: 'In English',
      render: () => <DueDate value="2026-12-09" today={TODAY} lang="en" form="full" />,
      static: () => <StaticDue day="2026-12-09" words="Overdue · Wed, Dec 9" long="Wednesday, December 9, 2026" overdue />,
    },
    {
      name: 'In a list row',
      render: () => (
        <div style={{ display: 'grid', gap: 'var(--space-2)', inlineSize: '100%' }}>
          <InRow value="2026-12-09" />
          <InRow value="2026-12-18" />
          <Note>The row form in a ListRow's meta: the word alone when it matters, else the date in the meta's muted text.</Note>
        </div>
      ),
      static: 'The static list row is ud-list-row; its meta holds the same <time> as the rows above.',
    },
  ],
  // Short enough for the row header's 11rem: an overdue twin is <time class="ud-badge ud-badge-warning
  // ud-badge-icon">, named here by the class that draws its icon.
  staticLabel: 'Static <time>',
  staticClasses: (example) => (example.startsWith('Overdue') || example === 'In English' ? '<time> ud-badge-icon' : null),
  notInMatrix: {
    'Hover, pressed, focus, disabled': 'A due mark reports; it is not a control. The row or the field around it takes the press.',
  },
  measure: '[data-slot="due-date"], time',
}) satisfies ComponentSpec;
