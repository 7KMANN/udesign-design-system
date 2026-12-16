import { Search } from 'lucide-react';
import type * as React from 'react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { IconButton } from '@/components/ui/icon-button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { FramedExample, v4CompareBlock } from './example-kit';
import type { SpecBlock } from './types';
import * as V4Confirm from './v4/confirm-dialog';
import * as V4Dialog from './v4/dialog';
import * as V4Select from './v4/select';
import * as V4Sheet from './v4/sheet';
import * as V4Tooltip from './v4/tooltip';

// Wave 5 slice 2 (W5-08, W5-11, W5-12; Δ-225, Δ-228, Δ-229 proposed): the overlays' compare blocks.
// Slice 5 adds ConfirmDialog's (W5-09, W5-28; Δ-226, Δ-245), which slice 2 left for it.
// Each side draws its open state in a frame of its own (an open overlay is placed against the
// viewport, so a cell cannot hold it) above a live trigger to press, tab and Escape. The v4 side is
// the frozen v4.3.0 copy on Radix (showcase/src/workbench/v4/), which goes in v5.1.0.

type Version = 'v4' | 'v5';
const keep = () => undefined;

const Behind = ({ children }: { children: string }) => (
  <div className="wbx-stage-page">
    <h1 className="ud-h2">Commande UD-1042</h1>
    <p className="text-[var(--muted-foreground)]">La page qui a ouvert la fenêtre, sous le fond.</p>
    <Button variant="outline">{children}</Button>
  </div>
);

const Side = ({ frame, live }: { frame: ReactNode; live: ReactNode }) => (
  <div className="grid gap-3">
    {frame}
    <div className="flex flex-wrap items-center gap-2">{live}</div>
  </div>
);

function DialogSide({ version }: { version: Version }) {
  const P = version === 'v4' ? V4Dialog : { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger };
  const body = (
    <>
      <P.DialogHeader>
        <P.DialogTitle>Renommer la vue</P.DialogTitle>
        <P.DialogDescription>Le nom se voit dans les onglets de la file.</P.DialogDescription>
      </P.DialogHeader>
      <P.DialogFooter>
        <Button variant="secondary">Annuler</Button>
        <Button>Enregistrer</Button>
      </P.DialogFooter>
    </>
  );
  const frameFocus = version === 'v4' ? { onOpenAutoFocus: (event: Event) => event.preventDefault() } : { initialFocus: false as const };
  return (
    <Side
      frame={
        <FramedExample component="dialog" example={`Compare ${version}`} title={`Dialog ${version}, open`} height="22rem">
          <Behind>Renommer la vue</Behind>
          <P.Dialog open onOpenChange={keep}>
            <P.DialogContent size="sm" closeLabel="Fermer" {...frameFocus}>
              {body}
            </P.DialogContent>
          </P.Dialog>
        </FramedExample>
      }
      live={
        <P.Dialog>
          {/* v4 composes its trigger with asChild (Radix), v5 with render (Base UI). */}
          {version === 'v4' ? (
            <V4Dialog.DialogTrigger asChild>
              <Button variant="outline">Ouvrir (v4)</Button>
            </V4Dialog.DialogTrigger>
          ) : (
            <DialogTrigger render={<Button variant="outline" />}>Ouvrir (v5)</DialogTrigger>
          )}
          <P.DialogContent size="sm" closeLabel="Fermer">
            {body}
          </P.DialogContent>
        </P.Dialog>
      }
    />
  );
}

