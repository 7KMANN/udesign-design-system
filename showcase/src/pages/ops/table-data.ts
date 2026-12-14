// Sample data for the "Table and density" page (ECH-527). A custom apparel
// decoration shop's production table. Every business here is fictional, as in
// the other showcase fixtures; no real client, person or order.

import type { UDesignTone } from '@/components/ui/badge';

export type StatusKey = 'waiting' | 'ready' | 'production' | 'hold' | 'done';
export type Method = 'Embroidery' | 'DTF' | 'Patches';

export interface Job {
  /** The job code, set in the data font. */
  code: string;
  client: string;
  garment: string;
  method: Method;
  qty: number;
  /** Unit price in cents, so totals add up exactly. */
  unit: number;
  /** Due date, ISO (YYYY-MM-DD). */
  due: string;
  status: StatusKey;
  /** The machine or station the job is assigned to, if any. */
  station?: string;
}

export const STATUSES: { key: StatusKey; label: string; tone: UDesignTone }[] = [
  { key: 'waiting', label: 'Waiting', tone: 'neutral' },
  { key: 'ready', label: 'Ready to run', tone: 'info' },
  { key: 'production', label: 'In production', tone: 'progress' },
  { key: 'hold', label: 'On hold', tone: 'warning' },
  { key: 'done', label: 'Done', tone: 'success' },
];

export const METHODS: Method[] = ['Embroidery', 'DTF', 'Patches'];

export const STATIONS = ['Embroidery 1', 'Embroidery 2', 'Heat press 1', 'Heat press 2', 'DTF printer'];

/** The shop's "today" for the sample, so due dates read the same on any day. */
export const TODAY = '2026-12-11';

export const JOBS: Job[] = [
  { code: 'UD-2041', client: 'Atelier Montréal', garment: 'Hoodie, forest green', method: 'Embroidery', qty: 60, unit: 4200, due: '2026-12-10', status: 'production', station: 'Embroidery 1' },
  { code: 'UD-2042', client: 'Studio Québec', garment: 'Tee, natural', method: 'DTF', qty: 120, unit: 1450, due: '2026-12-12', status: 'production', station: 'Heat press 2' },
  { code: 'UD-2043', client: 'Northline Co.', garment: 'Trucker cap, khaki', method: 'Patches', qty: 48, unit: 2750, due: '2026-12-15', status: 'ready' },
  { code: 'UD-2044', client: 'Club exemple', garment: 'Polo, navy', method: 'Embroidery', qty: 36, unit: 3400, due: '2026-12-16', status: 'waiting' },
  { code: 'UD-2045', client: 'École exemple', garment: 'Crewneck, heather', method: 'DTF', qty: 85, unit: 2600, due: '2026-12-18', status: 'ready' },
  { code: 'UD-2046', client: 'Ligue exemple', garment: 'Beanie, black', method: 'Embroidery', qty: 72, unit: 1900, due: '2026-12-19', status: 'waiting' },
  { code: 'UD-2047', client: 'Northline Co.', garment: 'Hoodie, forest green', method: 'DTF', qty: 60, unit: 3850, due: '2026-12-11', status: 'production', station: 'Heat press 2' },
  { code: 'UD-2048', client: 'Atelier Montréal', garment: 'Apron, black', method: 'DTF', qty: 24, unit: 2200, due: '2026-12-14', status: 'ready' },
  { code: 'UD-2049', client: 'Café exemple', garment: 'Tee, black', method: 'DTF', qty: 40, unit: 1450, due: '2026-12-09', status: 'hold' },
  { code: 'UD-2050', client: 'Studio Québec', garment: 'Zip hoodie, oatmeal', method: 'Embroidery', qty: 18, unit: 5600, due: '2026-12-17', status: 'waiting' },
  { code: 'UD-2051', client: 'Club exemple', garment: 'Dad cap, stone', method: 'Embroidery', qty: 50, unit: 2400, due: '2026-12-12', status: 'production', station: 'Embroidery 2' },
  { code: 'UD-2052', client: 'Northline Co.', garment: 'Work jacket, black', method: 'Patches', qty: 30, unit: 6800, due: '2026-12-22', status: 'waiting' },
  { code: 'UD-2053', client: 'École exemple', garment: 'Tee, white', method: 'DTF', qty: 240, unit: 1250, due: '2026-12-16', status: 'ready' },
  { code: 'UD-2054', client: 'Ligue exemple', garment: 'Jersey, red', method: 'DTF', qty: 96, unit: 2900, due: '2026-12-13', status: 'production', station: 'DTF printer' },
  { code: 'UD-2055', client: 'Café exemple', garment: 'Apron, natural', method: 'Embroidery', qty: 12, unit: 3100, due: '2026-12-15', status: 'hold' },
  { code: 'UD-2056', client: 'Atelier Montréal', garment: 'Long sleeve, white', method: 'DTF', qty: 64, unit: 1900, due: '2026-12-08', status: 'done' },
  { code: 'UD-2057', client: 'Studio Québec', garment: 'Tote, natural', method: 'DTF', qty: 150, unit: 950, due: '2026-12-10', status: 'done' },
  { code: 'UD-2058', client: 'Club exemple', garment: 'Trucker cap, black', method: 'Patches', qty: 48, unit: 2750, due: '2026-12-18', status: 'ready' },
  { code: 'UD-2059', client: 'Northline Co.', garment: 'Beanie, forest green', method: 'Patches', qty: 60, unit: 2300, due: '2026-12-19', status: 'waiting' },
  { code: 'UD-2060', client: 'École exemple', garment: 'Hoodie, navy', method: 'Embroidery', qty: 45, unit: 4400, due: '2026-12-20', status: 'waiting' },
  { code: 'UD-2061', client: 'Ligue exemple', garment: 'Snapback, red', method: 'Embroidery', qty: 36, unit: 2650, due: '2026-12-14', status: 'production', station: 'Embroidery 1' },
  { code: 'UD-2062', client: 'Café exemple', garment: 'Polo, black', method: 'Embroidery', qty: 14, unit: 3600, due: '2026-12-21', status: 'waiting' },
  { code: 'UD-2063', client: 'Atelier Montréal', garment: 'Crewneck, oatmeal', method: 'Embroidery', qty: 30, unit: 4100, due: '2026-12-17', status: 'ready' },
  { code: 'UD-2064', client: 'Studio Québec', garment: 'Tee, heather', method: 'DTF', qty: 80, unit: 1500, due: '2026-12-09', status: 'done' },
  { code: 'UD-2065', client: 'Club exemple', garment: 'Quarter zip, navy', method: 'Embroidery', qty: 22, unit: 5200, due: '2026-12-23', status: 'waiting' },
  { code: 'UD-2066', client: 'Northline Co.', garment: 'Vest, black', method: 'Patches', qty: 26, unit: 4900, due: '2026-12-12', status: 'hold' },
  { code: 'UD-2067', client: 'Ligue exemple', garment: 'Shorts, black', method: 'DTF', qty: 96, unit: 1800, due: '2026-12-15', status: 'ready' },
  { code: 'UD-2068', client: 'École exemple', garment: 'Bucket hat, khaki', method: 'Embroidery', qty: 40, unit: 2500, due: '2026-12-22', status: 'waiting' },
  { code: 'UD-2069', client: 'Café exemple', garment: 'Tote, black', method: 'DTF', qty: 60, unit: 1100, due: '2026-12-11', status: 'production', station: 'Heat press 1' },
  { code: 'UD-2070', client: 'Atelier Montréal', garment: 'Dad cap, navy', method: 'Patches', qty: 36, unit: 2600, due: '2026-12-10', status: 'done' },
];

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "Dec 14", the same on every machine and in every time zone. */
export function formatDue(iso: string): string {
  const [, month, day] = iso.split('-').map(Number);
  return `${MONTHS[month - 1]} ${day}`;
}

