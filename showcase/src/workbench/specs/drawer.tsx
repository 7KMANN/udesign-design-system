import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger } from '@/components/ui/drawer';
import { Field, FieldLabel } from '@/components/ui/field';
import { Menu, MenuContent, MenuItem, MenuTrigger } from '@/components/ui/menu';
import { NativeSelect } from '@/components/ui/native-select';
import { Textarea } from '@/components/ui/textarea';
import { examplePage, FramedExample, Note } from '../example-kit';
import type { ComponentSpec } from '../types';

// A frame keeps its drawer open: a swipe, Escape and the backdrop change nothing there.
const keep = () => undefined;

// What a drawer holds: a short phone task, a few fields and its send.
function ReportForm() {
  return (
    <>
      <DrawerHeader>
        <DrawerTitle>Signaler un problème</DrawerTitle>
        <DrawerDescription>Le chef d'atelier le reçoit tout de suite.</DrawerDescription>
      </DrawerHeader>
      <Field>
        <FieldLabel htmlFor="drawer-kind">Problème</FieldLabel>
        <NativeSelect id="drawer-kind" defaultValue="thread">
          <option value="thread">Fil cassé</option>
          <option value="blank">Vêtement abîmé</option>
          <option value="file">Fichier incorrect</option>
        </NativeSelect>
      </Field>
      <Field>
        <FieldLabel htmlFor="drawer-note">Détail</FieldLabel>
        <Textarea id="drawer-note" rows={3} placeholder="Ce qui s'est passé" />
      </Field>
      <DrawerFooter>
        <DrawerClose>Annuler</DrawerClose>
        <Button>Envoyer</Button>
      </DrawerFooter>
    </>
  );
}

function Live() {
  const [snap, setSnap] = useState<number | string | null>(0.5);
  return (
    <div className="flex flex-wrap gap-2">
      <Drawer>
        <DrawerTrigger render={<Button variant="secondary" />}>Signaler un problème</DrawerTrigger>
        <DrawerContent>
          <ReportForm />
        </DrawerContent>
      </Drawer>
      <Drawer snapPoints={[0.5, 1]} snapPoint={snap} onSnapPointChange={setSnap}>
        <DrawerTrigger render={<Button variant="secondary" />}>With snap points</DrawerTrigger>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>Historique de la commande</DrawerTitle>
            <DrawerDescription>It rests at half the screen; drag it up for the whole list.</DrawerDescription>
          </DrawerHeader>
          <ul className="m-0 grid list-none gap-2 p-0">
            {Array.from({ length: 16 }, (_, i) => (
              <li key={i} className="text-[var(--muted-foreground)]">
                Étape {i + 1} : brodé, vérifié, emballé
              </li>
            ))}
          </ul>
        </DrawerContent>
      </Drawer>
      <Drawer>
        <DrawerTrigger render={<Button variant="secondary" />}>With a menu inside</DrawerTrigger>
        <DrawerContent>
          <DrawerHeader>
            <DrawerTitle>UD-1042</DrawerTitle>
            <DrawerDescription>A Menu, a Picker, a Select or a Tooltip opened inside it is not clipped.</DrawerDescription>
          </DrawerHeader>
          <Menu>
            <MenuTrigger render={<Button variant="outline" />}>Actions</MenuTrigger>
            <MenuContent aria-label="Actions">
              <MenuItem>Copier le lien</MenuItem>
              <MenuItem>Archiver</MenuItem>
            </MenuContent>
          </Menu>
        </DrawerContent>
      </Drawer>
    </div>
  );
}

const Behind = () => (
  <div className="wbx-stage-page">
    <h1 className="ud-h2">Brodeuse 2</h1>
    <p className="text-[var(--muted-foreground)]">The press screen under the drawer.</p>
    <Button variant="outline">Signaler un problème</Button>
  </div>
);

