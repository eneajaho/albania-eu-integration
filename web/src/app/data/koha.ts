/**
 * The Koha page: everything chunked by month (the laws' own dates) or by site update.
 * Pure functions, so they are tested without the browser (koha.spec.ts).
 */
import { cmpDate } from './filters';
import type { Change, HistoryEntry, TimelineEvent } from './model';

/** The month strip starts here; everything older is one "before 2023" chunk. */
export const START = '2023-01';
export const BEFORE = 'para';

export type LawStep = 'filed' | 'adopted' | 'in_force';

export type KohaItem =
  | { kind: 'law'; step: LawStep; date: string; change: Change }
  | { kind: 'event'; date: string; event: TimelineEvent };

export interface Step {
  key: string;
  count: number;
  future: boolean;
}

export interface MonthChunk {
  events: KohaItem[];
  in_force: KohaItem[];
  adopted: KohaItem[];
  filed: KohaItem[];
  /** Items known only by year (e.g. "2027"), listed under every month of that year. */
  yearOnly: KohaItem[];
  total: number;
}

/** Every dated moment: a bill filed, a law adopted, a law coming into force, an EU step. */
export function kohaItems(changes: Change[], events: TimelineEvent[]): KohaItem[] {
  const out: KohaItem[] = [];
  for (const c of changes) {
    const bill = c.status === 'in_parliament' || c.status === 'draft';
    if (bill && c.law.filed) out.push({ kind: 'law', step: 'filed', date: c.law.filed, change: c });
    if (!bill && c.law.adopted) out.push({ kind: 'law', step: 'adopted', date: c.law.adopted, change: c });
    if (!bill && c.law.in_force) out.push({ kind: 'law', step: 'in_force', date: c.law.in_force, change: c });
  }
  for (const e of events) out.push({ kind: 'event', date: e.date, event: e });
  return out.sort((a, b) => cmpDate(a.date, b.date));
}

/** "2026-12-15" → "2026-12"; a year-only date has no month. */
export function monthOf(date: string): string | null {
  return date.length >= 7 ? date.slice(0, 7) : null;
}

export function addMonths(month: string, n: number): string {
  const [y, m] = month.split('-').map(Number);
  const i = y * 12 + (m - 1) + n;
  return `${Math.floor(i / 12)}-${String((i % 12) + 1).padStart(2, '0')}`;
}

/** Which chunk an item belongs to: a month key, BEFORE, or null for a year-only date from 2023 on. */
export function chunkOf(date: string): string | null {
  const month = monthOf(date);
  if (month) return month < START ? BEFORE : month;
  return Number(date) < Number(START.slice(0, 4)) ? BEFORE : null;
}

/** One step per month from START to the later of the last dated item and this month. */
export function monthSteps(items: KohaItem[], today: string): Step[] {
  const counts = new Map<string, number>();
  let last = today.slice(0, 7);
  for (const i of items) {
    const k = chunkOf(i.date);
    if (!k || k === BEFORE) continue;
    counts.set(k, (counts.get(k) ?? 0) + 1);
    if (k > last) last = k;
  }
  const now = today.slice(0, 7);
  const steps: Step[] = [];
  for (let m = START; m <= last; m = addMonths(m, 1)) {
    steps.push({ key: m, count: counts.get(m) ?? 0, future: m > now });
  }
  return steps;
}

export function beforeCount(items: KohaItem[]): number {
  return items.filter((i) => chunkOf(i.date) === BEFORE).length;
}

export function chunk(items: KohaItem[], key: string): MonthChunk {
  const inChunk = items.filter((i) => chunkOf(i.date) === key);
  const year = key === BEFORE ? null : key.slice(0, 4);
  const yearOnly = year ? items.filter((i) => i.date === year) : [];
  const by = (step: LawStep) => inChunk.filter((i) => i.kind === 'law' && i.step === step);
  return {
    events: inChunk.filter((i) => i.kind === 'event'),
    in_force: by('in_force'),
    adopted: by('adopted'),
    filed: by('filed'),
    yearOnly,
    total: inChunk.length,
  };
}

/** The nearest month before (dir -1) or after (dir 1) `key` that has something in it. */
export function nearestFilled(steps: Step[], key: string, dir: 1 | -1): string | null {
  let i = steps.findIndex((s) => s.key === key);
  if (i < 0) return null;
  for (i += dir; i >= 0 && i < steps.length; i += dir) if (steps[i].count) return steps[i].key;
  return null;
}

// ---------- the site's own updates ----------

export function touched(e: HistoryEntry): number {
  return e.added.length + e.removed.length + e.changed.length + e.chapters_closed.length + e.timeline_added.length;
}

export function updateSteps(history: HistoryEntry[]): Step[] {
  return history.map((e) => ({ key: e.id, count: touched(e), future: false }));
}

/** Days between two ISO dates (b − a). */
export function daysBetween(a: string, b: string): number {
  return Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000);
}

/** The last update, if it is from the last 30 days and is not the first research (which added everything). */
export function latestUpdate(history: HistoryEntry[], today: string): HistoryEntry | null {
  const e = history.at(-1);
  if (!e || e.kind === 'research' || !touched(e)) return null;
  return daysBetween(e.date, today) <= 30 ? e : null;
}

export function newIds(latest: HistoryEntry | null): Set<string> {
  return new Set(latest?.added.map((a) => a.id) ?? []);
}

/** Every update that added or changed one change, oldest first. */
export function historyOf(history: HistoryEntry[], id: string): { entry: HistoryEntry; added: boolean; fields: string[] }[] {
  const out: { entry: HistoryEntry; added: boolean; fields: string[] }[] = [];
  for (const e of history) {
    if (e.added.some((a) => a.id === id)) out.push({ entry: e, added: true, fields: [] });
    const c = e.changed.find((x) => x.id === id);
    if (c) out.push({ entry: e, added: false, fields: c.fields });
  }
  return out;
}