const money = new Intl.NumberFormat('en-CA', { style: 'currency', currency: 'CAD', minimumFractionDigits: 2 });

/** Cents to "$1,740.00". Prices exclude taxes. */
export function formatMoney(cents: number): string {
  return money.format(cents / 100);
}

export const formatCount = (n: number) => new Intl.NumberFormat('en-CA').format(n);

export const totalOf = (job: Job) => job.qty * job.unit;

/** Late: due before today and not done yet. */
export const isLate = (job: Job) => job.status !== 'done' && job.due < TODAY;

/**
 * A long production run for the virtual rows (W3-13, D-89): n jobs from a seeded generator, so the
 * same seed gives the same rows on every load and in every test. It reuses the clients, garments,
 * methods, stations and statuses of JOBS above, so no new business appears; codes continue from
 * UD-2071. makeJobs(n) with n at or under JOBS.length returns the first n of JOBS unchanged.
 */
export function makeJobs(n: number, seed = 1): Job[] {
  if (n <= JOBS.length) return JOBS.slice(0, Math.max(0, n));
  // mulberry32: a small seeded generator, enough for sample rows.
  let state = seed >>> 0;
  const random = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const pick = <T,>(list: readonly T[]) => list[Math.floor(random() * list.length)];
  const clients = [...new Set(JOBS.map((job) => job.client))];
  const garments = [...new Set(JOBS.map((job) => job.garment))];
  const start = Date.UTC(2026, 11, 1);
  const jobs = [...JOBS];
  for (let index = JOBS.length; index < n; index += 1) {
    const status = pick(STATUSES).key;
    const due = new Date(start + Math.floor(random() * 60) * 86_400_000).toISOString().slice(0, 10);
    jobs.push({
      code: `UD-${2041 + index}`,
      client: pick(clients),
      garment: pick(garments),
      method: pick(METHODS),
      qty: 12 + Math.floor(random() * 240),
      unit: 900 + Math.floor(random() * 40) * 100,
      due,
      status,
      station: status === 'production' || random() < 0.3 ? pick(STATIONS) : undefined,
    });
  }
  return jobs;
}
