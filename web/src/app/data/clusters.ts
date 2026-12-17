/** The negotiating clusters (grupkapitujt) and their chapters. Pure, tested in clusters.spec.ts. */
import { CLUSTER_CHAPTERS } from './labels';
import type { Change, Progress, Status, TimelineEvent } from './model';

export const CLUSTERS = [1, 2, 3, 4, 5, 6] as const;

/** Status order for lists: what you can use now first. */
const RANK: Record<Status, number> = { in_force: 0, adopted: 1, in_parliament: 2, draft: 3 };

export function byStatus(a: Change, b: Change): number {
  return RANK[a.status] - RANK[b.status];
}

/** When each cluster was opened, from the "Cluster N … opened" timeline events. */
export function clusterOpened(events: TimelineEvent[]): Map<number, string> {
  const out = new Map<number, string>();
  for (const e of events) {
    const m = e.kind === 'cluster-opened' ? /Cluster (\d)/.exec(e.title_en) : null;
    if (m) out.set(Number(m[1]), e.date);
  }
  return out;
}

/** When each chapter was provisionally closed, from the "chapter-closed" events (planned ones skipped). */
export function chapterClosed(events: TimelineEvent[]): Map<number, string> {
  const out = new Map<number, string>();
  for (const e of events) {
    if (e.kind !== 'chapter-closed' || /^planned/i.test(e.title_en)) continue;
    for (const n of e.title_en.match(/\d+/g) ?? []) out.set(Number(n), e.date);
  }
  return out;
}

export interface ChapterView {
  n: number;
  closed: boolean;
  closedOn: string | null;
  changes: Change[];
}

export interface ClusterView {
  n: number;
  opened: string | null;
  chapters: ChapterView[];
  closed: number;
  /** Changes in this cluster, by status. */
  counts: Record<Status, number>;
  total: number;
  /** Changes of this cluster that name none of its chapters. */
  other: Change[];
}

export function clusterView(n: number, changes: Change[], progress: Progress | null, events: TimelineEvent[]): ClusterView {
  const closedSet = new Set(progress?.chapters_closed ?? []);
  const closedOn = chapterClosed(events);
  const own = changes.filter((c) => c.cluster === n);
  const chapterNs = CLUSTER_CHAPTERS[n] ?? [];
  const chapters = chapterNs.map((ch) => ({
    n: ch,
    closed: closedSet.has(ch),
    closedOn: closedSet.has(ch) ? (closedOn.get(ch) ?? null) : null,
    // A change filed under another cluster can still touch this chapter, so look at all changes.
    changes: changes.filter((c) => c.chapters.includes(ch)).sort(byStatus),
  }));
  const counts = { in_force: 0, adopted: 0, in_parliament: 0, draft: 0 };
  for (const c of own) counts[c.status]++;
  return {
    n,
    opened: clusterOpened(events).get(n) ?? null,
    chapters,
    closed: chapters.filter((c) => c.closed).length,
    counts,
    total: own.length,
    other: own.filter((c) => !c.chapters.some((ch) => chapterNs.includes(ch))).sort(byStatus),
  };
}