export default examplePage({
  name: 'drawer',
  title: 'Drawer',
  group: 'Overlays',
  useWhen:
    'A bottom sheet for a phone task with a few fields: report a problem, add a note. A swipe down closes it, as do Escape and the backdrop. A Sheet stays the panel for a desk, the navigation and anything longer.',
  source: 'registry/new-york/ui/drawer.tsx',
  rules: [
    'D-80 (proposed), DESIGN.md "Dialogs and sheets": bottom only; swipe to close; snap points; a focused field stays above the keyboard',
    'D-80: at most 85svh, full width on a phone and 640 above, top corners --radius-lg, --surface-raised, --shadow-3, a grab handle, --z-modal',
    'D-76 (proposed): on Base UI; it moves by top, never a transform at rest, so a popup opened inside it is not clipped',
    'Rule 5: a modal gets its own one accent',
    'Rule 4: it comes in on standard and leaves on fast; a dragging finger moves it with no delay',
    'Δ-199 (proposed, W4-09): size="full" takes the whole screen less the top safe area, the peek\'s phone form',
  ],
  examples: [
    { name: 'Live', render: () => <Live /> },
    {
      name: 'Open, phone',
      render: () => (
        <FramedExample component="drawer" example="Open, phone" title="Drawer, open at 375px" width={375} height="36rem">
          <Behind />
          <Drawer open onOpenChange={keep}>
            <DrawerContent initialFocus={false}>
              <ReportForm />
            </DrawerContent>
          </Drawer>
        </FramedExample>
      ),
    },
    {
      name: 'Open, desk',
      render: () => (
        <FramedExample component="drawer" example="Open, desk" title="Drawer, open on a desk" height="30rem">
          <Behind />
          <Drawer open onOpenChange={keep}>
            <DrawerContent initialFocus={false}>
              <ReportForm />
            </DrawerContent>
          </Drawer>
        </FramedExample>
      ),
    },
    {
      name: 'Open, at a snap point',
      render: () => (
        <FramedExample component="drawer" example="Open, at a snap point" title="Drawer, resting at half the screen" width={375} height="36rem">
          <Behind />
          <Drawer open onOpenChange={keep} snapPoints={[0.5, 1]} defaultSnapPoint={0.5}>
            <DrawerContent initialFocus={false}>
              <DrawerHeader>
                <DrawerTitle>Historique de la commande</DrawerTitle>
                <DrawerDescription>Drag it up for the whole list.</DrawerDescription>
              </DrawerHeader>
              <Note>Seize étapes, de la réception à l'emballage.</Note>
            </DrawerContent>
          </Drawer>
        </FramedExample>
      ),
    },
    {
      name: 'Full height, phone',
      render: () => (
        <FramedExample component="drawer" example="Full height, phone" title="Drawer at full height, open at 375px" width={375} height="36rem">
          <Behind />
          <Drawer open onOpenChange={keep}>
            <DrawerContent size="full" initialFocus={false}>
              <DrawerHeader>
                <DrawerTitle>UD-1050, 48 hoodies brodés</DrawerTitle>
                <DrawerDescription>size="full": the screen less its top safe area, as the peek on a phone.</DrawerDescription>
              </DrawerHeader>
              <Note>Le client, la méthode, la quantité et l'échéance, comme dans l'aperçu.</Note>
            </DrawerContent>
          </Drawer>
        </FramedExample>
      ),
    },
  ],
  notInMatrix: {
    'Static twin': 'The bottom ud-sheet of wave 2 slice 4 (W2-26); a static page has no swipe.',
    Swipe:
      'A swipe is measured, not drawn: tests/e2e/overlays-slice3.spec.ts drags it down through Chromium\'s touch protocol at 375 and finds it closed.',
    Nesting:
      'showcase/fixtures.html?fixture=overlay-nesting&host=drawer runs the nesting checks with a Popover, a Menu, a Picker, a Radix Select and a Radix Tooltip inside it.',
  },
}) satisfies ComponentSpec;
