import { HttpClient } from '@angular/common/http';
import { computed, inject, Service } from '@angular/core';
import { injectQuery, queryOptions } from '@tanstack/angular-query';
import { firstValueFrom } from 'rxjs';
import { searchText, todayIso } from './filters';
import { latestUpdate, newIds } from './koha';
import type { Change, HistoryEntry, Progress, TimelineEvent } from './model';

/** Query definitions, shared so every screen hits the same cache entry. */
export function changesQuery(http: HttpClient) {
  return queryOptions({
    queryKey: ['data', 'changes'],
    queryFn: () => firstValueFrom(http.get<Change[]>('data/changes.json')),
    staleTime: 60 * 60_000,
  });
}

export function timelineQuery(http: HttpClient) {
  return queryOptions({
    queryKey: ['data', 'timeline'],
    queryFn: () => firstValueFrom(http.get<TimelineEvent[]>('data/timeline.json')),
    staleTime: 60 * 60_000,
  });
}

export function progressQuery(http: HttpClient) {
  return queryOptions({
    queryKey: ['data', 'progress'],
    queryFn: () => firstValueFrom(http.get<Progress>('data/progress.json')),
    staleTime: 60 * 60_000,
  });
}

export function historyQuery(http: HttpClient) {
  return queryOptions({
    queryKey: ['data', 'history'],
    queryFn: () => firstValueFrom(http.get<HistoryEntry[]>('data/history.json')),
    staleTime: 60 * 60_000,
  });
}

/** The researched data, loaded once and shared by every page. */
@Service()
export class DataStore {
  private readonly http = inject(HttpClient);
  private readonly changesQ = injectQuery(() => changesQuery(this.http));
  private readonly timelineQ = injectQuery(() => timelineQuery(this.http));
  private readonly progressQ = injectQuery(() => progressQuery(this.http));
  private readonly historyQ = injectQuery(() => historyQuery(this.http));

  readonly changes = computed(() => this.changesQ.data() ?? []);
  readonly timeline = computed(() => this.timelineQ.data() ?? []);
  readonly progress = computed(() => this.progressQ.data() ?? null);
  readonly history = computed(() => this.historyQ.data() ?? []);
  readonly loading = computed(() => this.changesQ.isPending());
  readonly failed = computed(() => this.changesQ.isError());
  readonly today = todayIso();

  /** The latest update, if it is recent enough to point out (see koha.ts). */
  readonly latest = computed(() => latestUpdate(this.history(), this.today));
  /** Changes added by that update: they get an "E re" badge. */
  readonly newIds = computed(() => newIds(this.latest()));

  readonly byId = computed(() => new Map(this.changes().map((c) => [c.id, c])));
  readonly searchIndex = computed(() => new Map(this.changes().map((c) => [c.id, searchText(c)])));

  readonly counts = computed(() => {
    const n = { all: 0, in_force: 0, adopted: 0, in_parliament: 0, draft: 0 };
    for (const c of this.changes()) {
      n.all++;
      n[c.status]++;
    }
    return n;
  });

  retry(): void {
    void this.changesQ.refetch();
    void this.timelineQ.refetch();
    void this.progressQ.refetch();
    void this.historyQ.refetch();
  }
}
