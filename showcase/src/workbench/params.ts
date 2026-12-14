import { findComponent } from './index';

/**
 * Where the matrix sits (roadmap 4.1, the Surface axis). Under B2 a card brings its own ladder;
 * under A, the pick, the second ladder is the work panel's: `panel` draws the matrix inside
 * stand-ins for AppShell's toolbar and panes, with their data-slot and background, so a
 * proposal's panel rules apply as they do on a screen.
 */
export type Surface = 'page' | 'card' | 'muted' | 'sunken' | 'panel';
export const SURFACES: readonly Surface[] = ['page', 'card', 'muted', 'sunken', 'panel'];

/** The Surface control's words for each surface. */
export const SURFACE_LABEL: Record<Surface, string> = {
  page: 'Page',
  card: 'Card',
  muted: 'Muted',
  sunken: 'Sunken',
  panel: 'Work panel',
};

/**
 * The app-wide density (D-70, wave 1 plan 3.2 and 3.3): the showcase toolbar's Density control, the
 * address key density=, and on the workbench the specimen region's data-density. "default" leaves
 * the attribute off; compact sets it. "comfortable" is gone, and so is "none", which was the default
 * under another name, and "floor" (Kaleb, 2026-12-12: "Yep remove floor"; Δ-142): density=floor in
 * an old address reads as the default.
 */
export type Density = 'default' | 'compact';
export const DENSITIES: readonly Density[] = ['default', 'compact'];

/** The workbench's part of the address, beside the showcase's own keys. */
export interface WorkbenchView {
  /** ?component=<name> */
  component: string;
  /** quadrants=1: the four profile and theme pairs side by side. */
  quadrants: boolean;
  /** surface=card|muted|sunken|panel (page is the default). */
  surface: Surface;
  /** density=compact (default leaves it out). */
  density: Density;
  /** measure=1: each cell prints its rendered width and height. */
  measure: boolean;
  /** <block axis>=<value>: one block only (size=compact). Empty: every block. */
  block: string;
}

const oneOf = <T extends string>(value: unknown, allowed: readonly T[]): T | null =>
  allowed.includes(value as T) ? (value as T) : null;

/** The block axis of a component (its second axis), if it has one. */
export const blockAxisOf = (component: string) => findComponent(component)?.axes[1];

export function readWorkbench(params: URLSearchParams): WorkbenchView | null {
  const spec = findComponent(params.get('component'));
  if (!spec) return null;
  const axis = spec.axes[1];
  const block = axis ? params.get(axis.name) : null;
  return {
    component: spec.name,
    quadrants: params.get('quadrants') === '1',
    surface: oneOf(params.get('surface'), SURFACES) ?? 'page',
    density: oneOf(params.get('density'), DENSITIES) ?? 'default',
    measure: params.get('measure') === '1',
    block: axis && block && axis.values.includes(block) ? block : '',
  };
}

/** Checks a view posted into a frame; null when it names no known component. */
export function validWorkbench(value: unknown): WorkbenchView | null {
  if (!value || typeof value !== 'object') return null;
  const view = value as Partial<WorkbenchView>;
  const spec = findComponent(view.component);
  if (!spec) return null;
  const axis = spec.axes[1];
  return {
    component: spec.name,
    quadrants: view.quadrants === true,
    surface: oneOf(view.surface, SURFACES) ?? 'page',
    density: oneOf(view.density, DENSITIES) ?? 'default',
    measure: view.measure === true,
    block: axis && typeof view.block === 'string' && axis.values.includes(view.block) ? view.block : '',
  };
}

/** The address keys, defaults left out, so ?component=button stays short. */
export function workbenchQuery(view: WorkbenchView | null): string[] {
  if (!view) return [];
  const axis = blockAxisOf(view.component);
  return [
    `component=${view.component}`,
    ...(view.quadrants ? ['quadrants=1'] : []),
    ...(view.surface !== 'page' ? [`surface=${view.surface}`] : []),
    ...(view.density !== 'default' ? [`density=${view.density}`] : []),
    ...(view.measure ? ['measure=1'] : []),
    ...(axis && view.block ? [`${axis.name}=${view.block}`] : []),
  ];
}

export const defaultWorkbench = (component: string): WorkbenchView => ({
  component,
  quadrants: false,
  surface: 'page',
  density: 'default',
  measure: false,
  block: '',
});
