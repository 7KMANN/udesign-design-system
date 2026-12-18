import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Toast, toast } from '@/components/ui/toaster';
import { examplePage, FramedExample, Note } from '../example-kit';
import type { ComponentSpec } from '../types';

// The toast's box as the Toaster draws it on sonner's <li> (registry/new-york/ui/toaster.tsx): a Toast
// drawn alone in a cell takes it from className.
const box =
  'w-[340px] max-w-full overflow-hidden rounded-[var(--radius-lg)] border border-[var(--overlay-border,var(--border))] bg-[var(--popover)] text-[var(--popover-foreground)] [box-shadow:var(--shadow-3)] [--interactive-hover:var(--panel-hover)] [--interactive-pressed:var(--panel-pressed)]';
const none = () => undefined;

// Fires real toasts once, with fixed ids so React's development remount replaces them, and with no
// end, so the frame keeps showing them.
function FireOnMount({ fire }: { fire: () => void }) {
  useEffect(() => {
    fire();
  }, [fire]);
  return null;
}

const fireStack = () => {
  toast.success('Lien copié', { id: 'wb-copied', duration: Infinity, lang: 'fr' });
  toast.info('Trois commandes ajoutées', { id: 'wb-added', description: 'Brodeuse 2, lundi', duration: Infinity, lang: 'fr' });
  toast.error("Impossible d'enregistrer", { id: 'wb-failed', description: 'Réessayez dans un instant.', lang: 'fr' });
};
const fireOne = () => {
  toast.success('Lien copié', { id: 'wb-in-dialog', duration: Infinity, lang: 'fr' });
};

// The live row: each button fires the real call on this page's Toaster.
function Live() {
  const [archived, setArchived] = useState(0);
  const [done, setDone] = useState(0);
  return (
    <div className="grid gap-2">
      <div className="flex flex-wrap gap-2">
        <Button
          variant="secondary"
          onClick={() => {
            setArchived((n) => n + 1);
            toast.undo('Commande archivée', () => setArchived((n) => n - 1), { description: 'UD-1042, casquettes marine', lang: 'fr' });
          }}
        >
          Archiver (undo, 8s)
        </Button>
        <Button
          variant="secondary"
          onClick={() => {
            setArchived((n) => n + 1);
            toast.undo('Job archived', () => setArchived((n) => n - 1), { description: 'UD-1042, navy caps', lang: 'en' });
          }}
        >
          Archive (English)
        </Button>
        <Button
          variant="secondary"
          onClick={() =>
            toast.undo(
              'Commande déplacée',
              () => {
                throw new Error('refused');
              },
              { description: 'Le serveur refuse l’annulation', lang: 'fr' },
            )
          }
        >
          Undo that fails
        </Button>
        <Button
          variant="secondary"
          onClick={() =>
            toast.undo(
              'Statut : Prêt',
              () => {
                throw new Error('shipped');
              },
              // The caller's words for the failure (reason, Δ-279): the raw message never shows.
              { reason: (error) => (error instanceof Error && error.message === 'shipped' ? 'Maya l’a déjà expédiée' : undefined), lang: 'fr' },
            )
          }
        >
          Undo that fails, with its reason
        </Button>
        <Button variant="secondary" onClick={() => toast.success('Lien copié', { lang: 'fr' })}>
          Success, 5s
        </Button>
        <Button variant="secondary" onClick={() => toast.error("Impossible d'enregistrer", { description: 'Réessayez dans un instant.', lang: 'fr' })}>
          Error, stays
        </Button>
        <Button
          variant="secondary"
          onClick={() => {
            setDone((n) => n + 1);
            toast.undo('Tâche terminée', () => setDone((n) => n - 1), { hold: true, lang: 'fr', onCommit: none });
          }}
        >
          Tick, a 3s hold
        </Button>
      </div>
      <Note>
        Archived {archived}, ticked {done}. Ctrl+Z (⌘ Z) undoes the newest change after its toast closed, but never in a text field:
      </Note>
      <Input className="max-w-xs" aria-label="A field keeps its own undo" placeholder="Type, then Ctrl+Z" />
    </div>
  );
}

