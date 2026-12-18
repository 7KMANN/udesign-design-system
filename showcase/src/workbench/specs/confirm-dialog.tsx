import { useState } from 'react';
import { AlertActions, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { ConfirmDialog, type ConfirmRefusal } from '@/components/ui/confirm-dialog';
import { toast } from '@/components/ui/toaster';
import { examplePage, FramedExample, Note } from '../example-kit';
import { confirmDialogCompare } from '../overlay-compare';
import type { ComponentSpec } from '../types';

// A frame keeps its dialog open: Cancel and Escape change nothing there.
const keep = () => undefined;
const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

// A server's refusal that names its cause (Δ-278): someone changed the record since the confirm opened.
class ChangedSince extends Error {
  constructor(readonly by: string, readonly at: string) {
    super('changed-since');
  }
}

// What the Alert holds for that refusal: the cause, then the way forward. Recharger closes, so the
// page can load the record again; Réessayer runs the confirm again.
function changedSince({ error, retry, close }: ConfirmRefusal) {
  if (!(error instanceof ChangedSince)) return undefined;
  return (
    <>
      <AlertDescription>
        {error.by} a modifié la commande à {error.at}, après l’ouverture de ce message. Rechargez-la pour voir ses changements.
      </AlertDescription>
      <AlertActions>
        <Button size="compact" variant="secondary" onClick={close}>
          Recharger
        </Button>
        <Button size="compact" variant="ghost" onClick={retry}>
          Réessayer
        </Button>
      </AlertActions>
    </>
  );
}

// Behind an open confirm in a frame: the page that opened it.
const Behind = ({ children }: { children: string }) => (
  <div className="wbx-stage-page">
    <h1 className="ud-h2">Production</h1>
    <p className="text-[var(--muted-foreground)]">The page under the backdrop.</p>
    <Button variant="outline">{children}</Button>
  </div>
);

function Live() {
  const [deleted, setDeleted] = useState(0);
  const [ordered, setOrdered] = useState(0);
  const [fail, setFail] = useState(false);
  return (
    <div className="grid gap-2">
      <div className="flex flex-wrap gap-2">
        <ConfirmDialog
          trigger={<Button variant="destructive">Supprimer 3 commandes</Button>}
          title="Supprimer 3 commandes"
          description="Les commandes et leurs fichiers ne reviennent pas."
          onConfirm={async () => {
            await wait(1200);
            if (fail) throw new Error('Le serveur ne répond pas.');
            setDeleted((n) => n + 3);
          }}
        />
        <ConfirmDialog
          tone="neutral"
          trigger={<Button variant="outline">Commander</Button>}
          title="Passer la commande"
          description="Le fournisseur la reçoit tout de suite."
          onConfirm={async () => {
            await wait(1200);
            if (fail) throw new ChangedSince('Maya', '14 h 32');
            setOrdered((n) => n + 1);
          }}
          refusal={changedSince}
        />
        <ConfirmDialog
          tone="trash"
          trigger={<Button variant="secondary">Mettre à la corbeille</Button>}
          title="Mettre 2 fichiers à la corbeille"
          description="Ils restent 30 jours dans la corbeille."
          onConfirm={() => setDeleted((n) => n + 2)}
        />
        <label className="flex items-center gap-2">
          <Checkbox checked={fail} onCheckedChange={(on) => setFail(on === true)} />
          The server refuses
        </label>
      </div>
      <Note>
        Deleted {deleted}, ordered {ordered}. The confirm holds while it runs; a refusal keeps it open with the error inline. Passer la commande draws its refusal&apos;s cause and its way
        forward (refusal, Δ-278): Recharger closes, Réessayer runs it again.
      </Note>
    </div>
  );
}

// D-117 (proposed; Kaleb, 2026-12-17: "Confirm for steps that close or finish (Recommended)"): the
// two sides of the line. Closing a Boutique closes a step and others see it at once, so it confirms,
// neutral; a rename is a small everyday edit, so it applies at once with its undo.
function ConfirmOrUndo() {
  const [open, setOpen] = useState(true);
  const [name, setName] = useState('Équipe Rive-Sud');
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div className="grid content-start gap-2">
        <ConfirmDialog
          tone="neutral"
          trigger={<Button variant="outline">Fermer la boutique</Button>}
          title="Fermer la boutique"
          description="Les membres ne peuvent plus commander. Les commandes passées partent en production."
          onConfirm={async () => {
            await wait(800);
            setOpen(false);
          }}
        />
        <Note>Closes a step and others see it at once: it confirms first, neutral. Boutique {open ? 'open' : 'closed'}.</Note>
      </div>
      <div className="grid content-start gap-2">
        <Button
          variant="outline"
          onClick={() => {
            const before = name;
            const next = before === 'Équipe Rive-Sud' ? 'Équipe Rive-Sud 2027' : 'Équipe Rive-Sud';
            setName(next);
            toast.undo('Boutique renommée', () => setName(before), { description: next, lang: 'fr' });
          }}
        >
          Renommer
        </Button>
        <Note>A small everyday edit: it applies at once with Annuler, no confirm. Name: {name}.</Note>
      </div>
    </div>
  );
}

