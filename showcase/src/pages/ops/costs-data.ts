// The cost tables' sample data (wave 5 slice 4, W5-23, Δ-237): job J-2431's cost lines, page glue,
// not the component. Placeholder lines and suppliers, no real company. One line is on the deposit
// invoice and locked; the fake server refuses a unit cost change on the digitizing line, which it
// says was invoiced after the page opened (the refusal path, after FAKE_DELAY).

import { createLocalViewStore, type SavedView } from '@/components/ui/saved-views-core';

export type CostLine = {
  id: string;
  line: string;
  method: string | null;
  supplier: string | null;
  qty: number | null;
  unit: number | null;
  billable: boolean;
  /** The invoice the line is on: it is locked. */
  invoice?: string;
};

export const COST_JOB = { code: 'J-2431', title: 'Staff kit: tees, caps and aprons', client: 'Boréal Café' };

export const METHODS = [
  { value: 'garment', label: 'Garment' },
  { value: 'dtf', label: 'DTF' },
  { value: 'embroidery', label: 'Embroidery' },
  { value: 'setup', label: 'Setup' },
  { value: 'packing', label: 'Packing' },
];

export const SUPPLIERS = [
  { value: 'in-house', label: 'In house' },
  { value: 'wholesaler', label: 'Blank wholesaler' },
  { value: 'digitizer', label: 'Digitizer' },
  { value: 'freight', label: 'Freight' },
];

export const COST_LINES: CostLine[] = [
  { id: 'tees', line: 'Tees, unisex, black', method: 'garment', supplier: 'wholesaler', qty: 24, unit: 6.4, billable: true },
  { id: 'dtf-chest', line: 'DTF transfer, left chest', method: 'dtf', supplier: 'in-house', qty: 24, unit: 1.85, billable: true },
  { id: 'dtf-back', line: 'DTF transfer, full back', method: 'dtf', supplier: 'in-house', qty: 24, unit: 4.2, billable: true },
  { id: 'caps', line: 'Caps, structured, sand', method: 'garment', supplier: 'wholesaler', qty: 18, unit: 7.95, billable: true },
  { id: 'cap-front', line: 'Embroidery, cap front', method: 'embroidery', supplier: 'in-house', qty: 18, unit: 3.1, billable: true },
  { id: 'digitizing', line: 'Digitizing, cap logo', method: 'embroidery', supplier: 'digitizer', qty: 1, unit: 45, billable: true },
  { id: 'aprons', line: 'Aprons, canvas, natural', method: 'garment', supplier: 'wholesaler', qty: 12, unit: 11.5, billable: true },
  { id: 'apron-chest', line: 'Embroidery, apron chest', method: 'embroidery', supplier: 'in-house', qty: 12, unit: 3.6, billable: true },
  { id: 'setup', line: 'Setup and proof', method: 'setup', supplier: 'in-house', qty: 1, unit: 35, billable: true, invoice: 'F-1042' },
  { id: 'packing', line: 'Packing and labels', method: 'packing', supplier: 'in-house', qty: 54, unit: 0.4, billable: false },
];

/** The line the fake server refuses a unit cost change on, and why. */
export const REFUSED = { id: 'digitizing', column: 'unit', reason: 'Digitizing was invoiced on F-1043 after this page opened. Change it on a credit note.' };

/** The columns Display can hide, in the grid's order. The line always shows: it names the row. */
export const COST_COLUMNS = [
  { value: 'method', label: 'Method' },
  { value: 'supplier', label: 'Supplier' },
  { value: 'qty', label: 'Qty' },
  { value: 'unit', label: 'Unit cost' },
  { value: 'total', label: 'Total' },
  { value: 'billable', label: 'Billable' },
] as const;

export const COST_BUILT_IN: SavedView[] = [{ id: 'all', name: 'All lines', scope: 'built-in', state: { filters: [] } }];

export const costViewStore = createLocalViewStore('udesign-showcase:ops-costs:views');

/** A view's columns as the grid's visibility: every column the view leaves out is false. */
export const costColumnVisibility = (columns: readonly string[] | undefined): Record<string, boolean> =>
  Object.fromEntries(COST_COLUMNS.map((column) => [column.value, !columns || columns.includes(column.value)]));
