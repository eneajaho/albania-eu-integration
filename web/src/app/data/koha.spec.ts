import { describe, expect, it } from 'vitest';
import {
  addMonths,
  BEFORE,
  beforeCount,
  chunk,
  chunkOf,
  historyOf,
  kohaItems,
  latestUpdate,
  monthSteps,
  nearestFilled,
} from './koha';
import type { Change, HistoryEntry, TimelineEvent } from './model';

function change(id: string, status: Change['status'], law: Partial<Change['law']>): Change {
  return {
    id,
    cluster: 1,
    chapters: [],
    areas: ['business'],
    who: ['citizens'],
    title_sq: id,
    title_en: id,
    summary_sq: '',
    summary_en: '',
    enables_sq: [],
    enables_en: [],
    law: { name_sq: null, number: null, adopted: null, in_force: null, gazette: null, eu_act: null, ...law },
    status,
    status_note: null,
    sources: [],
    confidence: 'high',
    notes: null,
  };
}

const event: TimelineEvent = {
  date: '2026-12-15',
  title_sq: 'Mbyllen kapitujt 7 dhe 13',
  title_en: 'Chapters 7 and 13 closed',
  detail_sq: '',
  detail_en: '',
  kind: 'chapter-closed',
  sources: [],
  confidence: 'high',
};

const items = kohaItems(
  [
    change('law-a', 'in_force', { adopted: '2026-12-03', in_force: '2027-01-01' }),
    change('old', 'in_force', { adopted: '2014-05-01' }),
    change('bill', 'in_parliament', { filed: '2026-12-11' }),
    change('yearly', 'adopted', { adopted: '2026-11', in_force: '2027' }),
  ],
  [event],
);

describe('koha months', () => {
  it('turns each law into its dated steps and keeps them in date order', () => {
    expect(items.map((i) => (i.kind === 'law' ? `${i.step}:${i.change.id}` : 'event'))).toEqual([
      'adopted:old',
      'adopted:yearly',
      'adopted:law-a',
      'filed:bill',
      'event',
      'in_force:yearly',
      'in_force:law-a',
    ]);
  });

  it('puts old dates in one "before" chunk and year-only dates in none', () => {
    expect(chunkOf('2014-05-01')).toBe(BEFORE);
    expect(chunkOf('2020')).toBe(BEFORE);
    expect(chunkOf('2027')).toBeNull();
    expect(chunkOf('2026-12-15')).toBe('2026-12');
    expect(beforeCount(items)).toBe(1);
  });

  it('has one step per month up to the last date, marking future months', () => {
    const steps = monthSteps(items, '2026-12-17');
    expect(steps[0].key).toBe('2023-01');
    expect(steps.at(-1)).toEqual({ key: '2027-01', count: 1, future: true });
    expect(steps.find((s) => s.key === '2026-12')).toEqual({ key: '2026-12', count: 3, future: false });
    expect(addMonths('2026-12', 1)).toBe('2027-01');
  });

  it('groups a month by kind and lists year-only items under that year', () => {
    const dec = chunk(items, '2026-12');
    expect(dec.adopted.length).toBe(1);
    expect(dec.filed.length).toBe(1);
    expect(dec.events.length).toBe(1);
    expect(dec.total).toBe(3);
    expect(chunk(items, '2027-03').yearOnly.length).toBe(1);
  });

  it('skips empty months when stepping', () => {
    const steps = monthSteps(items, '2026-12-17');
    expect(nearestFilled(steps, '2026-12', -1)).toBe('2026-11');
    expect(nearestFilled(steps, '2026-12', 1)).toBe('2027-01');
    expect(nearestFilled(steps, '2027-01', 1)).toBeNull();
  });
});

describe('koha updates', () => {
  const entry = (id: string, date: string, kind: HistoryEntry['kind'], added: string[], changed: string[] = []): HistoryEntry => ({
    id,
    date,
    kind,
    source: null,
    added: added.map((a) => ({ id: a, title_sq: a, title_en: a })),
    removed: [],
    changed: changed.map((c) => ({ id: c, fields: ['status'], status: ['in_parliament', 'adopted'] })),
    chapters_closed: [],
    timeline_added: [],
    total: 0,
  });
  const history = [entry('a', '2026-12-14', 'research', ['x', 'y']), entry('b', '2026-12-17', 'weekly', ['z'], ['x'])];

  it('points out the last update only when it is recent and not the first research', () => {
    expect(latestUpdate(history, '2026-12-20')?.id).toBe('b');
    expect(latestUpdate(history, '2027-02-20')).toBeNull();
    expect(latestUpdate(history.slice(0, 1), '2026-12-15')).toBeNull();
  });

  it('lists when one change was added and changed', () => {
    expect(historyOf(history, 'x').map((h) => [h.entry.id, h.added])).toEqual([
      ['a', true],
      ['b', false],
    ]);
  });
});
