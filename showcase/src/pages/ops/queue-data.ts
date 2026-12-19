// Sample data for the job queue and the project record (ECH-527). A fictional decoration shop:
// no real client, person, price list or date. "Today" is fixed so overdue jobs stay overdue.
import type { UDesignTone } from '@/components/ui/badge';

export const TODAY = '2026-12-11';
/** The person signed in: activity entries written by this screen are signed with this name. */
export const ME = 'Maya';

export type StatusId = 'draft' | 'quote-sent' | 'waiting-payment' | 'blanks-ordered' | 'in-production' | 'ready' | 'picked-up';
export type Method = 'Embroidery' | 'DTF' | 'Patch';
export type PaymentId = 'not-invoiced' | 'payment-due' | 'deposit-due' | 'deposit-received' | 'paid';

export const STATUS_ORDER: StatusId[] = ['draft', 'quote-sent', 'waiting-payment', 'blanks-ordered', 'in-production', 'ready', 'picked-up'];

// The word carries the status; the tone only reinforces it (ban 11). One tone per stage that moves:
// Blanks ordered waits on a supplier, as Quote sent waits on a client, so both are info; only In
// production is progress, so the queue no longer draws two purple statuses side by side (v5.2.0).
export const STATUS: Record<StatusId, { label: string; tone: UDesignTone }> = {
  draft: { label: 'Draft quote', tone: 'neutral' },
  'quote-sent': { label: 'Quote sent', tone: 'info' },
  'waiting-payment': { label: 'Waiting on payment', tone: 'warning' },
  'blanks-ordered': { label: 'Blanks ordered', tone: 'info' },
  'in-production': { label: 'In production', tone: 'progress' },
  ready: { label: 'Ready for pickup', tone: 'success' },
  'picked-up': { label: 'Picked up', tone: 'neutral' },
};

export const PAYMENT: Record<PaymentId, string> = {
  'not-invoiced': 'Not invoiced yet',
  'payment-due': 'Full payment due',
  'deposit-due': '50% deposit due',
  'deposit-received': '50% deposit received',
  paid: 'Paid in full',
};

export type Line = { garment: string; decoration: string; method: Method; sizes: [string, number][]; unitPrice: number };
export type Activity = { who: string; text: string; when: string };
export type FileRef = { name: string; kind: string; size: string };

export type Job = {
  code: string;
  title: string;
  client: string;
  contact: string;
  due: string;
  status: StatusId;
  assignee: string;
  payment: PaymentId;
  lines: Line[];
  notes: string;
  activity: Activity[];
  files: FileRef[];
};

const S = (s: number, m: number, l: number, xl: number): [string, number][] => [['S', s], ['M', m], ['L', l], ['XL', xl]];
const ONE = (n: number): [string, number][] => [['One size', n]];

type Seed = Omit<Job, 'activity' | 'files' | 'notes'> & { notes?: string; slug: string };