function SheetSide({ version }: { version: Version }) {
  const P = version === 'v4' ? V4Sheet : { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger };
  const body = (
    <>
      <P.SheetHeader>
        <P.SheetTitle>Filtres</P.SheetTitle>
        <P.SheetDescription>Les filtres s'appliquent à la file au fur et à mesure.</P.SheetDescription>
      </P.SheetHeader>
      <P.SheetFooter>
        <Button variant="secondary">Effacer</Button>
        <Button>Appliquer</Button>
      </P.SheetFooter>
    </>
  );
  const frameFocus = version === 'v4' ? { onOpenAutoFocus: (event: Event) => event.preventDefault() } : { initialFocus: false as const };
  return (
    <Side
      frame={
        <FramedExample component="sheet" example={`Compare ${version}`} title={`Sheet ${version}, open`} height="24rem">
          <Behind>Filtres</Behind>
          <P.Sheet open onOpenChange={keep}>
            <P.SheetContent closeLabel="Fermer les filtres" {...frameFocus}>
              {body}
            </P.SheetContent>
          </P.Sheet>
        </FramedExample>
      }
      live={
        <P.Sheet>
          {version === 'v4' ? (
            <V4Sheet.SheetTrigger asChild>
              <Button variant="outline">Ouvrir (v4)</Button>
            </V4Sheet.SheetTrigger>
          ) : (
            <SheetTrigger render={<Button variant="outline" />}>Ouvrir (v5)</SheetTrigger>
          )}
          <P.SheetContent closeLabel="Fermer les filtres">{body}</P.SheetContent>
        </P.Sheet>
      }
    />
  );
}

const METHODS = [
  ['embroidered', 'Brodé'],
  ['printed', 'Imprimé'],
  ['dtf', 'Transfert DTF'],
] as const;

function SelectSide({ version }: { version: Version }) {
  const P = version === 'v4' ? V4Select : { Select, SelectContent, SelectItem, SelectTrigger, SelectValue };
  const field = (props: { label: string; value?: string; open?: boolean; disabled?: boolean; invalid?: boolean }) => (
    <P.Select
      defaultValue={props.value}
      disabled={props.disabled}
      {...(props.open ? { open: true, onOpenChange: keep } : {})}
    >
      <P.SelectTrigger aria-label={props.label} aria-invalid={props.invalid || undefined} style={{ inlineSize: '11rem' }}>
        <P.SelectValue placeholder="Choisir" />
      </P.SelectTrigger>
      <P.SelectContent>
        {METHODS.map(([value, label]) => (
          <P.SelectItem key={value} value={value}>
            {label}
          </P.SelectItem>
        ))}
      </P.SelectContent>
    </P.Select>
  );
  return (
    <Side
      frame={
        <FramedExample component="select" example={`Compare ${version}`} title={`Select ${version}, open`} height="16rem">
          <div className="wbx-stage-page">{field({ label: 'Méthode, ouverte', value: 'printed', open: true })}</div>
        </FramedExample>
      }
      live={
        <>
          {field({ label: 'Méthode', value: 'embroidered' })}
          {field({ label: 'Méthode, vide' })}
          {field({ label: 'Méthode, invalide', invalid: true })}
          {field({ label: 'Méthode, désactivée', value: 'dtf', disabled: true })}
        </>
      }
    />
  );
}

function TooltipSide({ version }: { version: Version }) {
  const P = version === 'v4' ? V4Tooltip : { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger };
  // v4 composes its trigger with asChild (Radix), v5 with render (Base UI).
  const trigger = (element: React.ReactElement) =>
    version === 'v4' ? <V4Tooltip.TooltipTrigger asChild>{element}</V4Tooltip.TooltipTrigger> : <TooltipTrigger render={element} />;
  const tip = (open: boolean) => (
    <P.Tooltip shortcut="mod+k" {...(open ? { open: true, onOpenChange: keep } : {})}>
      {trigger(<IconButton tooltip={false} variant="ghost" icon={<Search className="size-4" aria-hidden="true" />} label="Rechercher les travaux" />)}
      <P.TooltipContent>Rechercher les travaux</P.TooltipContent>
    </P.Tooltip>
  );
  return (
    <Side
      frame={
        <FramedExample component="tooltip" example={`Compare ${version}`} title={`Tooltip ${version}, open`} height="10rem">
          <div className="wbx-stage-center">{tip(true)}</div>
        </FramedExample>
      }
      live={
        <P.TooltipProvider>
          {tip(false)}
          <P.Tooltip>
            {trigger(<Button variant="secondary">Survoler ou Tab</Button>)}
            <P.TooltipContent>Une aide courte, au survol et au clavier.</P.TooltipContent>
          </P.Tooltip>
        </P.TooltipProvider>
      }
    />
  );
}