export default examplePage({
  name: 'confirm-dialog',
  title: 'ConfirmDialog',
  group: 'Overlays',
  useWhen:
    'The last step before a change that cannot be taken back, or one where a confirm is safer. A delete with no trash and every NocoDB delete take the destructive tone; a step that cannot be taken back or sends something outside the app and deletes nothing, such as placing an order or merging two records, takes the neutral tone; a thing that goes to a trash takes the trash tone. A step that closes, finishes or hands something off, that others see at once, or with a warning to read first also confirms, neutral (D-117). A small everyday edit that can be undone takes the undo toast instead, with no confirm.',
  source: 'registry/new-york/ui/confirm-dialog.tsx',
  rules: [
    'D-81 (proposed), DESIGN.md "Dialogs and sheets": role alertdialog; a press outside does nothing',
    'D-81: the title is a statement ("Supprimer 3 commandes") and the confirm repeats it, never "OK"',
    'D-81: the confirm is destructive, or secondary with tone="trash", with pending. Cancel is outline and takes the focus',
    'D-115 (proposed; Kaleb, 2026-12-16): "Neutral confirm, only when it can\'t be undone (Recommended)": tone="neutral" confirms on the accent, the dialog\'s one',
    'D-40: while onConfirm runs the dialog holds; a rejection keeps it open with the error in an inline Alert',
    'Δ-278 (proposed, v5.1.0): refusal draws the causes and a way forward (AlertActions) from the value as thrown, in place of its message; retry runs the confirm again, close leaves',
    'D-77 (proposed; Kaleb, Q3): "deletes, invoices and money still confirm first"',
    'D-117 (proposed, amends D-115; Kaleb, 2026-12-17: "Confirm for steps that close or finish (Recommended)"): a confirm replaces the instant undo when a step closes, finishes or hands something off, when others see the effect at once, or when a warning must be read first; small everyday edits keep the quiet undo',
  ],
  examples: [
    { name: 'Live', render: () => <Live /> },
    { name: 'Confirm or undo (D-117)', render: () => <ConfirmOrUndo /> },
    {
      name: 'Open, closing a Boutique',
      render: () => (
        <FramedExample component="confirm-dialog" example="Open, closing a Boutique" title="ConfirmDialog, open, closing a Boutique" height="28rem">
          <Behind>Fermer la boutique</Behind>
          <ConfirmDialog
            open
            onOpenChange={keep}
            tone="neutral"
            title="Fermer la boutique"
            description="Les membres ne peuvent plus commander. Les commandes passées partent en production."
            onConfirm={keep}
          >
            <p>3 personnes sont sous le minimum de 12 pièces.</p>
          </ConfirmDialog>
        </FramedExample>
      ),
    },
    {
      name: 'Open, destructive',
      render: () => (
        <FramedExample component="confirm-dialog" example="Open, destructive" title="ConfirmDialog, open, destructive" height="24rem">
          <Behind>Supprimer</Behind>
          <ConfirmDialog open onOpenChange={keep} title="Supprimer 3 commandes" description="Les commandes et leurs fichiers ne reviennent pas." onConfirm={keep} />
        </FramedExample>
      ),
    },
    {
      name: 'Open, neutral',
      render: () => (
        <FramedExample component="confirm-dialog" example="Open, neutral" title="ConfirmDialog, open, neutral" height="24rem">
          <Behind>Commander</Behind>
          <ConfirmDialog open onOpenChange={keep} tone="neutral" title="Passer la commande" description="Le fournisseur la reçoit tout de suite." onConfirm={keep} />
        </FramedExample>
      ),
    },
    {
      name: 'Open, trash',
      render: () => (
        <FramedExample component="confirm-dialog" example="Open, trash" title="ConfirmDialog, open, to the trash" height="24rem">
          <Behind>Mettre à la corbeille</Behind>
          <ConfirmDialog open onOpenChange={keep} tone="trash" title="Mettre 2 fichiers à la corbeille" description="Ils restent 30 jours dans la corbeille." onConfirm={keep} />
        </FramedExample>
      ),
    },
    {
      name: 'Open, pending',
      render: () => (
        <FramedExample component="confirm-dialog" example="Open, pending" title="ConfirmDialog, open while it runs" height="24rem">
          <Behind>Supprimer</Behind>
          <PendingConfirm />
        </FramedExample>
      ),
    },
    {
      name: 'Open, refused',
      render: () => (
        <FramedExample component="confirm-dialog" example="Open, refused" title="ConfirmDialog, open after a refusal" height="28rem">
          <Behind>Supprimer</Behind>
          <RefusedConfirm />
        </FramedExample>
      ),
    },
    {
      name: 'Open, refused with its cause',
      render: () => (
        <FramedExample component="confirm-dialog" example="Open, refused with its cause" title="ConfirmDialog, a refusal with its cause and its way forward" height="30rem">
          <Behind>Commander</Behind>
          <ChangedConfirm />
        </FramedExample>
      ),
    },
    {
      name: 'Phone, refused with its cause',
      render: () => (
        <FramedExample component="confirm-dialog" example="Phone, refused with its cause" title="ConfirmDialog at 375px, a refusal with its cause" width={375} height="34rem">
          <Behind>Commander</Behind>
          <ChangedConfirm />
        </FramedExample>
      ),
    },
    {
      name: 'Phone, 375px',
      render: () => (
        <FramedExample component="confirm-dialog" example="Phone, 375px" title="ConfirmDialog at 375px" width={375} height="28rem">
          <Behind>Supprimer</Behind>
          <ConfirmDialog open onOpenChange={keep} title="Supprimer la commande UD-1042" description="La commande et ses fichiers ne reviennent pas." onConfirm={keep} />
        </FramedExample>
      ),
    },
  ],
  blocks: [confirmDialogCompare],
  notInMatrix: {
    'Static twin': 'The static ud-dialog of wave 2 slice 4 (W2-26) has the role="alertdialog" form for confirms; its confirm button takes ud-btn-destructive, ud-btn-secondary for the trash, or ud-btn-primary for the neutral tone (udStatic.markup.confirm({ tone })).',
    Focus: 'Cancel takes the focus on open, so Enter does nothing it cannot take back; tests/e2e/overlays-slice3.spec.ts checks it.',
  },
}) satisfies ComponentSpec;

