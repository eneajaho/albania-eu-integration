import { describe, expect, it } from 'vitest';
import { datedItems, filterChanges, fold, groups, isUpcoming, NO_FILTERS, todayIso } from './filters';
import type { Change, TimelineEvent } from './model';

function change(over: Partial<Change> & { id: string }): Change {
  return {
    cluster: 2,
    chapters: [9],
    areas: ['finance'],
    who: ['citizens'],
    title_sq: 'Titull',
    title_en: 'Title',
    summary_sq: '',
    summary_en: '',
    enables_sq: [],
    enables_en: [],
    law: { name_sq: null, number: null, adopted: null, in_force: null, gazette: null, eu_act: null },
    status: 'in_force',
    status_note: null,
    sources: [],
    confidence: 'high',
    notes: null,
    ...over,
  };
}

const sepa = change({ id: 'sepa', title_sq: 'Transferta në euro më të lira', title_en: 'Cheaper euro transfers' });
const late = change({
  id: 'late',
  areas: ['business'],
  who: ['businesses'],
  title_sq: 'Pagesa brenda 30 ditëve',
  law: { name_sq: null, number: '81/2026', adopted: null, in_force: null, gazette: null, eu_act: null },
});
const consumer = change({
  id: 'consumer',
  status: 'adopted',
  who: ['consumers'],
  law: { name_sq: null, number: '116/2026', adopted: '2026-10-29', in_force: '2027-05-11', gazette: null, eu_act: null },
});
const draft = change({ id: 'draft', status: 'draft', cluster: 4 });
const all = [sepa, late, consumer, draft];

describe('fold', () => {
  it('drops Albanian diacritics', () => expect(fold('Çështje Ëndërr')).toBe('ceshtje enderr'));
});

describe('filterChanges', () => {
  it('returns everything without filters', () => expect(filterChanges(all, NO_FILTERS)).toHaveLength(4));
  it('searches without diacritics and in both languages', () => {
    expect(filterChanges(all, { ...NO_FILTERS, q: 'me te lira' }).map((c) => c.id)).toEqual(['sepa']);
    expect(filterChanges(all, { ...NO_FILTERS, q: 'cheaper' }).map((c) => c.id)).toEqual(['sepa']);
  });
  it('finds a law by number', () => expect(filterChanges(all, { ...NO_FILTERS, q: '81/2026' }).map((c) => c.id)).toEqual(['late']));
  it('ORs within a filter and ANDs across filters', () => {
    const f = { ...NO_FILTERS, who: ['citizens', 'businesses'] as const, status: ['in_force'] as const };
    expect(filterChanges(all, { ...f, who: [...f.who], status: [...f.status] }).map((c) => c.id)).toEqual(['sepa', 'late']);
  });
  it('filters by cluster', () => expect(filterChanges(all, { ...NO_FILTERS, cluster: 4 }).map((c) => c.id)).toEqual(['draft']));
});

describe('groups', () => {
  it('splits by status', () => {
    const g = groups(all);
    expect(g.now.map((c) => c.id).sort()).toEqual(['late', 'sepa']);
    expect(g.soon.map((c) => c.id)).toEqual(['consumer']);
    expect(g.process.map((c) => c.id)).toEqual(['draft']);
  });
});

describe('dates', () => {
  it('reads today in Tirana', () => expect(todayIso(new Date('2026-12-14T23:30:00Z'))).toBe('2026-12-15'));
  it('treats partial dates as the whole month or year', () => {
    expect(isUpcoming('2026-12', '2026-12-15')).toBe(true);
    expect(isUpcoming('2026-11', '2026-12-15')).toBe(false);
    expect(isUpcoming('2026-12-15', '2026-12-15')).toBe(true);
    expect(isUpcoming(null, '2026-12-15')).toBe(false);
  });
  it('puts laws that take effect later and future events ahead', () => {
    const ev: TimelineEvent[] = [
      { date: '2026-07-14', kind: 'chapter-closed', title_sq: 'a', title_en: 'a', detail_sq: '', detail_en: '', sources: [], confidence: 'high' },
      { date: '2027-12', kind: 'milestone', title_sq: 'b', title_en: 'b', detail_sq: '', detail_en: '', sources: [], confidence: 'high' },
    ];
    const d = datedItems(all, ev, '2026-12-15');
    expect(d.ahead.map((i) => i.date)).toEqual(['2027-05-11', '2027-12']);
    expect(d.past.map((i) => i.date)).toEqual(['2026-07-14']);
  });
});

describe('groups order', () => {
  it('lists the newest laws in force first, undated last', () => {
    const a = change({ id: 'old', law: { name_sq: null, number: null, adopted: '2020-01-01', in_force: null, gazette: null, eu_act: null } });
    const b = change({ id: 'new', law: { name_sq: null, number: null, adopted: '2026-10-01', in_force: '2026-12-02', gazette: null, eu_act: null } });
    const c = change({ id: 'undated' });
    expect(groups([a, c, b]).now.map((x) => x.id)).toEqual(['new', 'old', 'undated']);
  });
});