const seeds: Seed[] = [
  { code: 'J-2418', slug: 'atelier-montreal', title: '48 embroidered hoodies, left chest', client: 'Atelier Montréal', contact: 'Élise', due: '2026-12-18', status: 'blanks-ordered', assignee: 'Théo', payment: 'deposit-received',
    lines: [{ garment: 'Heavyweight hoodie, black', decoration: 'Logo, left chest', method: 'Embroidery', sizes: S(6, 14, 16, 12), unitPrice: 38.5 }],
    notes: 'Thread match to the client\'s gold, not our stock gold. Proof v2 approved.' },
  { code: 'J-2419', slug: 'studio-quebec', title: '120 DTF tees, full back', client: 'Studio Québec', contact: 'Hugo', due: '2026-12-15', status: 'in-production', assignee: 'Rosalie', payment: 'paid',
    lines: [{ garment: 'Cotton tee, natural', decoration: 'Full back print', method: 'DTF', sizes: S(20, 40, 40, 20), unitPrice: 14.75 }] },
  { code: 'J-2421', slug: 'northline', title: '36 structured caps, front patch', client: 'Northline Co.', contact: 'Priya', due: '2026-12-22', status: 'waiting-payment', assignee: 'Samuel', payment: 'deposit-due',
    lines: [{ garment: 'Structured cap, navy', decoration: 'Woven patch, front', method: 'Patch', sizes: ONE(36), unitPrice: 29 }] },
  { code: 'J-2422', slug: 'lakeview-dental', title: '24 scrub tops, embroidered logo', client: 'Lakeview Dental', contact: 'Nadia', due: '2027-01-08', status: 'quote-sent', assignee: 'Maya', payment: 'not-invoiced',
    lines: [{ garment: 'Scrub top, teal', decoration: 'Logo, left chest', method: 'Embroidery', sizes: S(6, 8, 6, 4), unitPrice: 26 }] },
  { code: 'J-2423', slug: 'cantons-hockey', title: '60 team hoodies, crest and numbers', client: 'Cantons Hockey Club', contact: 'Marc', due: '2026-12-09', status: 'in-production', assignee: 'Théo', payment: 'paid',
    lines: [
      { garment: 'Team hoodie, red', decoration: 'Crest, front', method: 'Embroidery', sizes: S(10, 20, 20, 10), unitPrice: 42 },
      { garment: 'Team hoodie, red', decoration: 'Numbers, back', method: 'DTF', sizes: S(10, 20, 20, 10), unitPrice: 6 },
    ] },
  { code: 'J-2424', slug: 'eastside-climbing', title: '80 DTF tank tops, front and back', client: 'Eastside Climbing', contact: 'Jo', due: '2026-12-12', status: 'ready', assignee: 'Rosalie', payment: 'paid',
    lines: [{ garment: 'Tank top, heather grey', decoration: 'Front and back print', method: 'DTF', sizes: S(16, 28, 24, 12), unitPrice: 16.5 }] },
  { code: 'J-2425', slug: 'maple-ridge', title: '150 gym tees, chest print', client: 'Maple Ridge School', contact: 'Claire', due: '2027-01-15', status: 'waiting-payment', assignee: 'Samuel', payment: 'deposit-due',
    lines: [{ garment: 'Cotton tee, forest', decoration: 'Crest, chest', method: 'DTF', sizes: S(40, 50, 40, 20), unitPrice: 11.5 }] },
  { code: 'J-2426', slug: 'granite-works', title: '30 work jackets, embroidered name', client: 'Granite Works', contact: 'Luc', due: '2026-12-19', status: 'blanks-ordered', assignee: 'Théo', payment: 'deposit-received',
    lines: [{ garment: 'Insulated work jacket', decoration: 'Name, right chest', method: 'Embroidery', sizes: S(4, 10, 10, 6), unitPrice: 64 }] },
  { code: 'J-2427', slug: 'harbour-rowing', title: '40 beanies, woven patch', client: 'Harbour Rowing Club', contact: 'Ines', due: '2027-01-20', status: 'draft', assignee: 'Maya', payment: 'not-invoiced',
    lines: [{ garment: 'Cuffed beanie, cream', decoration: 'Woven patch, cuff', method: 'Patch', sizes: ONE(40), unitPrice: 19.5 }] },
  { code: 'J-2428', slug: 'atelier-montreal', title: '12 polos, embroidered left chest', client: 'Atelier Montréal', contact: 'Élise', due: '2026-12-10', status: 'waiting-payment', assignee: 'Samuel', payment: 'payment-due',
    lines: [{ garment: 'Piqué polo, white', decoration: 'Logo, left chest', method: 'Embroidery', sizes: S(2, 4, 4, 2), unitPrice: 34 }] },
  { code: 'J-2429', slug: 'studio-quebec', title: 'DTF transfers, 6 gang sheets', client: 'Studio Québec', contact: 'Hugo', due: '2026-12-16', status: 'in-production', assignee: 'Rosalie', payment: 'paid',
    lines: [{ garment: 'Gang sheet, 22 by 60 in', decoration: 'Transfers only', method: 'DTF', sizes: ONE(6), unitPrice: 45 }] },
  { code: 'J-2430', slug: 'northline', title: '18 fleece vests, embroidered back', client: 'Northline Co.', contact: 'Priya', due: '2027-01-06', status: 'quote-sent', assignee: 'Théo', payment: 'not-invoiced',
    lines: [{ garment: 'Fleece vest, charcoal', decoration: 'Wordmark, upper back', method: 'Embroidery', sizes: S(3, 6, 6, 3), unitPrice: 52 }] },
  { code: 'J-2431', slug: 'boreal-cafe', title: 'Staff kit: tees, caps and aprons', client: 'Boréal Café', contact: 'Sofia', due: '2027-01-13', status: 'draft', assignee: 'Maya', payment: 'not-invoiced',
    lines: [
      { garment: 'Cotton tee, black', decoration: 'Logo, chest', method: 'DTF', sizes: S(3, 5, 5, 3), unitPrice: 15 },
      { garment: 'Unstructured cap, black', decoration: 'Logo, front', method: 'Embroidery', sizes: ONE(16), unitPrice: 24 },
      { garment: 'Bib apron, canvas', decoration: 'Logo, chest', method: 'Embroidery', sizes: ONE(8), unitPrice: 26 },
    ],
    notes: 'Sofia wants the cap logo smaller than the tee logo. Aprons ship with the tees, no split delivery.' },
  { code: 'J-2432', slug: 'eastside-climbing', title: '50 crewnecks, embroidered sleeve', client: 'Eastside Climbing', contact: 'Jo', due: '2026-12-11', status: 'ready', assignee: 'Samuel', payment: 'paid',
    lines: [{ garment: 'Crewneck, oatmeal', decoration: 'Wordmark, left sleeve', method: 'Embroidery', sizes: S(10, 16, 16, 8), unitPrice: 33 }] },
  { code: 'J-2412', slug: 'maple-ridge', title: '90 staff tees, chest print', client: 'Maple Ridge School', contact: 'Claire', due: '2026-12-05', status: 'picked-up', assignee: 'Rosalie', payment: 'paid',
    lines: [{ garment: 'Cotton tee, white', decoration: 'Crest, chest', method: 'DTF', sizes: S(20, 30, 30, 10), unitPrice: 11 }] },
  { code: 'J-2415', slug: 'granite-works', title: '24 caps, front patch', client: 'Granite Works', contact: 'Luc', due: '2026-12-08', status: 'picked-up', assignee: 'Samuel', payment: 'paid',
    lines: [{ garment: 'Trucker cap, black', decoration: 'Leather patch, front', method: 'Patch', sizes: ONE(24), unitPrice: 27 }] },
];

