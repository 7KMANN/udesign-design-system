import { RelativeTime } from '@/components/ui/relative-time';
import { examplePage, Note } from '../example-kit';
import type { ComponentSpec } from '../types';

// Wave 4 slice 1 (W4-06, D-99 proposed): when something happened, in words up to 7 days, then the
// date. Every example reads now as Friday 11 December 2026 at 12:00 in Toronto, so the page draws the
// same on any day; in a product it moves on one shared minute.
const NOW = '2026-12-11T17:00:00Z';
const ZONE = 'America/Toronto';
const ago = (ms: number) => new Date(Date.parse(NOW) - ms).toISOString();
const MIN = 60_000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

/** The static twin: the words the generator wrote, the whole date in the title. */
function StaticTime({ at, words, full }: { at: string; words: string; full: string }) {
  return (
    <time dateTime={at} title={full} style={{ whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>
      {words}
    </time>
  );
}

export default examplePage({
  name: 'relative-time',
  title: 'RelativeTime',
  group: 'Status',
  useWhen:
    'When something happened, in a feed, a comment or a record\'s foot: "il y a 3 heures", "hier", then the date past 7 days. The whole date and time on hover and for a screen reader. focusable where the time is the only date shown.',
  source: 'registry/new-york/ui/relative-time.tsx',
  rules: [
    'D-99 (proposed): Intl.RelativeTimeFormat with numeric "auto" up to 7 days, then the date; one shared minute',
    'A <time dateTime title> in tabular figures; the accessible text holds the whole date and time',
    'focusable: a Tab stop and a Tooltip, never in a feed (one stop per event is too many)',
  ],
  examples: [
    {
      name: 'Just now',
      render: () => <RelativeTime value={ago(20_000)} now={NOW} zone={ZONE} lang="fr" />,
      static: () => <StaticTime at={ago(20_000)} words="maintenant" full="vendredi 11 décembre 2026 à 11 h 59" />,
    },
    {
      name: 'Minutes',
      render: () => <RelativeTime value={ago(5 * MIN)} now={NOW} zone={ZONE} lang="fr" />,
      static: () => <StaticTime at={ago(5 * MIN)} words="il y a 5 minutes" full="vendredi 11 décembre 2026 à 11 h 55" />,
    },
    {
      name: 'Hours',
      render: () => <RelativeTime value={ago(3 * HOUR)} now={NOW} zone={ZONE} lang="fr" />,
      static: () => <StaticTime at={ago(3 * HOUR)} words="il y a 3 heures" full="vendredi 11 décembre 2026 à 9 h 00" />,
    },
    {
      name: 'Yesterday',
      render: () => <RelativeTime value={ago(26 * HOUR)} now={NOW} zone={ZONE} lang="fr" />,
      static: () => <StaticTime at={ago(26 * HOUR)} words="hier" full="jeudi 10 décembre 2026 à 10 h 00" />,
    },
    {
      name: 'Days',
      render: () => <RelativeTime value={ago(4 * DAY)} now={NOW} zone={ZONE} lang="fr" />,
      static: () => <StaticTime at={ago(4 * DAY)} words="il y a 4 jours" full="lundi 7 décembre 2026 à 12 h 00" />,
    },
    {
      name: 'Past 7 days, the date',
      render: () => <RelativeTime value={ago(9 * DAY)} now={NOW} zone={ZONE} lang="fr" />,
      static: () => <StaticTime at={ago(9 * DAY)} words="mer. 2 déc." full="mercredi 2 décembre 2026 à 12 h 00" />,
    },
    {
      name: 'In English',
      render: () => <RelativeTime value={ago(3 * HOUR)} now={NOW} zone={ZONE} lang="en" />,
      static: () => <StaticTime at={ago(3 * HOUR)} words="3 hours ago" full="Friday, December 11, 2026 at 9:00 a.m." />,
    },
    {
      name: 'Focusable, at a record\'s foot',
      render: () => (
        <div style={{ display: 'grid', gap: 'var(--space-2)' }}>
          <p style={{ margin: 0, fontSize: 'var(--text-sm)', color: 'var(--muted-foreground)' }}>
            Modifié <RelativeTime value={ago(3 * HOUR)} now={NOW} zone={ZONE} lang="fr" focusable />
          </p>
          <Note>A Tab stop: the Tooltip shows the whole date on focus and on hover.</Note>
        </div>
      ),
      static: 'A static page has no Tooltip: the title holds the whole date, as in the rows above.',
    },
  ],
  staticLabel: 'Static <time>',
  staticClasses: () => null,
  notInMatrix: {
    'Hover, pressed, disabled': 'A time reports; it is not a control. Only the focusable form takes the focus.',
  },
  measure: '[data-slot="relative-time"], time',
}) satisfies ComponentSpec;
