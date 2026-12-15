import { useState } from 'react';
import { Field, FieldLabel } from '@/components/ui/field';
import { TimeField, type TimeFieldProps } from '@/components/ui/time-field';
import { examplePage, FramedExample, Note } from '../example-kit';
import type { ComponentSpec } from '../types';

// Wave 4 slice 3 (W4-18, D-100 and Δ-204 proposed): a time typed as people write it, with the steps
// to pick from. It replaces GlobalVision's time-picker.tsx (two scroll columns). The showcase document
// is English, so each example says lang="fr" unless it shows English.
const keep = () => undefined;

function Live(props: Partial<TimeFieldProps> & { start?: string | null }) {
  const { start = '14:30', ...rest } = props;
  const [value, setValue] = useState<string | null>(start);
  return <TimeField aria-label="Heure de début" lang="fr" className="w-44" {...rest} value={value} onValueChange={setValue} />;
}

const Stage = ({ children, note }: { children: React.ReactNode; note?: string }) => (
  <div className="wbx-stage-page">
    {children}
    {note ? <Note>{note}</Note> : null}
  </div>
);

export default examplePage({
  name: 'time-field',
  title: 'TimeField',
  group: 'Fields',
  useWhen:
    'A time alone: a start, a reminder, a pickup slot. Type it as people write it ("14h30", "1430", "2:30 pm", "midi"), or open the steps with ArrowDown or a press. For a day, or a day and its time together, use DatePicker kind="instant". No static twin: a static form uses a native <input type="time"> in ud-input.',
  source: 'registry/new-york/ui/time-field.tsx',
  rules: [
    'D-100 (proposed); GlobalVision Q7, "Design system adds a time field (Recommended)": it replaces GlobalVision\'s time-picker.tsx',
    'Δ-204 (proposed): on Base UI\'s Combobox; the steps (15 minutes) from min to max open on the one nearest the time',
    'Shown "14 h 30" in French, "2:30 p.m." in English; the value is "HH:mm", or "HH:mm:00" with seconds',
    'Enter picks the step the arrows moved to, else the typed time; Escape puts the saved time back; leaving the field saves a time it reads',
    'A time it cannot read, or out of range, keeps its text with aria-invalid and says so under the field, in the danger ink, never colour alone (ban 11)',
    'Field (forms) and ghost (a property column); --control-height, 44 on touch and under 768px; the list opens under the field at every width, never in a drawer',
  ],
  states: ['rest', 'hover', 'focus-visible', 'disabled'],
  notApplicable: (example, state) =>
    example.startsWith('Field') || example.startsWith('Ghost') ? null : state === 'rest' ? null : 'An open list is drawn in a frame; the field\'s states are the first rows.',
  examples: [
    { name: 'Field, a time', render: (cell) => <Live disabled={cell.state === 'disabled'} /> },
    { name: 'Field, empty', render: (cell) => <Live start={null} disabled={cell.state === 'disabled'} /> },
    { name: 'Ghost, in a property column', render: (cell) => <Live trigger="ghost" start="09:00" disabled={cell.state === 'disabled'} /> },
    {
      name: 'With its label',
      render: () => (
        <Field className="w-56">
          <FieldLabel htmlFor="wb-time-start">Ramassage</FieldLabel>
          <TimeField id="wb-time-start" lang="fr" value="16:00" min="08:00" max="16:30" />
        </Field>
      ),
    },
    {
      name: 'A time it cannot read',
      render: () => (
        <>
          <Live start="10:00" />
          <Note>Type "plus tard" and leave the field: the text stays, the field says "Heure non reconnue" and nothing is saved.</Note>
        </>
      ),
    },
    {
      name: 'English',
      render: () => (
        <div lang="en-CA">
          <TimeField aria-label="Start time" className="w-44" defaultValue="14:30" />
        </div>
      ),
    },
    {
      name: 'Live, in a form',
      render: () => (
        <FramedExample component="time-field" example="Live, in a form" title="TimeField, live in a form, to try with the keyboard" width={1024} height="22rem">
          <Stage note="Type 14h30 and Tab, or ArrowDown into the steps, then Enter; Escape puts the saved time back.">
            <form className="grid max-w-sm gap-3" onSubmit={(event) => event.preventDefault()}>
              <Field className="w-56">
                <FieldLabel htmlFor="wb-time-live">Début</FieldLabel>
                <Live id="wb-time-live" aria-label={undefined} start="10:20" min="07:00" max="18:00" data-testid="time-live" />
              </Field>
              <button type="submit" className="ud-btn ud-btn-outline" data-testid="after">
                Enregistrer
              </button>
            </form>
          </Stage>
        </FramedExample>
      ),
    },
    {
      name: 'Open, on the nearest step',
      render: () => (
        <FramedExample component="time-field" example="Open, on the nearest step" title="TimeField, open on the step nearest 10 h 20" width={1024} height="22rem">
          <Stage note="10 h 20 is saved: the list opens on 10 h 15, the step nearest it, between 7 h 00 and 18 h 00.">
            <OpenField start="10:20" min="07:00" max="18:00" />
          </Stage>
        </FramedExample>
      ),
    },
    {
      name: 'Phone, 375px',
      render: () => (
        <FramedExample component="time-field" example="Phone, 375px" title="TimeField, open at 375px" width={375} height="26rem">
          <Stage note="Under 768px the field and its steps are 44 high and the list opens under the field, so the keyboard and the field stay in view.">
            <OpenField start="09:00" step={30} />
          </Stage>
        </FramedExample>
      ),
    },
  ],
  measure: '[data-slot="time-field-input"]',
}) satisfies ComponentSpec;

/** A field held open in a frame. */
function OpenField(props: Partial<TimeFieldProps> & { start?: string | null }) {
  return <Live open onOpenChange={keep} {...props} />;
}
