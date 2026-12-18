import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import ReactDOM from 'react-dom/client';
import 'swiper/css/bundle';
import { ChoiceGroup } from '@/components/ui/choice-group';
import { DescriptionDetails, DescriptionList, DescriptionTerm } from '@/components/ui/description-list';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle, DrawerTrigger } from '@/components/ui/drawer';
import { Gallery, type GalleryPhoto } from '@/components/ui/gallery';
import { Input } from '@/components/ui/input';
import { ContactFooter, PageCanvas, PageSection } from '@/components/ui/page-canvas';
import { Popover, PopoverContent, PopoverDescription, PopoverTitle, PopoverTrigger } from '@/components/ui/popover';
import { CommandMenuProvider, useCommandMenu, useCommands, type CommandMenuItem } from '@/components/ui/command-menu';
import { Combobox, ComboboxContent, ComboboxEmpty, ComboboxInput, ComboboxItem, ComboboxList } from '@/components/ui/combobox';
import { ContextMenu, ContextMenuContent, ContextMenuTrigger } from '@/components/ui/context-menu';
import { Menu, MenuContent, MenuItem, MenuSeparator, MenuSub, MenuSubContent, MenuSubTrigger, MenuTrigger } from '@/components/ui/menu';
import { Picker, type PickerOption } from '@/components/ui/picker';
import { Pressable } from '@/components/ui/pressable';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Textarea } from '@/components/ui/textarea';
import { Toaster, toast } from '@/components/ui/toaster';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import './index.css';
import { fontsLoaded } from './fonts-loaded';

const sizes = (n: number) => ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL', '6XL'].slice(0, n).map((s) => ({ value: s, label: s }));

// Groups in containers of known widths, so the test can count the columns each range lays out.
function Choices() {
  const [value, setValue] = useState<string | null>(null);
  const cases: Array<[string, number]> = [['16rem', 5], ['16rem', 6], ['16rem', 7], ['30rem', 6], ['9.5rem', 3], ['20rem', 10]];
  const long = Array.from({ length: 22 }, (_, i) => ({ value: `${i + 1}`, label: `${i + 1}` }));
  return (
    <main className="grid gap-6 p-4">
      {cases.map(([width, n]) => (
        <div key={`${width}-${n}`} style={{ width }} data-testid={`choices-${width}-${n}`}>
          <ChoiceGroup aria-label={`${n} tailles, ${width}`} choices={sizes(n)} value={value} onValueChange={setValue} />
        </div>
      ))}
      {/* Held while it saves: the chosen choice keeps its look; a choice that cannot be had is dashed. */}
      <div style={{ width: '20rem' }} data-testid="choices-held">
        <ChoiceGroup aria-label="Taille, en attente" choices={[...sizes(3), { value: 'XL', label: 'XL', disabled: true }]} value="S" disabled />
      </div>
      <div style={{ width: '20rem' }} data-testid="choices-open">
        <ChoiceGroup aria-label="Taille, ouverte" choices={[...sizes(3), { value: 'XL', label: 'XL', disabled: true }]} value="S" />
      </div>
      <div style={{ width: '21.4375rem' }} data-testid="choices-long">
        <ChoiceGroup aria-label="Numéros" choices={long} />
      </div>
    </main>
  );
}

// The parents a phone puts a group in, on a page with nothing wider than the phone: those whose width
// comes from their content, where a size container would be 0px wide (review M5), and those that give
// it a width, which it takes and wraps in (review N1).
function ChoicesPhone() {
  // Parents whose width comes from their content, where a size container would be 0px wide (review M5).
  const shrinking: Array<[string, (group: React.ReactNode) => React.ReactNode]> = [
    ['table-cell', (g) => <table><tbody><tr><td>{g}</td></tr></tbody></table>],
    ['inline-block', (g) => <div style={{ display: 'inline-block' }}>{g}</div>],
    ['fit-content', (g) => <div style={{ width: 'fit-content' }}>{g}</div>],
    ['flex-row', (g) => <div style={{ display: 'flex' }}><div>{g}</div></div>],
    ['flex-column', (g) => <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}><div>{g}</div></div>],
    ['grid-auto', (g) => <div style={{ display: 'grid', gridTemplateColumns: 'auto 1fr' }}><div>{g}</div><span /></div>],
    ['absolute', (g) => <div style={{ position: 'relative', height: '7rem' }}><div style={{ position: 'absolute' }}>{g}</div></div>],
  ];
  // Parents that give the group a width, which it takes and wraps in.
  const places: Array<[string, (group: React.ReactNode) => React.ReactNode]> = [
    ['grid', (g) => <div style={{ display: 'grid' }}><div>{g}</div></div>],
    ['grid-1fr', (g) => <div style={{ display: 'grid', gridTemplateColumns: '1fr' }}><div>{g}</div></div>],
    ['list', (g) => <ul style={{ display: 'grid', listStyle: 'none', margin: 0, padding: 0 }}><li>{g}</li></ul>],
    ['fieldset', (g) => <fieldset><legend>Taille</legend>{g}</fieldset>],
  ];
  const colours = ['Blanc', 'Noir', 'Marine', 'Rouge', 'Forêt', 'Gris', 'Sable', 'Bourgogne'].map((c, i) => ({ value: c, label: c, swatch: `hsl(${i * 45} 40% 50%)` }));
  return (
    <main className="grid gap-6 p-4">
      {shrinking.map(([name, wrap]) => (
        <div key={name} data-testid={`choices-in-${name}`}>
          {wrap(<ChoiceGroup aria-label={`5 tailles, ${name}`} choices={sizes(5)} />)}
        </div>
      ))}
      {places.map(([name, wrap]) => (
        <div key={name} data-testid={`choices-place-${name}`}>
          {wrap(<ChoiceGroup aria-label={`8 tailles, ${name}`} choices={sizes(8)} />)}
        </div>
      ))}
      {shrinking.slice(0, 2).map(([name, wrap]) => (
        <div key={`rows-${name}`} data-testid={`rows-in-${name}`}>
          {wrap(<ChoiceGroup aria-label={`Options, ${name}`} variant="rows" choices={[{ value: 'both', label: 'Broderie devant et dos', detail: '79 $' }, { value: 'team', label: 'Broderie devant et dos, avec le nom de l’équipe sur la manche gauche', detail: '89 $' }]} />)}
        </div>
      ))}
      <div data-testid="choices-place-swatches">
        <div style={{ display: 'grid' }}><div><ChoiceGroup variant="swatch" aria-label="8 couleurs" choices={colours} /></div></div>
      </div>
    </main>
  );
}

