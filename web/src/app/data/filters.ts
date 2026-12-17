import type { Area, Change, Status, TimelineEvent, Who } from './model';

export interface Filters {
  q: string;
  who: Who[];
  status: Status[];
  area: Area[];
  cluster: number | null;
}

export const NO_FILTERS: Filters = { q: '', who: [], status: [], area: [], cluster: null };

/** Lower case, no diacritics, so "ë" matches "e" and "ç" matches "c". */
export function fold(text: string): string {
  return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
}

/** Text a change can be found by, in both languages (people mix them). */
export function searchText(c: Change): string {
  return fold(
    [
      c.title_sq,
      c.title_en,
      c.summary_sq,
      c.summary_en,
      ...c.enables_sq,
      ...c.enables_en,
      c.law.name_sq ?? '',
      c.law.number ?? '',
      c.law.eu_act ?? '',
      c.id,
    ].join(' \n '),
  );
}

export function matches(c: Change, f: Filters, index?: Map<string, string>): boolean {
  if (f.who.length && !f.who.some((w) => c.who.includes(w))) return false;
  if (f.status.length && !f.status.includes(c.status)) return false;
  if (f.area.length && !f.area.some((a) => c.areas.includes(a))) return false;
  if (f.cluster !== null && c.cluster !== f.cluster) return false;
  const words = fold(f.q).split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const text = index?.get(c.id) ?? searchText(c);
  return words.every((w) => text.includes(w));
}

export function filterChanges(list: Change[], f: Filters, index?: Map<string, string>): Change[] {
  return list.filter((c) => matches(c, f, index));
}

export function activeFilterCount(f: Filters): number {
  return f.who.length + f.status.length + f.area.length + (f.cluster === null ? 0 : 1);
}

/** The three groups the explore page shows. */
export function groups(list: Change[]): { now: Change[]; soon: Change[]; process: Change[] } {
  const byConfidence = (a: Change, b: Change) => rank(a) - rank(b) || a.title_sq.localeCompare(b.title_sq, 'sq');
  // Newest first: what changed most recently is what people haven't heard about yet.
  const newest = (a: Change, b: Change) => newestFirst(latest(a), latest(b)) || byConfidence(a, b);
  return {
    now: list.filter((c) => c.status === 'in_force').sort(newest),
    soon: list.filter((c) => c.status === 'adopted').sort((a, b) => cmpDate(a.law.in_force, b.law.in_force)),
    process: list
      .filter((c) => c.status === 'in_parliament' || c.status === 'draft')
      .sort((a, b) => (a.status === b.status ? byConfidence(a, b) : a.status === 'in_parliament' ? -1 : 1)),
  };
}

/** The most recent date a change is known by; changes without dates sort last. */
function latest(c: Change): string | null {
  const dates = [c.law.in_force, c.law.adopted].filter((d): d is string => !!d).sort();
  return dates.at(-1) ?? null;
}

function rank(c: Change): number {
  return c.confidence === 'high' ? 0 : c.confidence === 'medium' ? 1 : 2;
}

/** Sorts partial ISO dates; unknown dates go last. */
export function cmpDate(a: string | null, b: string | null): number {
  if (a === b) return 0;
  if (!a) return 1;
  if (!b) return -1;
  return a < b ? -1 : 1;
}

/** Newest first; unknown dates still go last. */
export function newestFirst(a: string | null, b: string | null): number {
  if (!a || !b) return cmpDate(a, b);
  return -cmpDate(a, b);
}

/** ISO date of "today" in Tirana, the reference for "upcoming". */
export function todayIso(now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Tirane' }).format(now);
}

/** True when a (possibly partial) date is today or later. "2026-12" counts as this month. */
export function isUpcoming(iso: string | null, today: string): boolean {
  if (!iso) return false;
  return iso >= today.slice(0, iso.length);
}

export type DatedItem =
  | { kind: 'law'; date: string; change: Change }
  | { kind: 'event'; date: string; event: TimelineEvent };

/** Laws that take effect and accession events, split into ahead (soonest first) and past (newest first). */
export function datedItems(
  changes: Change[],
  events: TimelineEvent[],
  today: string,
): { ahead: DatedItem[]; past: DatedItem[] } {
  const laws: DatedItem[] = changes
    .filter((c) => (c.status === 'adopted' || c.status === 'in_force') && isUpcoming(c.law.in_force, today))
    .map((c) => ({ kind: 'law', date: c.law.in_force as string, change: c }));
  const evs: DatedItem[] = events.map((e) => ({ kind: 'event', date: e.date, event: e }));
  const all = [...laws, ...evs];
  return {
    ahead: all.filter((i) => isUpcoming(i.date, today)).sort((a, b) => cmpDate(a.date, b.date)),
    past: all.filter((i) => !isUpcoming(i.date, today)).sort((a, b) => newestFirst(a.date, b.date)),
  };
}
