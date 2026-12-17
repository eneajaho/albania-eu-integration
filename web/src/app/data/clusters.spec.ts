import { describe, expect, it } from 'vitest';
import { chapterClosed, clusterOpened, clusterView } from './clusters';
import type { Change, TimelineEvent } from './model';

const ev = (date: string, kind: TimelineEvent['kind'], title_en: string): TimelineEvent => ({
  date,
  title_sq: title_en,
  title_en,
  detail_sq: '',
  detail_en: '',
  kind,
  sources: [],
  confidence: 'high',
});

const events = [
  ev('2025-04-14', 'cluster-opened', 'Cluster 2 Internal market opened'),
  ev('2026-07-14', 'chapter-closed', 'First chapters closed: 25, 26, 30'),
  ev('2026-12-15', 'chapter-closed', 'Chapters 7 and 13 closed'),
  ev('2027-03-01', 'chapter-closed', 'Planned: chapter 9 to close'),
];

const change = (id: string, cluster: number, chapters: number[], status: Change['status']): Change =>
  ({ id, cluster, chapters, status, law: {} }) as unknown as Change;

describe('clusters', () => {
  it('reads opening and closing dates from the timeline, skipping planned ones', () => {
    expect(clusterOpened(events).get(2)).toBe('2025-04-14');
    const closed = chapterClosed(events);
    expect(closed.get(26)).toBe('2026-07-14');
    expect(closed.get(13)).toBe('2026-12-15');
    expect(closed.has(9)).toBe(false);
  });

  it('builds a cluster: chapters with their changes, closed count and the rest', () => {
    const changes = [
      change('a', 2, [7], 'draft'),
      change('b', 2, [7, 9], 'in_force'),
      change('c', 2, [], 'adopted'),
      change('d', 3, [9], 'in_force'),
    ];
    const v = clusterView(2, changes, { chapters_closed: [7] } as never, events);
    expect(v.opened).toBe('2025-04-14');
    expect(v.closed).toBe(1);
    expect(v.total).toBe(3);
    const ch7 = v.chapters.find((c) => c.n === 7)!;
    expect(ch7.closed).toBe(true);
    expect(ch7.closedOn).toBe('2026-12-15');
    expect(ch7.changes.map((c) => c.id)).toEqual(['b', 'a']);
    expect(v.chapters.find((c) => c.n === 9)!.changes.map((c) => c.id)).toEqual(['b', 'd']);
    expect(v.other.map((c) => c.id)).toEqual(['c']);
    expect(v.counts).toEqual({ in_force: 1, adopted: 1, in_parliament: 0, draft: 1 });
  });
});