// Options chosen by their price, as rows (D-59), one label long enough to wrap on a phone.
function ChoiceRows() {
  const [value, setValue] = useState<string | null>('front');
  const options = [
    { value: 'both', label: 'Broderie devant et dos', detail: '79 $' },
    { value: 'front', label: 'Broderie devant seulement', detail: '53 $' },
    { value: 'back', label: 'Broderie au dos seulement', detail: '59 $', disabled: true },
    { value: 'team', label: 'Broderie devant et dos, avec le nom de l’équipe sur la manche gauche', detail: '89 $' },
  ];
  const edges = [
    { value: 'node', label: 'Un nœud', detail: <span><s>89 $</s> 79 $</span> },
    { value: 'none', label: 'Sans détail' },
    { value: 'false', label: 'Détail faux', detail: false },
    { value: 'empty', label: 'Détail vide', detail: '' },
    { value: 'null', label: 'Détail nul', detail: null },
    { value: 'true', label: 'Détail vrai', detail: true },
    { value: 'blank', label: 'Détail blanc', detail: ' ' },
    { value: 'long', label: 'Un long détail', detail: 'à partir de 1 234,56 $ par pièce, taxes en sus' },
    // About 200px on a phone: beside the label it would leave it under 8ch (re-review N5).
    { value: 'mid', label: 'Un détail moyen', detail: 'à partir de 79,00 $ par pièce' },
    // About 100 characters: wider than the row, so it must wrap there (re-review N5).
    { value: 'longer', label: 'Un très long détail', detail: 'à partir de 1 234,56 $ par pièce, taxes en sus, livraison comprise au Québec, selon les quantités' },
    { value: 'short', label: 'Un court détail', detail: 'à partir de 79 $' },
  ];
  return (
    <main className="grid gap-6 p-4">
      <div data-testid="rows">
        <ChoiceGroup aria-label="Option" variant="rows" choices={options} value={value} onValueChange={setValue} unavailableLabel="Non disponible" />
      </div>
      {/* Every kind of detail: a node, none, the falsy values a condition gives, and one too long for a phone. */}
      <div data-testid="rows-edge">
        <ChoiceGroup aria-label="Détails" variant="rows" choices={edges} unavailableLabel="Non disponible" />
      </div>
      {/* Held while it saves (re-review N8): the chosen row keeps its look, only what cannot be had is dashed. */}
      <div data-testid="rows-held">
        <ChoiceGroup aria-label="Option, en attente" variant="rows" choices={options} value="front" disabled unavailableLabel="Non disponible" />
      </div>
    </main>
  );
}

// The registry's dialog on a phone, its group in a plain div (review N1).
function ChoiceDialog() {
  return (
    <Dialog defaultOpen>
      <DialogContent closeLabel="Fermer">
        <DialogHeader>
          <DialogTitle>Taille</DialogTitle>
          <DialogDescription>Une taille par personne.</DialogDescription>
        </DialogHeader>
        <div>
          <ChoiceGroup aria-label="Taille, dans un dialogue" choices={sizes(5)} />
        </div>
      </DialogContent>
    </Dialog>
  );
}

// Three copies of each photo, as UDesign's sets have: 160px for the thumbnail, 640 and 1200 for the slide.
// A tag sets one gallery's requests apart from the others'.
const photos = (product: string, ids: number[], views: string[], tag = ''): GalleryPhoto[] =>
  ids.map((id, i) => ({
    src: `/gallery/photo-${id}.svg?w=640${tag}`,
    srcSet: [160, 640, 1200].map((w) => `/gallery/photo-${id}.svg?w=${w}${tag} ${w}w`).join(', '),
    thumb: `/gallery/photo-${id}.svg?w=160${tag}`,
    alt: `${views[i]}, ${product}`,
    label: views[i],
  }));

// Two galleries on one screen and a choice group: the arrow keys move only the gallery in focus or
// under the pointer, and the group keeps its own. A sheet opens over them, as Boutique's cart does.
// The page is long, so Page Down has somewhere to go.
function Galleries() {
  const [size, setSize] = useState<string | null>('M');
  const [colour, setColour] = useState('Blanc');
  const tee = colour === 'Blanc' ? [1, 2, 3] : [3, 2, 1];
  return (
    <main className="grid gap-6 p-4">
      <div className="grid grid-cols-2 gap-6">
        <Gallery data-testid="gallery-a" photos={photos(`T-shirt exemple, ${colour}`, tee, ['Devant', 'Dos', 'Photo 1'])} sizes="50vw" priority />
        <Gallery data-testid="gallery-b" photos={photos('Casquette exemple', [4, 1, 3], ['Devant', 'Côté', 'Dos'])} sizes="50vw" />
      </div>
      <ChoiceGroup aria-label="Taille" choices={sizes(5)} value={size} onValueChange={setSize} />
      <ChoiceGroup aria-label="Couleur" choices={[{ value: 'Blanc', label: 'Blanc' }, { value: 'Noir', label: 'Noir' }]} value={colour} onValueChange={(c) => setColour(c)} />
      <Sheet>
        <SheetTrigger className="justify-self-start">Ouvrir le panier</SheetTrigger>
        <SheetContent closeLabel="Fermer">
          <SheetTitle>Panier</SheetTitle>
          <SheetDescription>Aucun article pour l’instant.</SheetDescription>
        </SheetContent>
      </Sheet>
      <div style={{ height: '150rem' }} />
      {/* A card's gallery far below the screen, past Chromium's lazy-loading margin, without priority: its photos wait until it is near. */}
      <div style={{ height: '300rem' }} />
      <div className="max-w-xs">
        <Gallery data-testid="gallery-c" photos={photos('Tuque exemple', [2, 4], ['Devant', 'Dos'], '&set=c')} sizes="20rem" />
      </div>
    </main>
  );
}