// The words are French, so Cancel is named for them: the showcase's <html lang> is English.
function ConfirmSide({ version }: { version: Version }) {
  const Confirm = version === 'v4' ? V4Confirm.ConfirmDialog : ConfirmDialog;
  return (
    <Side
      frame={
        <FramedExample component="confirm-dialog" example={`Compare ${version}`} title={`ConfirmDialog ${version}, open`} height="22rem">
          <Behind>Supprimer</Behind>
          <Confirm open onOpenChange={keep} title="Supprimer 3 commandes" description="Les commandes et leurs fichiers ne reviennent pas." cancelLabel="Annuler" onConfirm={keep} />
        </FramedExample>
      }
      live={
        <>
          <Confirm
            trigger={<Button variant="destructive">Supprimer ({version})</Button>}
            title="Supprimer 3 commandes"
            description="Les commandes et leurs fichiers ne reviennent pas."
            cancelLabel="Annuler"
            onConfirm={keep}
          />
          <Confirm
            tone="trash"
            trigger={<Button variant="secondary">Corbeille ({version})</Button>}
            title="Mettre 2 fichiers à la corbeille"
            description="Ils restent 30 jours dans la corbeille."
            cancelLabel="Annuler"
            onConfirm={keep}
          />
        </>
      }
    />
  );
}

export const dialogCompare: SpecBlock = v4CompareBlock(
  'Dialog',
  () => <DialogSide version="v4" />,
  () => <DialogSide version="v5" />,
  'The same dialog on Radix (v4.3.0) and on Base UI (v5.0.0): open in a frame, then live below it. They must look the same. Open each, Tab through, press Escape and a press outside: the focus comes back to the button that opened it in both.',
);

export const sheetCompare: SpecBlock = v4CompareBlock(
  'Sheet',
  () => <SheetSide version="v4" />,
  () => <SheetSide version="v5" />,
  'The same sheet on Radix (v4.3.0) and on Base UI (v5.0.0): open in a frame, then live below it. They must look the same and slide in the same way; under reduced motion both only fade.',
);

export const selectCompare: SpecBlock = v4CompareBlock(
  'Select',
  () => <SelectSide version="v4" />,
  () => <SelectSide version="v5" />,
  'The same select on Radix (v4.3.0) and on Base UI (v5.0.0): open in a frame, then a value, the placeholder, invalid and disabled, live. They must look the same. Open each with the mouse, Enter and the arrows, type a letter to jump, and Escape.',
);

export const tooltipCompare: SpecBlock = v4CompareBlock(
  'Tooltip',
  () => <TooltipSide version="v4" />,
  () => <TooltipSide version="v5" />,
  'The same tooltip on Radix (v4.3.0) and on Base UI (v5.0.0): open with its shortcut in a frame, then live. They must look the same. Hover waits 400ms in both; Tab opens at once; a tap never opens either.',
);

export const confirmDialogCompare: SpecBlock = v4CompareBlock(
  'ConfirmDialog',
  () => <ConfirmSide version="v4" />,
  () => <ConfirmSide version="v5" />,
  'The same confirm on Radix (v4.3.0) and on Base UI (v5.0.0): open in a frame, then live below it. They must look the same. Open each: Annuler takes the focus, a press outside does nothing, Escape closes, and the focus comes back to the button that opened it. A screen reader names both an alert dialog. The frame opens with no press, so v5 shows Annuler’s ring (Base UI treats a focus no press made as a keyboard’s); opened by a press, neither does.',
);
