import { useState } from 'react';
import { Copy, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { DescriptionDetails, DescriptionList, DescriptionTerm } from '@/components/ui/description-list';
import { Fold } from '@/components/ui/fold';
import { IconButton } from '@/components/ui/icon-button';
import { Progress } from '@/components/ui/progress';
import { examplePage, Note } from '../example-kit';
import type { ComponentSpec } from '../types';

// Fold (v5.1.0, Δ-276 proposed): a section that folds with its own buttons beside the fold. The two
// cases GlobalVision built by hand: a garment line of the cost calculator (Dupliquer and Retirer beside
// the fold) and a project group (Détails and the progress). The toggle is a button inside the heading;
// the meta and the actions sit beside it, never inside. Placeholder data.

function GarmentBody() {
  return (
    <DescriptionList>
      <DescriptionTerm>Article</DescriptionTerm>
      <DescriptionDetails>Richardson 112, kaki</DescriptionDetails>
      <DescriptionTerm>Décoration</DescriptionTerm>
      <DescriptionDetails>Broderie au devant, 1 couleur</DescriptionDetails>
    </DescriptionList>
  );
}

const garmentActions = (
  <>
    <IconButton variant="ghost" icon={<Copy aria-hidden="true" />} label="Dupliquer Casquettes" />
    <IconButton variant="ghost" icon={<Trash2 aria-hidden="true" />} label="Retirer Casquettes" />
  </>
);

const projectMeta = (
  <>
    <span className="whitespace-nowrap">7 sur 12</span>
    {/* ud-progress fills its box: give it its own width. */}
    <Progress value={7} max={12} label="Pièces prêtes, Boutique Rivière-du-Loup" valueText="7 pièces prêtes sur 12" style={{ inlineSize: '6rem', flex: 'none' }} />
  </>
);

function ProjectBody() {
  return (
    <ul className="m-0 grid gap-1 p-0 [list-style:none]">
      <li>Hoodies brodés, 24</li>
      <li>T-shirts DTF, 60</li>
      <li>Casquettes, 12</li>
    </ul>
  );
}

/** open and onOpenChange: the page keeps the state and says it. */
function Kept() {
  const [open, setOpen] = useState(false);
  return (
    <div className="grid gap-2">
      <Fold title="Hoodies" meta="2 tailles" open={open} onOpenChange={setOpen} actions={<Button variant="ghost">Détails</Button>}>
        <p className="m-0">Gildan 18500, noir, DTF au dos.</p>
      </Fold>
      <Note>The page keeps the state: {open ? 'open' : 'folded'}.</Note>
    </div>
  );
}

export default examplePage({
  name: 'fold',
  title: 'Fold',
  group: 'Content',
  useWhen:
    'A section that folds and holds its own buttons beside the fold, such as a garment line with Dupliquer and Retirer or a project group with Détails and its progress. A heading that only shows or hides text is a Disclosure.',
  source: 'registry/new-york/ui/fold.tsx',
  rules: [
    'Δ-276 (proposed): the toggle is a button in the heading; the meta and the actions sit beside it, never inside',
    'Rule 2: the toggle hovers, presses and shows its focus ring',
    'Rule 5: a repeated block spends no accent: its actions are ghost or secondary',
    'Motion: the chevron turns on --motion-duration-fast',
    'Ban 20: the toggle is at least the touch target high',
  ],
  examples: [
    {
      name: 'A garment line',
      render: () => (
        <Fold title="Casquettes" meta="3 tailles · 48 pièces" actions={garmentActions}>
          <GarmentBody />
        </Fold>
      ),
    },
    {
      name: 'A project group',
      render: () => (
        <Fold title="Boutique Rivière-du-Loup" meta={projectMeta} actions={<Button variant="ghost">Détails</Button>}>
          <ProjectBody />
        </Fold>
      ),
    },
    {
      name: 'Folded',
      render: () => (
        <Fold title="Casquettes" meta="3 tailles · 48 pièces" actions={garmentActions} defaultOpen={false}>
          <GarmentBody />
        </Fold>
      ),
    },
    {
      name: 'Kept by the page',
      render: () => <Kept />,
    },
  ],
  measure: '[data-slot="fold-toggle"]',
}) satisfies ComponentSpec;