export default examplePage({
  name: 'toaster',
  title: 'Toaster',
  group: 'Overlays',
  useWhen:
    'A short acknowledgement of something that happened: "Lien copié", "Commande archivée". A change that applies at once offers "Annuler" for 8 seconds, and Ctrl+Z still undoes it after the toast closed. Never the only place something the person must act on lives, and never in place of a confirm for a delete, an invoice or money.',
  source: 'registry/new-york/ui/toaster.tsx',
  rules: [
    'D-77 (proposed; Kaleb, Q3: "Apply now, 8s Annuler toast (Recommended)"): the change saves at once, the toast offers Annuler for --undo-window (8s), Ctrl+Z undoes after it closed',
    'D-77: a tick keeps its 3-second hold (D-65): the countdown bar over --task-undo-window, nothing sent until it ends',
    'DESIGN.md "Toasts and undo": bottom end, 16px plus the safe area, 340 wide, 3 visible, --z-toast, a polite region',
    'DESIGN.md "Toasts and undo": --popover, --shadow-3, --radius-lg; the tone\'s icon (Badge B) with its word; one ghost action and a ghost close; never the accent',
    'D-77: success --toast-duration (5s); an error stays until closed; every timer waits on hover and on focus',
    'D-77: inside an open Dialog, Sheet or Drawer the toasts render in its toast slot (use-overlay)',
    'Δ-279 (proposed, v5.1.0): reason turns a failed undo or redo into the caller\'s words, the line under "Impossible d\'annuler" in place of the change; a raw error message never shows on its own',
    'Rule 4: it enters on standard and leaves on fast',
  ],
  examples: [
    { name: 'Live', render: () => <Live /> },
    {
      name: 'Undo',
      render: () => (
        <Toast className={box} lang="fr" title="Commande archivée" description="UD-1042, casquettes marine" shortcut action={{ label: 'Annuler', onClick: none }} onClose={none} />
      ),
    },
    {
      name: 'Undo, a tick’s hold',
      render: () => (
        <div data-scenario="task">
          <Toast className={box} lang="fr" hold paused title="Tâche terminée" shortcut action={{ label: 'Annuler', onClick: none }} onClose={none} />
        </div>
      ),
    },
    { name: 'Success', render: () => <Toast className={box} lang="fr" tone="success" title="Lien copié" onClose={none} /> },
    { name: 'Info', render: () => <Toast className={box} lang="fr" tone="info" title="Trois commandes ajoutées" description="Brodeuse 2, lundi" onClose={none} /> },
    { name: 'Warning', render: () => <Toast className={box} lang="fr" tone="warning" title="Stock bas" description="PC54 marine, taille L : 4 restants" onClose={none} /> },
    {
      name: 'Error, stays until closed',
      render: () => <Toast className={box} lang="fr" tone="danger" title="Impossible d'annuler" description="Commande déplacée" onClose={none} />,
    },
    {
      name: 'Undo failed, with its reason',
      render: () => <Toast className={box} lang="fr" tone="danger" title="Impossible d'annuler" description="Maya l’a déjà expédiée" onClose={none} />,
    },
    {
      name: 'Long title',
      render: () => (
        <Toast
          className={box}
          lang="fr"
          title="Commande UD-1042, casquettes marine brodées, déplacée vers Emballage"
          shortcut
          action={{ label: 'Annuler', onClick: none }}
          onClose={none}
        />
      ),
    },
    {
      name: 'Open, the stack',
      render: () => (
        <FramedExample component="toaster" example="Open, the stack" title="Toaster, three toasts at the bottom end" height="18rem">
          <div className="wbx-stage-page">
            <h1 className="ud-h2">Production</h1>
            <p className="text-[var(--muted-foreground)]">Three toasts: they stack at the bottom end; the pointer on them spreads them out.</p>
          </div>
          <FireOnMount fire={fireStack} />
        </FramedExample>
      ),
    },
    {
      name: 'Open, inside a dialog',
      render: () => (
        <FramedExample component="toaster" example="Open, inside a dialog" title="Toaster, a toast inside an open dialog" height="26rem">
          <div className="wbx-stage-page">
            <h1 className="ud-h2">Order UD-1042</h1>
          </div>
          <Dialog open onOpenChange={none}>
            <DialogContent closeLabel="Fermer" initialFocus={false}>
              <DialogHeader>
                <DialogTitle>Partager la commande</DialogTitle>
                <DialogDescription>The page under the dialog is inert, so the toast renders in the dialog's toast slot.</DialogDescription>
              </DialogHeader>
            </DialogContent>
          </Dialog>
          <FireOnMount fire={fireOne} />
        </FramedExample>
      ),
    },
    {
      name: 'Phone, 375px',
      render: () => (
        <FramedExample component="toaster" example="Phone, 375px" title="Toaster at 375px" width={375} height="20rem">
          <div className="wbx-stage-page">
            <h1 className="ud-h2">Production</h1>
            <p className="text-[var(--muted-foreground)]">The screen minus 32 wide, above the safe area. No keycaps on touch.</p>
          </div>
          <FireOnMount fire={fireStack} />
        </FramedExample>
      ),
    },
  ],
  notInMatrix: {
    'Static twin': 'ud-toast, on the same undo-core.ts, is wave 2 slice 4 (W2-27).',
    Timing:
      'Timers are measured, not drawn: tests/e2e/overlays-slice3.spec.ts reads --toast-duration and --undo-window, holds on hover and on focus, presses Ctrl+Z after the toast closed and inside a field, and fails an undo.',
  },
}) satisfies ComponentSpec;