export const quantity = (job: Job) => job.lines.reduce((sum, line) => sum + line.sizes.reduce((n, [, q]) => n + q, 0), 0);
export const lineQuantity = (line: Line) => line.sizes.reduce((n, [, q]) => n + q, 0);
export const total = (job: Job) => job.lines.reduce((sum, line) => sum + lineQuantity(line) * line.unitPrice, 0);
export const methods = (job: Job): Method[] => Array.from(new Set(job.lines.map((line) => line.method)));

/** The sizes of a job: one run when every line is the same garment, else one run per garment. */
export function sizeRun(job: Job) {
  const run = (sizes: [string, number][]) => sizes.map(([size, q]) => `${size} ${q}`).join(', ');
  const garments = new Set(job.lines.map((line) => line.garment));
  if (garments.size === 1) return run(job.lines[0].sizes);
  return job.lines.map((line) => `${line.garment.split(',')[0]}: ${run(line.sizes)}`).join('; ');
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export function shortDate(iso: string) {
  const [, m, d] = iso.split('-').map(Number);
  return `${MONTHS[m - 1]} ${d}`;
}
const daysBefore = (iso: string, days: number) => {
  const date = new Date(`${iso}T12:00:00`);
  date.setDate(date.getDate() - days);
  return date.toISOString().slice(0, 10);
};

/** Overdue: past its due date and not yet handed over. */
export const isOverdue = (job: Job) => job.due < TODAY && job.status !== 'ready' && job.status !== 'picked-up';
export const isOpen = (job: Job) => job.status !== 'picked-up';

export const money = new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD' });

/** What holds the job, in words. */
export function nextStep(job: Job) {
  switch (job.status) {
    case 'draft': return `Send the quote to ${job.contact}`;
    case 'quote-sent': return `Waiting on ${job.contact} to approve the quote`;
    case 'waiting-payment': return total(job) >= 1000 ? 'Waiting on the 50% deposit' : 'Waiting on full payment';
    case 'blanks-ordered': return 'Start production once the blanks are in';
    case 'in-production': return 'Decoration underway, then pack the order';
    case 'ready': return `Waiting on ${job.contact} to pick up`;
    case 'picked-up': return 'Nothing left to do';
  }
}

/** The one action that moves the job forward: the accent of its panel. */
export type NextAction = { label: string; to: StatusId; activity: string; payment?: PaymentId };
export function nextAction(job: Job): NextAction | null {
  switch (job.status) {
    case 'draft': return { label: 'Send quote', to: 'quote-sent', activity: `sent the quote to ${job.contact}` };
    case 'quote-sent': return { label: 'Record approval', to: 'waiting-payment', activity: `recorded ${job.contact}'s approval`, payment: total(job) >= 1000 ? 'deposit-due' : 'payment-due' };
    case 'waiting-payment': return { label: 'Record payment', to: 'blanks-ordered', activity: 'recorded the payment and ordered the blanks', payment: total(job) >= 1000 ? 'deposit-received' : 'paid' };
    case 'blanks-ordered': return { label: 'Start production', to: 'in-production', activity: 'started production' };
    case 'in-production': return { label: 'Mark ready for pickup', to: 'ready', activity: 'marked the order ready for pickup' };
    case 'ready': return { label: 'Mark picked up', to: 'picked-up', activity: `handed the order to ${job.contact}` };
    case 'picked-up': return null;
  }
}

// The history a job carries, built from how far it has come.
function history(seed: Seed): Activity[] {
  const reached = STATUS_ORDER.indexOf(seed.status);
  // Sixteen days before it is due, or earlier, so no step lies after today.
  const fromDue = daysBefore(seed.due, 16);
  const fromToday = daysBefore(TODAY, reached * 2 + 2);
  const start = fromDue < fromToday ? fromDue : fromToday;
  const at = (days: number, time: string) => `${shortDate(daysBefore(start, -days))}, ${time}`;
  const steps: Activity[] = [{ who: seed.assignee, text: 'created the job from the request form', when: at(0, '09:12') }];
  if (reached >= 1) steps.push({ who: seed.assignee, text: `sent the quote to ${seed.contact}`, when: at(1, '14:40') });
  if (reached >= 2) steps.push({ who: seed.contact, text: 'approved the quote and the proof', when: at(2, '08:05') });
  if (reached >= 3) steps.push({ who: seed.assignee, text: 'recorded the payment and ordered the blanks', when: at(3, '16:22') });
  if (reached >= 4) steps.push({ who: seed.assignee, text: 'started production', when: at(6, '07:30') });
  if (reached >= 5) steps.push({ who: seed.assignee, text: 'marked the order ready for pickup', when: at(9, '15:10') });
  if (reached >= 6) steps.push({ who: seed.assignee, text: `handed the order to ${seed.contact}`, when: at(10, '11:45') });
  return steps.reverse();
}

const initialJobs: Job[] = seeds.map(({ slug, notes = '', ...seed }) => ({
  ...seed,
  notes,
  activity: history({ slug, notes, ...seed }),
  files: [
    { name: `${slug}-logo.ai`, kind: 'Artwork', size: '1.2 MB' },
    { name: `${seed.code}-proof-v2.pdf`, kind: 'Proof', size: '340 KB' },
    ...(seed.lines.some((line) => line.method === 'Embroidery') ? [{ name: `${seed.code}-stitch.dst`, kind: 'Stitch file', size: '86 KB' }] : []),
  ],
}));

// ---------------------------------------------------------------------------
// Showcase glue. Both pages read and write one list, so a job started on the
// queue shows as started on its record, and the record opens the job the
// queue last opened.
let jobs = initialJobs;
export const getJobs = () => jobs;
export function saveJob(next: Job) {
  jobs = jobs.map((job) => (job.code === next.code ? next : job));
}
// Wave 2 slice 3 (W2-24): an archive takes a job off every list and puts it back on undo, where it
// was; a delete, confirmed first, takes it off for good (D-77, D-81, proposed).
export function removeJob(code: string): { job: Job; index: number } | null {
  const index = jobs.findIndex((job) => job.code === code);
  if (index < 0) return null;
  const job = jobs[index];
  jobs = jobs.filter((item) => item.code !== code);
  return { job, index };
}
export function restoreJob(job: Job, index: number) {
  if (jobs.some((item) => item.code === job.code)) return;
  jobs = [...jobs.slice(0, index), job, ...jobs.slice(index)];
}

// The record opens the job the queue last opened, J-2431 (a draft quote) until then. Kept in the
// session too, for a device frame, where switching page reloads the frame.
const RECORD_KEY = 'oq-record';
let recordCode: string | null = null;
export function getRecordCode() {
  if (recordCode) return recordCode;
  try {
    return window.sessionStorage.getItem(RECORD_KEY) ?? 'J-2431';
  } catch {
    return 'J-2431';
  }
}

export type ViewId = 'queue' | 'production' | 'waiting' | 'done' | 'clients' | 'supplies' | 'quotes' | 'invoices';
// The view a link from the record asked for. Read on mount, cleared after, so a
// Strict Mode double render reads the same value twice.
let pendingView: ViewId | null = null;
export const getPendingView = () => pendingView;
export const clearPendingView = () => { pendingView = null; };

/**
 * Switches the showcase's Page select, the one router this preview has. In a device or compare
 * frame (?embed=1) there is no select: the frame reloads on the other page instead. A product
 * replaces this with its router's navigation (ban 17). Returns false where neither exists.
 */
function goToShowcasePage(page: 'ops-queue' | 'ops-record' | OpsPageId) {
  const select = document.querySelector<HTMLOptionElement>(`select option[value="${page}"]`)?.closest('select');
  const setValue = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value')?.set;
  if (select && setValue) {
    setValue.call(select, page);
    select.dispatchEvent(new Event('change', { bubbles: true }));
    return true;
  }
  const url = new URL(window.location.href);
  if (url.searchParams.get('embed') !== '1') return false;
  url.searchParams.set('page', page);
  window.location.assign(url);
  return true;
}

export function openRecord(code: string) {
  recordCode = code;
  try {
    window.sessionStorage.setItem(RECORD_KEY, code);
  } catch {
    // No session storage: the record opens on its default job after a reload.
  }
  return goToShowcasePage('ops-record');
}

export function openQueue(view: ViewId = 'queue') {
  pendingView = view;
  return goToShowcasePage('ops-queue');
}

/** Wave 5 (W5-01): the board and the cost tables are pages of their own, opened from the nav. */
export type OpsPageId = 'ops-board' | 'ops-costs';
export function openOpsPage(page: OpsPageId) {
  return goToShowcasePage(page);
}