// Photos with a background of their own fill the square, a cut-out keeps its margin: a dark photo, a light one kept by its top,
// then a contained one. The dots read the photo under them (data-tone), and sit on the card for the cut-out.
function CoveredGallery() {
  const [dark, light, cutOut] = photos('T-shirt exemple', [5, 6, 1], ['Photo 1', 'Photo 2', 'Devant']);
  return (
    <main className="max-w-md p-4">
      <Gallery data-testid="gallery-covered" photos={[{ ...dark, fit: 'cover' }, { ...light, fit: 'cover', focus: '50% 0%' }, cutOut]} sizes="28rem" priority />
    </main>
  );
}

// Specifications as UDesign Pages sets them, a pair grouped in a div, and a value too long for a phone.
function Specs() {
  return (
    <main className="p-4">
      <DescriptionList data-testid="specs">
        <DescriptionTerm>Tissu</DescriptionTerm>
        <DescriptionDetails>Coton épais, 6,5 oz</DescriptionDetails>
        <div>
          <DescriptionTerm>Coupe</DescriptionTerm>
          <DescriptionDetails>Ample</DescriptionDetails>
        </div>
        <DescriptionTerm>Entretien</DescriptionTerm>
        <DescriptionDetails>Lavage-à-froid-avec-des-couleurs-semblables-et-séchage-par-culbutage-à-basse-température</DescriptionDetails>
      </DescriptionList>
    </main>
  );
}

// A page's last section and its contact footer, as ?fixture=footer&end= sets them: a band ending main,
// a band ending main's last block (an article), a band right before the footer, or the page field after
// a band, in main or without it (review M2: a selector that forgets :last-child or + must fail there).
function Footer() {
  const end = new URLSearchParams(location.search).get('end') ?? 'canvas';
  const band = <PageSection variant="band"><h2 className="ud-h2">Articles</h2></PageSection>;
  const canvas = <PageSection><h2 className="ud-h2">Suivi</h2></PageSection>;
  const footer = <ContactFooter data-testid="footer" address="Entreprise exemple" phone={{ label: '819 555-0100', href: 'tel:+18195550100' }} />;
  return (
    <PageCanvas>
      {end === 'sibling' ? (
        <>{canvas}{band}</>
      ) : end === 'sibling-canvas' ? (
        <>{band}{canvas}</>
      ) : (
        <main>
          {end === 'canvas' ? band : end === 'article-not-last' ? <article>{canvas}{band}</article> : canvas}
          {end === 'band' ? band : end === 'nested' ? <article>{canvas}{band}</article> : end === 'nested-not-last' ? <article>{band}{canvas}</article> : canvas}
        </main>
      )}
      {footer}
    </PageCanvas>
  );
}

// W2-09: the overlay nesting fixture (base-ui-spike.md section 14; the checks in tests/e2e/overlay-nesting.ts, one spec per engine).
// ?fixture=overlay-nesting&host=dialog|sheet|drawer|foreign|none&widget=popover, plus:
// - host=foreign (v5.1.0, Δ-280; host=radix before, W5-10, Δ-227): a consumer's own modal that is not
//   the registry's, the fixture's own <div role="dialog" aria-modal="true"> (ForeignDialog below), the
//   foreign host whose popups portal into it (use-overlay's findHostElement keys on the dialog role);
// - design and theme: the profile and theme on <html> (operations and light by default);
// - long=1: the popup holds 40 lines, so it scrolls inside the room the positioner measures;
// - region=1: the page sits in a region with data-scenario and data-density, which the overlays copy.
// - footer=1 (host=drawer): a DrawerFooter with a full-width button at the drawer's foot, where a
//   toast in the drawer's slot shows on a phone; the toast must paint over it (the merge of wave 5,
//   slice 4 open issue 1).
// Each slice adds its widgets to WIDGETS (Menu, ContextMenu, Combobox, Picker; slice 3 the Select and
// Tooltip and the toasts) and its hosts (slice 3 the Drawer).
const nesting = new URLSearchParams(location.search);
if (nesting.get('fixture') === 'overlay-nesting') {
  // design-ok: a test fixture that shows both profiles (AGENTS.md rule 6).
  document.documentElement.dataset.design = nesting.get('design') === 'presentation' ? 'presentation' : 'operations';
  document.documentElement.dataset.theme = nesting.get('theme') === 'dark' ? 'dark' : 'light';
  document.documentElement.lang = 'en';
}

// Today's DialogContent centring, before wave 2 (spike 3.5), written here so Tailwind compiles it and
// udMeasureDialog can lay a copy of the open dialog out with it, beside the real one.
const TODAYS_DIALOG_CENTRING = 'left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2';
const WAVE2_DIALOG_CENTRING = ['inset-0', 'm-auto', 'h-fit'];

declare global {
  interface Window {
    /** The open dialog's box, and the box of a copy laid out with today's centring classes. */
    udMeasureDialog?: () => { now: BoxReading; today: BoxReading } | null;
    /**
     * Why the overlay-nesting context menu last closed (Base UI's reason), written as it closes,
     * before any frame: the nesting checks read it to see whether a right click's release closed
     * the menu (tests/e2e/overlay-nesting.ts, openContextMenu).
     */
    udContextMenuClose?: string;
  }
}
interface BoxReading {
  x: number;
  y: number;
  width: number;
  height: number;
  scrolls: boolean;
}
const readBox = (element: HTMLElement): BoxReading => {
  const box = element.getBoundingClientRect();
  return { x: box.x, y: box.y, width: box.width, height: box.height, scrolls: element.scrollHeight > element.clientHeight };
};
window.udMeasureDialog = () => {
  const content = document.querySelector<HTMLElement>('[data-slot="dialog-content"]');
  if (!content) return null;
  const copy = content.cloneNode(true) as HTMLElement;
  copy.removeAttribute('id');
  copy.querySelectorAll('[id]').forEach((node) => node.removeAttribute('id'));
  copy.className = [...content.classList].filter((name) => !WAVE2_DIALOG_CENTRING.includes(name)).join(' ') + ' ' + TODAYS_DIALOG_CENTRING;
  copy.setAttribute('aria-hidden', 'true');
  copy.style.visibility = 'hidden';
  // The copy is laid out at rest: its own entrance (scale from 0.98, W2-21) would start again.
  copy.style.animation = 'none';
  copy.dataset.testid = 'dialog-today';
  content.parentElement!.appendChild(copy);
  const reading = { now: readBox(content), today: readBox(copy) };
  copy.remove();
  return reading;
};

