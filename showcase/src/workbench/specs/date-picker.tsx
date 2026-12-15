import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DatePicker, type DatePickerProps } from '@/components/ui/date-picker';
import { ListRow, ListRowMeta, ListRows } from '@/components/ui/list-row';
import { examplePage, FramedExample, Note } from '../example-kit';
import type { ComponentSpec } from '../types';

// Wave 4 slice 3 (W4-17, D-100 and Δ-203 proposed): the date picker of every due date, start and
// delivery. Every example reads today as Friday 11 December 2026 in Toronto, so the page draws the
// same on any day. The showcase document is English, so each example says lang="fr" unless it shows English.
const TODAY = '2026-12-11';
const ZONE = 'America/Toronto';
const keep = () => undefined;
const weekend = (day: string) => [0, 6].includes(new Date(`${day}T12:00:00`).getDay());

/** A live picker that keeps its value, as a page does. */
function Live(props: Partial<DatePickerProps> & { start?: string | null }) {
  const { start = '2026-12-19', ...rest } = props;
  const [value, setValue] = useState<string | null>(start);
  return (
    <DatePicker
      label="Échéance"
      today={TODAY}
      timeZone={ZONE}
      lang="fr"
      {...(rest as object)}
      value={value}
      onValueChange={(next: string | null) => setValue(next)}
    />
  );
}

/** A picker whose save the page refuses: the date goes back where you can see it. */
function Refused() {
  const [value, setValue] = useState<string | null>('2026-12-19');
  return (
    <DatePicker
      label="Échéance"
      trigger="chip"
      due
      today={TODAY}
      lang="fr"
      value={value}
      onValueChange={(next) =>
        new Promise((_, reject) => {
          setValue(next);
          window.setTimeout(() => {
            setValue('2026-12-19');
            reject(new Error('refused'));
          }, 600);
        })
      }
    />
  );
}

/** Held open in a frame. */
function Open(props: Partial<DatePickerProps> & { start?: string | null }) {
  return <Live open onOpenChange={keep} className={props.trigger === 'chip' ? undefined : 'w-60'} {...props} />;
}

const Stage = ({ children, note }: { children: React.ReactNode; note?: string }) => (
  <div className="wbx-stage-page">
    {children}
    {note ? <Note>{note}</Note> : null}
  </div>
);