// Pressed once and held: its promise never settles in the frame.
function PendingConfirm() {
  const [started, setStarted] = useState(false);
  return (
    <ConfirmDialog
      open
      onOpenChange={keep}
      title="Supprimer 3 commandes"
      description="Les commandes et leurs fichiers ne reviennent pas."
      onConfirm={() => new Promise<void>(() => undefined)}
    >
      {started ? null : <AutoPress onPress={() => setStarted(true)} />}
    </ConfirmDialog>
  );
}

// Pressed once and refused.
function RefusedConfirm() {
  const [started, setStarted] = useState(false);
  return (
    <ConfirmDialog
      open
      onOpenChange={keep}
      title="Supprimer 3 commandes"
      description="Les commandes et leurs fichiers ne reviennent pas."
      onConfirm={() => Promise.reject(new Error('Le serveur ne répond pas. Rien n’a été supprimé.'))}
    >
      {started ? null : <AutoPress onPress={() => setStarted(true)} />}
    </ConfirmDialog>
  );
}

// Pressed once and refused because the order changed since it opened (Δ-278).
function ChangedConfirm() {
  const [started, setStarted] = useState(false);
  return (
    <ConfirmDialog
      open
      onOpenChange={keep}
      tone="neutral"
      title="Passer la commande"
      description="Le fournisseur la reçoit tout de suite."
      onConfirm={() => Promise.reject(new ChangedSince('Maya', '14 h 32'))}
      refusal={changedSince}
    >
      {started ? null : <AutoPress onPress={() => setStarted(true)} />}
    </ConfirmDialog>
  );
}

// Presses the confirm once it is on the page, so a frame shows the state the press leads to.
function AutoPress({ onPress }: { onPress: () => void }) {
  return (
    <span
      hidden
      ref={(node) => {
        if (!node) return;
        window.setTimeout(() => {
          const button = node.ownerDocument.querySelector<HTMLButtonElement>('[data-slot="confirm-dialog-confirm"]');
          button?.click();
          onPress();
        }, 0);
      }}
    />
  );
}