function PopoverWidget({ long }: { long: boolean }) {
  const [ran, setRan] = useState(0);
  return (
    <div className="grid justify-items-start gap-2">
      <Popover>
        <PopoverTrigger data-testid="widget-trigger" render={<Button variant="secondary" />}>
          Order details
        </PopoverTrigger>
        <PopoverContent className="w-72" data-testid="widget-popup">
          <PopoverTitle>Order UD-1042</PopoverTitle>
          <PopoverDescription>Ships on December 18. 48 embroidered caps.</PopoverDescription>
          <div className="grid justify-items-start gap-1 p-1.5">
            <Button variant="ghost" data-testid="widget-item" onClick={() => setRan((n) => n + 1)}>
              Copy the code
            </Button>
            {long && Array.from({ length: 40 }, (_, i) => <p key={i} className="m-0">Line {i + 1} of the order history</p>)}
          </div>
        </PopoverContent>
      </Popover>
      <p className="m-0 text-[var(--muted-foreground)]">
        Pressed <output data-testid="widget-ran">{ran}</output> times
      </p>
    </div>
  );
}

// Wave 2 slice 2 (W2-11 to W2-14): the Menu with a submenu, the ContextMenu on a row, the Combobox
// field, the Picker, and a Picker inside a Popover. Each counts its runs in widget-ran; the row the
// context menu sits on counts its own opens in widget-opened, which must stay 0 (Q2).
const Ran = ({ ran, opened }: { ran: number; opened?: number }) => (
  <p className="m-0 text-[var(--muted-foreground)]">
    Ran <output data-testid="widget-ran">{ran}</output> times
    {opened === undefined ? null : (
      <>
        , row opened <output data-testid="widget-opened">{opened}</output> times
      </>
    )}
  </p>
);
const lines = (long: boolean) => (long ? Array.from({ length: 40 }, (_, i) => `Line ${i + 1} of the history`) : []);

function MenuWidget({ long }: { long: boolean }) {
  const [ran, setRan] = useState(0);
  const run = () => setRan((n) => n + 1);
  return (
    <div className="grid justify-items-start gap-2">
      <Menu>
        <MenuTrigger data-testid="widget-trigger" render={<Button variant="secondary" />}>
          Job actions
        </MenuTrigger>
        <MenuContent data-testid="widget-popup" aria-label="Job actions">
          <MenuItem data-testid="widget-item" onClick={run}>
            Copy link
          </MenuItem>
          <MenuSub>
            <MenuSubTrigger data-testid="widget-sub-trigger">Move to</MenuSubTrigger>
            <MenuSubContent data-testid="widget-sub-popup" aria-label="Move to">
              <MenuItem data-testid="widget-sub-item" onClick={run}>
                Embroidery 1
              </MenuItem>
              <MenuItem onClick={run}>Packing</MenuItem>
            </MenuSubContent>
          </MenuSub>
          {lines(long).map((line) => (
            <MenuItem key={line}>{line}</MenuItem>
          ))}
          <MenuSeparator />
          <MenuItem variant="destructive">Delete</MenuItem>
        </MenuContent>
      </Menu>
      <Ran ran={ran} />
    </div>
  );
}

function ContextMenuWidget({ long }: { long: boolean }) {
  const [ran, setRan] = useState(0);
  const [opened, setOpened] = useState(0);
  const run = () => setRan((n) => n + 1);
  return (
    <div className="grid w-full justify-items-stretch gap-2">
      <ul className="m-0 grid list-none gap-1 p-0">
        <ContextMenu
          onOpenChange={(open, details) => {
            if (!open) window.udContextMenuClose = details.reason;
          }}
        >
          <ContextMenuTrigger render={<li />}>
            <Pressable data-testid="widget-trigger" className="flex w-full items-center rounded-[var(--radius)] px-3 py-2 text-left" onClick={() => setOpened((n) => n + 1)}>
              Caps, navy (UD-1042)
            </Pressable>
          </ContextMenuTrigger>
          <ContextMenuContent data-testid="widget-popup" aria-label="Actions for UD-1042">
            <MenuItem data-testid="widget-item" onClick={run}>
              Copy link
            </MenuItem>
            <MenuSub>
              <MenuSubTrigger data-testid="widget-sub-trigger">Move to</MenuSubTrigger>
              <MenuSubContent data-testid="widget-sub-popup" aria-label="Move to">
                <MenuItem data-testid="widget-sub-item" onClick={run}>
                  Embroidery 1
                </MenuItem>
              </MenuSubContent>
            </MenuSub>
            {lines(long).map((line) => (
              <MenuItem key={line}>{line}</MenuItem>
            ))}
          </ContextMenuContent>
        </ContextMenu>
      </ul>
      <Ran ran={ran} opened={opened} />
    </div>
  );
}