export default examplePage({
  name: 'date-picker',
  title: 'DatePicker',
  group: 'Fields',
  useWhen:
    'A day, or a day and its time, to set or change: a due date in a row (chip, with due), a delivery in a property column (ghost), a start in a form (field). Type it ("demain", "ven.", "19 déc."), take a preset or pick it in the month. For a time alone, use TimeField. No static twin: a static form uses a native <input type="date"> in ud-input.',
  source: 'registry/new-york/ui/date-picker.tsx',
  rules: [
    'D-100 (proposed): on react-day-picker 10 in Base UI\'s Popover, with date-core\'s words; not in core',
    'Roadmap spec 18: the trigger wears the Picker\'s looks; the popup, 280 wide, holds the field, the presets, the month and Effacer',
    'Weeks start on Monday; cells --control-height (32 on a mouse, 44 on touch and under 768px); today ringed in --border-strong and bold; the chosen day on the selected role, never the accent',
    'A day that cannot be chosen is struck through in the disabled ink, never colour alone (ban 11)',
    'Keys: in the field Enter takes the date and ArrowDown moves to the month; in the month the arrows, Page Up and Down (Shift for a year), Home, End, Enter; Escape closes and the focus goes back to the trigger',
    'Δ-203 (proposed): under 768px it is the Picker\'s sheet on the bottom edge, the focus on the month so the keyboard does not cover it',
    'Q3, "Apply now, 8s Annuler toast (Recommended)": it applies at once; a refused change goes back visibly',
    'D-85 (proposed): modal; its backdrop takes the closing press',
  ],
  states: ['rest', 'hover', 'pressed', 'focus-visible', 'disabled'],
  notApplicable: (example, state) =>
    example.startsWith('Trigger') ? null : state === 'rest' ? null : 'An open picker is drawn in a frame, a refused change is tried live; the triggers\' states are the first rows.',
  examples: [
    { name: 'Trigger, field', render: (cell) => <Live className="w-60" disabled={cell.state === 'disabled'} /> },
    { name: 'Trigger, field, empty', render: (cell) => <Live start={null} className="w-60" disabled={cell.state === 'disabled'} /> },
    { name: 'Trigger, chip, due and overdue', render: (cell) => <Live trigger="chip" due start="2026-12-09" disabled={cell.state === 'disabled'} /> },
    { name: 'Trigger, chip, due soon', render: (cell) => <Live trigger="chip" due start="2026-12-12" disabled={cell.state === 'disabled'} /> },
    { name: 'Trigger, ghost, due in full', render: (cell) => <Live trigger="ghost" due start="2026-12-09" className="w-60" disabled={cell.state === 'disabled'} /> },
    {
      name: 'Trigger, a day and its time',
      render: (cell) => <Live kind="instant" start="2026-12-15T19:30:00.000Z" className="w-60" disabled={cell.state === 'disabled'} />,
    },
    {
      name: 'In a row',
      render: () => (
        <ListRows aria-label="Commandes" keys="none" style={{ inlineSize: '100%', maxInlineSize: '30rem' }}>
          <ListRow
            value="J-2418"
            title="48 casquettes brodées"
            onOpen={() => {}}
            meta={
              <ListRowMeta>
                <Live trigger="chip" due start="2026-12-09" />
              </ListRowMeta>
            }
          />
        </ListRows>
      ),
    },
    {
      name: 'A refused change',
      render: () => (
        <>
          <Refused />
          <Note>Pick another day: the page refuses it after 600ms, the date goes back to 19 December and the trigger shows the alert mark.</Note>
        </>
      ),
    },
    {
      name: 'Live, in a form',
      render: () => (
        <FramedExample component="date-picker" example="Live, in a form" title="DatePicker, live in a form, to try with the keyboard" width={1024} height="34rem">
          <Stage note="Try it with the keyboard: Tab to a trigger, Enter, type a date or ArrowDown into the month, then the arrows, Page Up and Down, Home, End, Enter; Escape gives the focus back.">
            <form className="grid max-w-sm gap-3" onSubmit={(event) => event.preventDefault()}>
              <div className="grid gap-1">
                <span className="ud-label">Livraison</span>
                <Live label="Livraison" data-testid="date-field" className="w-60" />
              </div>
              <div className="flex items-center gap-3">
                <span className="ud-label">Échéance</span>
                <Live trigger="chip" due start="2026-12-09" data-testid="date-chip" />
              </div>
              <div>
                <Live kind="instant" label="Début" start="2026-12-15T19:30:00.000Z" data-testid="date-instant" className="w-60" />
              </div>
              <button type="submit" className="ud-btn ud-btn-outline" data-testid="after">
                Enregistrer
              </button>
            </form>
          </Stage>
        </FramedExample>
      ),
    },
    {
      name: 'Open, a day chosen',
      render: () => (
        <FramedExample component="date-picker" example="Open, a day chosen" title="DatePicker, open with a day chosen" width={1024} height="34rem">
          <Stage>
            <Open />
          </Stage>
        </FramedExample>
      ),
    },
    {
      name: 'Open, empty',
      render: () => (
        <FramedExample component="date-picker" example="Open, empty" title="DatePicker, open with no date" width={1024} height="34rem">
          <Stage note="Empty, the month opens on today, ringed and bold, and Effacer has nothing to clear.">
            <Open start={null} due trigger="chip" />
          </Stage>
        </FramedExample>
      ),
    },
    {
      name: 'Open, days that cannot be chosen',
      render: () => (
        <FramedExample component="date-picker" example="Open, days that cannot be chosen" title="DatePicker, open with past days and weekends out" width={1024} height="34rem">
          <Stage note="Nothing before today, no weekend: struck through in the disabled ink. Demain is a Saturday, so its preset is off; the month before cannot be reached.">
            <Open start="2026-12-15" min={TODAY} max="2027-02-26" disabled={weekend} required />
          </Stage>
        </FramedExample>
      ),
    },
    {
      name: 'Open, a day and its time',
      render: () => (
        <FramedExample component="date-picker" example="Open, a day and its time" title="DatePicker, open on an instant" width={1024} height="34rem">
          <Stage note="An instant read in Toronto: a new day keeps 14 h 30; a new instant takes defaultTime, 9 h 00.">
            <Open kind="instant" start="2026-12-15T19:30:00.000Z" />
          </Stage>
        </FramedExample>
      ),
    },
    {
      name: 'Open, in English',
      render: () => (
        <FramedExample component="date-picker" example="Open, in English" title="DatePicker, open in English" width={1024} height="34rem">
          <Stage>
            <div lang="en-CA">
              <Open label="Due" due trigger="chip" start="2026-12-23" lang="en" />
            </div>
          </Stage>
        </FramedExample>
      ),
    },
    {
      name: 'Open, a card in the panel',
      render: () => (
        <FramedExample component="date-picker" example="Open, a card in the panel" title="DatePicker, open from a card in the work panel" width={1024} height="36rem">
          <div data-slot="app-shell-panes" className="min-h-svh bg-[var(--shell-panel,var(--background))] p-6">
            <Card className="max-w-sm">
              <CardHeader>
                <CardTitle>Livraison</CardTitle>
              </CardHeader>
              <CardContent>
                <Open trigger="ghost" label="Livraison" start="2026-12-18" />
              </CardContent>
            </Card>
          </div>
        </FramedExample>
      ),
    },
    {
      name: 'Phone, 375px',
      render: () => (
        <FramedExample component="date-picker" example="Phone, 375px" title="DatePicker, open at 375px on the bottom edge" width={375} height="44rem">
          <Stage note="Below 768px it is a sheet on the bottom edge, its days 44px, the focus on the month so the keyboard stays shut until the field is tapped.">
            <Open due trigger="chip" start="2026-12-09" />
          </Stage>
        </FramedExample>
      ),
    },
  ],
}) satisfies ComponentSpec;
