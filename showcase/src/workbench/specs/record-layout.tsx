import { Property, PropertyFoot, PropertyList } from '@/components/ui/property-list';
import { RecordHeader, RecordLayout, RecordMain, RecordSidebar } from '@/components/ui/record-layout';
import { examplePage, FramedExample, StaticFrame } from '../example-kit';
import type { ComponentSpec } from '../types';

// Wave 4 slice 4 (W4-24, D-97 and Δ-207 proposed): a record's page. The layout answers the width of
// the window (1024 and 768px), so every example is a frame at a set width. Placeholder data; every
// time reads now as Friday 11 December 2026 at 12:00 in Toronto.
const NOW = '2026-12-11T17:00:00Z';
const ZONE = 'America/Toronto';

function Sample() {
  return (
    <div style={{ padding: 'var(--space-6) var(--space-4)' }}>
      <RecordLayout>
        <RecordHeader>
          <p style={{ margin: 0, color: 'var(--muted-foreground)', fontSize: 'var(--text-sm)' }}>Orders / UD-1042</p>
          <h1 style={{ margin: 0, fontSize: 'var(--text-h2)' }}>Embroidered toques, Club de ski Orford</h1>
          <p style={{ margin: 0, color: 'var(--muted-foreground)' }}>Next: send the proof to Maya</p>
        </RecordHeader>
        <RecordSidebar lang="en">
          <PropertyList lang="en">
            <Property label="Status">In production</Property>
            <Property label="Owner">Maya Roy</Property>
            <Property label="Due">Fri, Dec 18</Property>
            <Property label="Payment">Deposit paid</Property>
            <PropertyFoot created="2026-12-08T14:00:00Z" createdBy="Jules" updated="2026-12-10T15:00:00Z" now={NOW} zone={ZONE} lang="en" />
          </PropertyList>
        </RecordSidebar>
        <RecordMain>
          <h2 style={{ margin: 0, fontSize: 'var(--text-h3)' }}>Lines</h2>
          <p style={{ margin: 0 }}>24 toques, navy, logo embroidered on the front, 6 cm.</p>
          <h2 style={{ margin: 0, fontSize: 'var(--text-h3)' }}>Activity</h2>
          <p style={{ margin: 0 }}>Maya changed the status to In production, yesterday.</p>
        </RecordMain>
      </RecordLayout>
    </div>
  );
}

const STATIC_RECORD = `<div style="padding:var(--space-6) var(--space-4)"><div class="ud-record">
<header class="ud-record-header"><p style="margin:0;color:var(--muted-foreground)">Orders / UD-1042</p><h1 style="margin:0;font-size:var(--text-h2)">Embroidered toques, Club de ski Orford</h1><p style="margin:0;color:var(--muted-foreground)">Next: send the proof to Maya</p></header>
<aside class="ud-record-side" aria-label="Properties"><dl class="ud-description-list"><div><dt>Status</dt><dd>In production</dd></div><div><dt>Owner</dt><dd>Maya Roy</dd></div><div><dt>Due</dt><dd>Fri, Dec 18</dd></div><div><dt>Payment</dt><dd>Deposit paid</dd></div></dl></aside>
<div class="ud-record-main"><h2 style="margin:0;font-size:var(--text-h3)">Lines</h2><p style="margin:0">24 toques, navy, logo embroidered on the front, 6 cm.</p><h2 style="margin:0;font-size:var(--text-h3)">Activity</h2><p style="margin:0">Maya changed the status to In production, yesterday.</p></div>
</div></div>`;

const frame = (name: string, width: number, height: string) => ({
  name,
  render: () => (
    <FramedExample component="record-layout" example={name} title={`RecordLayout at ${width}px`} width={width} height={height}>
      <Sample />
    </FramedExample>
  ),
  static: () => <StaticFrame title={`ud-record at ${width}px`} width={width} height={height} html={{ body: STATIC_RECORD, bodyClass: 'ud-page-canvas', lang: 'en' }} />,
});

export default examplePage({
  name: 'record-layout',
  title: 'RecordLayout',
  group: 'Shells',
  useWhen:
    'A record\'s page: its header, its properties in a sidebar beside the main column from 1024px, "Details" under it. A list beside the record it opens is the Peek; a page of facts nobody edits is a DescriptionList.',
  source: 'registry/new-york/ui/record-layout.tsx',
  rules: [
    'D-97 (proposed): the main column at most --content-max beside a sticky sidebar of --record-side-width, on a 1px rule, no card',
    'Δ-207 (proposed): under 1024px the sidebar folds behind "Details", open from 768px and closed under it',
    'The properties follow the title in the document at every width',
    'Static ud-record stacks the sidebar open under 1024px, with no fold',
  ],
  examples: [frame('Desktop, 1280px', 1280, '30rem'), frame('Tablet, 800px', 800, '34rem'), frame('Phone, 375px', 375, '34rem')],
  staticLabel: 'Static ud-record',
  staticClasses: () => 'ud-record',
}) satisfies ComponentSpec;