const GARMENTS = ['Tee PC54', 'Hoodie PC78H', 'Polo K500', 'Cap C112'];
function ComboboxWidget({ long }: { long: boolean }) {
  const [ran, setRan] = useState(0);
  const items = [...GARMENTS, ...lines(long)];
  return (
    <div className="grid justify-items-start gap-2">
      <Combobox items={items} onValueChange={() => setRan((n) => n + 1)}>
        <div className="w-64">
          <ComboboxInput data-testid="widget-trigger" aria-label="Garment" placeholder="Find a garment" triggerLabel="Show garments" />
        </div>
        <ComboboxContent data-testid="widget-popup">
          <ComboboxEmpty>No garment matches.</ComboboxEmpty>
          <ComboboxList>
            {(item: string) => (
              <ComboboxItem key={item} value={item} data-testid={item === GARMENTS[1] ? 'widget-item' : undefined}>
                {item}
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      <Ran ran={ran} />
    </div>
  );
}

const STATUSES: PickerOption[] = ['Waiting', 'Ready', 'In production', 'On hold', 'Done'].map((label) => ({ value: label.toLowerCase(), label }));
function PickerWidget({ long, inPopover = false }: { long: boolean; inPopover?: boolean }) {
  const [ran, setRan] = useState(0);
  const [value, setValue] = useState<string | null>('ready');
  const items = [...STATUSES, ...lines(long).map((label) => ({ value: label, label }))];
  const picker = (
    <Picker
      label="Status"
      trigger={inPopover ? 'ghost' : 'chip'}
      items={items}
      value={value}
      onValueChange={(next) => {
        setValue(next);
        setRan((n) => n + 1);
      }}
      data-testid="widget-trigger"
    />
  );
  return (
    <div className="grid justify-items-start gap-2">
      {inPopover ? (
        <Popover>
          <PopoverTrigger data-testid="outer-trigger" render={<Button variant="secondary" />}>
            Job details
          </PopoverTrigger>
          <PopoverContent className="grid w-72 gap-2" data-testid="outer-popup">
            <PopoverTitle>Job UD-1042</PopoverTitle>
            {picker}
          </PopoverContent>
        </Popover>
      ) : (
        picker
      )}
      <Ran ran={ran} />
    </div>
  );
}

// Wave 2 slice 3 (W2-22): the Select and Tooltip (Base UI since v5.0.0), which must work inside the Drawer too,
// and (W2-19) a toast fired from inside the host, which renders in the host's toast slot.
function SelectWidget({ long }: { long: boolean }) {
  const [ran, setRan] = useState(0);
  const items = [...STATUSES, ...lines(long).map((label) => ({ value: label, label }))];
  return (
    <div className="grid w-64 justify-items-stretch gap-2">
      <Select
        onValueChange={() => setRan((n) => n + 1)}
      >
        <SelectTrigger data-testid="widget-trigger" aria-label="Status">
          <SelectValue placeholder="Choose a status" />
        </SelectTrigger>
        <SelectContent data-testid="widget-popup">
          {items.map((item) => (
            <SelectItem key={item.value} value={item.value} data-testid={item.value === 'in production' ? 'widget-item' : undefined}>
              {item.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Ran ran={ran} />
    </div>
  );
}

function TooltipWidget() {
  return (
    <div className="grid justify-items-start gap-2">
      <Tooltip shortcut="mod+k">
        <TooltipTrigger render={<Button variant="secondary" data-testid="widget-trigger" />}>
            Search
        </TooltipTrigger>
        <TooltipContent data-testid="widget-popup">Search the jobs</TooltipContent>
      </Tooltip>
    </div>
  );
}

function ToastWidget() {
  const [ran, setRan] = useState(0);
  return (
    <div className="grid justify-items-start gap-2">
      <Button
        variant="secondary"
        data-testid="widget-trigger"
        onClick={() => {
          setRan((n) => n + 1);
          toast.undo('Job archived', () => setRan((n) => n - 1), { description: 'UD-1042' });
        }}
      >
        Archive
      </Button>
      <Ran ran={ran} />
    </div>
  );
}

// W3-32 (D-94 proposed): the command menu, a modal of its own (a registry Dialog around Base UI
// Autocomplete), opened inside each host by its button or Ctrl or Cmd+K. "Copy link" runs; long=1 adds
// 40 rows, so its list scrolls.
function CommandMenuItems({ long, onRun }: { long: boolean; onRun: () => void }) {
  const items = React.useMemo<CommandMenuItem[]>(
    () => [
      { id: 'copy', label: 'Copy link', group: 'context', run: onRun },
      { id: 'orders', label: 'Orders', group: 'goto', href: '#orders' },
      { id: 'new', label: 'New order', group: 'create', run: onRun },
      ...lines(long).map((label, index): CommandMenuItem => ({ id: `line-${index}`, label, group: 'history' })),
    ],
    [long, onRun],
  );
  useCommands(items, [items]);
  const menu = useCommandMenu();
  return (
    <Button variant="outline" data-testid="widget-trigger" onClick={(event) => menu.open(event.currentTarget)}>
      Commands
    </Button>
  );
}
function CommandMenuWidget({ long }: { long: boolean }) {
  const [ran, setRan] = useState(0);
  const run = React.useCallback(() => setRan((n) => n + 1), []);
  return (
    <div className="grid justify-items-start gap-2">
      <CommandMenuProvider lang="en" navigate={() => undefined} groups={[{ id: 'history', label: 'History', order: 10 }]}>
        <CommandMenuItems long={long} onRun={run} />
      </CommandMenuProvider>
      <Ran ran={ran} />
    </div>
  );
}

const WIDGETS: Record<string, (props: { long: boolean }) => React.ReactNode> = {
  popover: (props) => <PopoverWidget {...props} />,
  menu: (props) => <MenuWidget {...props} />,
  'context-menu': (props) => <ContextMenuWidget {...props} />,
  combobox: (props) => <ComboboxWidget {...props} />,
  picker: (props) => <PickerWidget {...props} />,
  'picker-in-popover': (props) => <PickerWidget {...props} inPopover />,
  select: (props) => <SelectWidget {...props} />,
  tooltip: () => <TooltipWidget />,
  toast: () => <ToastWidget />,
  'command-menu': (props) => <CommandMenuWidget {...props} />,
};

// Every element Tab can reach, as a focus trap reads them: enabled, shown, with a tab index of 0 or more.
function tabbablesIn(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>('*')).filter((element) => {
    if (element.tabIndex < 0 || element.hidden || (element as HTMLButtonElement).disabled) return false;
    if (element instanceof HTMLInputElement && element.type === 'hidden') return false;
    return element.getClientRects().length > 0 && getComputedStyle(element).visibility !== 'hidden';
  });
}

// The foreign host (v5.1.0, Δ-280): what any third-party modal renders, a <div role="dialog"
// aria-modal="true"> in a portal of its own on <body>, written here with no library, in place of the
// Radix dialog the fixture used until v5.1.0. It does what a stock modal does, as Radix's did: the focus
// goes to its first control and is trapped inside (Tab wraps at the ends, a focus that lands outside
// comes back), an Escape closes it unless something inside already handled it (its listener runs in
// the capture phase on the document and skips a prevented Escape, as Radix's does, so use-overlay's
// guard keeps the first Escape for an open popup), a press on its backdrop closes it, the page under
// it does not scroll, and the focus goes back to its trigger when it closes.
function ForeignDialog({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const trigger = React.useRef<HTMLButtonElement>(null);
  const content = React.useRef<HTMLDivElement>(null);
  const titleId = React.useId();
  const descriptionId = React.useId();
  React.useEffect(() => {
    const node = content.current;
    if (!open || !node) return;
    const doc = node.ownerDocument;
    let last: HTMLElement | null = null;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing) return;
      event.preventDefault();
      setOpen(false);
    };
    const onFocusIn = (event: FocusEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && node.contains(target)) last = target;
      else (last ?? node).focus();
    };
    const onFocusOut = (event: FocusEvent) => {
      const next = event.relatedTarget as HTMLElement | null;
      if (next && !node.contains(next)) (last ?? node).focus();
    };
    // A focused control removed from inside (a popup's item as it closes) leaves the focus on <body>:
    // it comes back to the dialog.
    const watch = new MutationObserver(() => {
      if (doc.activeElement === doc.body) node.focus();
    });
    const overflow = doc.body.style.overflow;
    doc.body.style.overflow = 'hidden';
    doc.addEventListener('keydown', onKeyDown, { capture: true });
    doc.addEventListener('focusin', onFocusIn);
    doc.addEventListener('focusout', onFocusOut);
    watch.observe(node, { childList: true, subtree: true });
    (tabbablesIn(node)[0] ?? node).focus();
    return () => {
      doc.removeEventListener('keydown', onKeyDown, { capture: true });
      doc.removeEventListener('focusin', onFocusIn);
      doc.removeEventListener('focusout', onFocusOut);
      watch.disconnect();
      doc.body.style.overflow = overflow;
      trigger.current?.focus();
    };
  }, [open]);
  // Tab at the last control goes to the first, Shift+Tab at the first to the last.
  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Tab' || event.altKey || event.ctrlKey || event.metaKey) return;
    const container = event.currentTarget;
    const all = tabbablesIn(container);
    const focused = document.activeElement;
    if (!all.length) {
      if (focused === container) event.preventDefault();
      return;
    }
    if (!event.shiftKey && focused === all[all.length - 1]) {
      event.preventDefault();
      all[0].focus();
    } else if (event.shiftKey && focused === all[0]) {
      event.preventDefault();
      all[all.length - 1].focus();
    }
  };
  return (
    <>
      <Button ref={trigger} data-testid="open-host" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen(true)}>
        Open the foreign dialog
      </Button>
      {open
        ? createPortal(
            <>
              <div className="fixed inset-0 z-[var(--z-modal,50)] bg-[var(--backdrop)]/60" data-testid="foreign-backdrop" onClick={() => setOpen(false)} />
              <div
                ref={content}
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
                aria-describedby={descriptionId}
                tabIndex={-1}
                data-testid="host"
                onKeyDown={onKeyDown}
                className="fixed inset-0 z-[var(--z-modal,50)] m-auto grid h-fit w-[calc(100%-2rem)] max-w-[30rem] gap-4 rounded-[var(--radius-lg)] bg-[var(--surface-raised)] p-6 text-[var(--surface-raised-foreground)] outline-none [box-shadow:var(--shadow-3)]"
              >
                <div className="grid gap-1.5">
                  <h2 id={titleId} className="ud-h3 m-0">
                    Review the order
                  </h2>
                  <p id={descriptionId} className="m-0 text-[var(--muted-foreground)]">
                    A popup inside a consumer's own modal, not the registry's.
                  </p>
                </div>
                {children}
                <Button variant="outline" data-testid="close-host" onClick={() => setOpen(false)}>
                  Close the foreign dialog
                </Button>
              </div>
            </>,
            document.body,
          )
        : null}
    </>
  );
}

function OverlayNesting() {
  const host = nesting.get('host') ?? 'dialog';
  const widgetName = nesting.get('widget') ?? 'popover';
  const long = nesting.get('long') === '1';
  const Widget = WIDGETS[widgetName] ?? (() => <p>Unknown widget</p>);
  const inside = (
    <div className="grid justify-items-start gap-3">
      <Button variant="outline" data-testid="before">
        Before
      </Button>
      <Widget long={long} />
      <Button variant="outline" data-testid="after">
        After
      </Button>
    </div>
  );
  const page = (
    <main className="grid min-h-[200svh] content-start justify-items-start gap-4 p-4" data-testid="page">
      <h1 className="ud-h2 m-0">Overlay nesting</h1>
      <p className="m-0 text-[var(--muted-foreground)]">
        Host {host}, widget {widgetName}. The page is twice the window high, so a scroll that leaks shows.
      </p>
      {host === 'dialog' && (
        <Dialog>
          <DialogTrigger render={<Button data-testid="open-host" />}>Open the dialog</DialogTrigger>
          <DialogContent closeLabel="Close the dialog" data-testid="host">
            <DialogHeader>
              <DialogTitle>Review the order</DialogTitle>
              <DialogDescription>A popup inside a Base UI dialog.</DialogDescription>
            </DialogHeader>
            {inside}
          </DialogContent>
        </Dialog>
      )}
      {host === 'sheet' && (
        <Sheet>
          <SheetTrigger render={<Button data-testid="open-host" />}>Open the sheet</SheetTrigger>
          <SheetContent closeLabel="Close the sheet" data-testid="host">
            <SheetHeader>
              <SheetTitle>Review the order</SheetTitle>
              <SheetDescription>A popup inside a Base UI sheet.</SheetDescription>
            </SheetHeader>
            {inside}
          </SheetContent>
        </Sheet>
      )}
      {host === 'drawer' && (
        <Drawer>
          <DrawerTrigger data-testid="open-host" render={<Button />}>
            Open the drawer
          </DrawerTrigger>
          <DrawerContent data-testid="host">
            <DrawerHeader>
              <DrawerTitle>Review the order</DrawerTitle>
              <DrawerDescription>A popup inside a Base UI drawer.</DrawerDescription>
            </DrawerHeader>
            {inside}
            {nesting.get('footer') === '1' && (
              <DrawerFooter>
                <Button variant="secondary" className="w-full" data-testid="host-footer">
                  A footer button
                </Button>
              </DrawerFooter>
            )}
          </DrawerContent>
        </Drawer>
      )}
      {host === 'foreign' && <ForeignDialog>{inside}</ForeignDialog>}
      {host === 'none' && inside}
      {/* The toast widget's Toaster, mounted for it alone: the other widgets have no toast. */}
      {widgetName === 'toast' && <Toaster />}
    </main>
  );
  return nesting.get('region') === '1' ? (
    <div data-scenario="task" data-density="compact" data-testid="region">
      {page}
    </div>
  ) : (
    page
  );
}

// W2-19 to W2-23: the slice 3 fixtures (tests/e2e/overlays-slice3.spec.ts). Both take design and theme
// on <html> (operations and light by default) and keep the page's French.
// - ?fixture=toasts: each button fires one toast call on the page's one Toaster; ran counts the changes
//   still applied, sent counts the holds that ended without an undo.
// - ?fixture=dialogs: a Dialog in each size, a Sheet on each side (the left one a navigation sheet
//   with no description), a ConfirmDialog whose action can be refused, one whose children hold a long
//   address and a long name, one whose only child renders nothing (Δ-255), a Drawer with and without
//   snap points, and a Tooltip with a shortcut.
const slice3 = new URLSearchParams(location.search);
if (slice3.get('fixture') === 'toasts' || slice3.get('fixture') === 'dialogs') {
  // design-ok: a test fixture that shows both profiles (AGENTS.md rule 6).
  document.documentElement.dataset.design = slice3.get('design') === 'presentation' ? 'presentation' : 'operations';
  document.documentElement.dataset.theme = slice3.get('theme') === 'dark' ? 'dark' : 'light';
}

function Toasts() {
  const [ran, setRan] = useState(0);
  const [sent, setSent] = useState(0);
  return (
    <main className="grid min-h-svh content-start justify-items-start gap-4 p-4" data-testid="page">
      <h1 className="ud-h2 m-0">Notifications</h1>
      <div className="flex flex-wrap gap-2">
        <Button
          variant="secondary"
          data-testid="undo"
          onClick={() => {
            setRan((n) => n + 1);
            toast.undo('Commande archivée', () => setRan((n) => n - 1), { description: 'UD-1042' });
          }}
        >
          Archiver
        </Button>
        <Button
          variant="secondary"
          data-testid="undo-fail"
          onClick={() =>
            toast.undo('Commande déplacée', () => {
              throw new Error('refused');
            })
          }
        >
          Déplacer
        </Button>
        <Button variant="secondary" data-testid="success" onClick={() => toast.success('Lien copié')}>
          Copier le lien
        </Button>
        <Button variant="secondary" data-testid="error" onClick={() => toast.error("Impossible d'enregistrer", { description: 'Réessayez dans un instant.' })}>
          Enregistrer
        </Button>
        <Button
          variant="secondary"
          data-testid="hold"
          onClick={() => {
            setRan((n) => n + 1);
            toast.undo('Tâche terminée', () => setRan((n) => n - 1), { hold: true, onCommit: () => setSent((n) => n + 1) });
          }}
        >
          Cocher
        </Button>
        <Button
          variant="secondary"
          data-testid="many"
          onClick={() => {
            for (let i = 1; i <= 5; i += 1) toast.success(`Commande ${i} copiée`, { duration: Infinity });
          }}
        >
          Cinq
        </Button>
      </div>
      <Input data-testid="field" aria-label="Note" className="max-w-xs" />
      <p className="m-0">
        Changes <output data-testid="ran">{ran}</output>, sent <output data-testid="sent">{sent}</output>
      </p>
      <Dialog>
        <DialogTrigger render={<Button variant="outline" data-testid="open-dialog" />}>
            Partager
        </DialogTrigger>
        <DialogContent closeLabel="Fermer" data-testid="dialog">
          <DialogHeader>
            <DialogTitle>Partager la commande</DialogTitle>
            <DialogDescription>La page derrière est inerte : le toast s'affiche ici.</DialogDescription>
          </DialogHeader>
          <Button variant="secondary" data-testid="dialog-toast" onClick={() => toast.success('Lien copié', { description: 'UD-1042' })}>
            Copier le lien
          </Button>
          <Button
            variant="secondary"
            data-testid="dialog-three"
            onClick={() => {
              for (let i = 1; i <= 3; i += 1) toast.success(`Lien copié ${i}`, { duration: Infinity });
            }}
          >
            Trois
          </Button>
        </DialogContent>
      </Dialog>
      <Toaster />
    </main>
  );
}

/** A warning with nothing to say renders nothing, as a product's conditional one does (Δ-255). */
function NoWarning() {
  return null;
}

function Dialogs() {
  const [refuse, setRefuse] = useState(false);
  const [deleted, setDeleted] = useState(0);
  const [snap, setSnap] = useState<number | string | null>(0.5);
  return (
    <main className="grid min-h-[150svh] content-start justify-items-start gap-4 p-4" data-testid="page">
      <h1 className="ud-h2 m-0">Dialogues</h1>
      <div className="flex flex-wrap gap-2">
        {(['sm', 'md', 'lg'] as const).map((size) => (
          <Dialog key={size}>
            <DialogTrigger render={<Button variant="secondary" data-testid={`open-${size}`} />}>
                Dialog {size}
            </DialogTrigger>
            <DialogContent size={size} closeLabel="Fermer" data-testid={`dialog-${size}`}>
              <DialogHeader>
                <DialogTitle>Modifier la commande</DialogTitle>
                <DialogDescription>Taille {size}.</DialogDescription>
              </DialogHeader>
              <Input aria-label="Client" defaultValue="Brasserie du Lac" />
            </DialogContent>
          </Dialog>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {(['bottom', 'top', 'right'] as const).map((side) => (
          <Sheet key={side}>
            <SheetTrigger render={<Button variant="secondary" data-testid={`open-sheet-${side}`} />}>
                Sheet {side}
            </SheetTrigger>
            <SheetContent side={side} closeLabel="Fermer" data-testid={`sheet-${side}`}>
              <SheetHeader>
                <SheetTitle>Filtres</SheetTitle>
                <SheetDescription>Côté {side}.</SheetDescription>
              </SheetHeader>
            </SheetContent>
          </Sheet>
        ))}
        <Sheet>
          <SheetTrigger render={<Button variant="secondary" data-testid="open-sheet-nav" />}>
              Menu
          </SheetTrigger>
          <SheetContent side="left" closeLabel="Fermer" aria-describedby={undefined} data-testid="sheet-nav">
            <SheetHeader>
              <SheetTitle>UDesign</SheetTitle>
            </SheetHeader>
            <nav aria-label="Principale" className="grid gap-1">
              <a href="#jobs">Commandes</a>
              <a href="#floor">Atelier</a>
            </nav>
          </SheetContent>
        </Sheet>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <ConfirmDialog
          trigger={
            <Button variant="destructive" data-testid="open-confirm">
              Supprimer
            </Button>
          }
          title="Supprimer 3 commandes"
          description="Les commandes et leurs fichiers ne reviennent pas."
          onConfirm={() =>
            new Promise<void>((resolve, reject) =>
              setTimeout(() => {
                if (refuse) reject(new Error('Le serveur refuse la suppression.'));
                else {
                  setDeleted((n) => n + 1);
                  resolve();
                }
              }, 400),
            )
          }
        />
        <label className="inline-flex items-center gap-2">
          <Checkbox data-testid="refuse" checked={refuse} onCheckedChange={(value) => setRefuse(value === true)} />
          Le serveur refuse
        </label>
        <span>
          Supprimées <output data-testid="deleted">{deleted}</output>
        </span>
        <ConfirmDialog
          trigger={
            <Button variant="secondary" data-testid="open-confirm-long">
              Fermer la boutique
            </Button>
          }
          title="Fermer la boutique"
          description="Les commandes s'arrêtent."
          tone="neutral"
          onConfirm={() => undefined}
        >
          <p className="m-0 break-words">
            Le lien https://boutique.exemple.test/brasseriedulac/commandesdenoel2026fermeturedescommandesetdesepreuvesdeproduction ne
            mènera plus nulle part.
          </p>
          <ul className="m-0 grid list-none gap-1 p-0">
            <li className="truncate" data-testid="confirm-long-name">
              Épreuve finale approuvée, t-shirts de Noël de la Brasserie du Lac, devant, dos et manches.pdf
            </li>
          </ul>
        </ConfirmDialog>
        <ConfirmDialog
          trigger={
            <Button variant="secondary" data-testid="open-confirm-nothing">
              Archiver
            </Button>
          }
          title="Archiver la commande"
          description="Elle va dans la corbeille."
          tone="trash"
          onConfirm={() => undefined}
        >
          <NoWarning />
        </ConfirmDialog>
      </div>
      <div className="flex flex-wrap gap-2">
        <Drawer>
          <DrawerTrigger data-testid="open-drawer" render={<Button variant="secondary" />}>
            Signaler un problème
          </DrawerTrigger>
          <DrawerContent data-testid="drawer">
            <DrawerHeader>
              <DrawerTitle>Signaler un problème</DrawerTitle>
              <DrawerDescription>Le chef d'atelier le reçoit tout de suite.</DrawerDescription>
            </DrawerHeader>
            <Textarea aria-label="Détail" rows={3} data-testid="drawer-field" />
            <DrawerFooter>
              <DrawerClose data-testid="drawer-close">Annuler</DrawerClose>
            </DrawerFooter>
          </DrawerContent>
        </Drawer>
        <Drawer snapPoints={[0.5, 1]} snapPoint={snap} onSnapPointChange={setSnap}>
          <DrawerTrigger data-testid="open-drawer-snap" render={<Button variant="secondary" />}>
            Historique
          </DrawerTrigger>
          <DrawerContent data-testid="drawer-snap">
            <DrawerHeader>
              <DrawerTitle>Historique de la commande</DrawerTitle>
              <DrawerDescription>À mi-hauteur ; tirez vers le haut pour tout voir.</DrawerDescription>
            </DrawerHeader>
            <ul className="m-0 grid list-none gap-2 p-0">
              {Array.from({ length: 30 }, (_, i) => (
                <li key={i}>Étape {i + 1}</li>
              ))}
            </ul>
          </DrawerContent>
        </Drawer>
        <output data-testid="snap">{String(snap)}</output>
      </div>
      <Tooltip shortcut="mod+k">
        <TooltipTrigger render={<Button variant="outline" data-testid="tooltip-trigger" />}>
            Rechercher
        </TooltipTrigger>
        <TooltipContent data-testid="tooltip">Chercher une commande</TooltipContent>
      </Tooltip>
    </main>
  );
}

const fixtures: Record<string, React.ComponentType> = { choices: Choices, 'choice-rows': ChoiceRows, footer: Footer, 'choices-phone': ChoicesPhone, 'choice-dialog': ChoiceDialog, galleries: Galleries, 'gallery-covered': CoveredGallery, specs: Specs, 'overlay-nesting': OverlayNesting, toasts: Toasts, dialogs: Dialogs };
const Fixture = fixtures[new URLSearchParams(location.search).get('fixture') ?? ''] ?? (() => <p>Unknown fixture</p>);

// Render once the local fonts have loaded, so every measurement is taken in Geist.
fontsLoaded().then(() =>
  ReactDOM.createRoot(document.getElementById('root')!).render(
    <React.StrictMode>
      <Fixture />
    </React.StrictMode>,
  ),
);
