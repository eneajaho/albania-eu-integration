import { computed, inject, Injectable } from '@angular/core';
import { linkedQueryParam } from 'ngxtension/linked-query-param';
import { activeFilterCount, filterChanges, groups, isUpcoming, type Filters } from '../../data/filters';
import { AREAS, STATUSES, WHO, type Area, type Status, type Who } from '../../data/model';
import { DataStore } from '../../data/store';

function csv<T extends string>(allowed: readonly T[]) {
  return {
    parse: (v: string | null): T[] => (v ? v.split(',').filter((x): x is T => (allowed as readonly string[]).includes(x)) : []),
    stringify: (v: T[]) => (v.length ? v.join(',') : null),
  };
}

/** Explore filters, held in the URL so a filtered view can be bookmarked or shared. */
@Injectable()
export class ExploreState {
  private readonly data = inject(DataStore);

  readonly q = linkedQueryParam<string>('q', {
    parse: (v) => v ?? '',
    stringify: (v) => v || null,
    replaceUrl: true,
  });
  readonly who = linkedQueryParam<Who[]>('per', csv(WHO));
  readonly status = linkedQueryParam<Status[]>('status', csv(STATUSES));
  readonly area = linkedQueryParam<Area[]>('fusha', csv(AREAS));
  readonly cluster = linkedQueryParam<number | null>('grupi', {
    parse: (v) => (v !== null && /^[0-6]$/.test(v) ? Number(v) : null),
    stringify: (v) => (v === null ? null : String(v)),
  });

  readonly filters = computed<Filters>(() => ({
    q: this.q(),
    who: this.who(),
    status: this.status(),
    area: this.area(),
    cluster: this.cluster(),
  }));

  readonly results = computed(() => filterChanges(this.data.changes(), this.filters(), this.data.searchIndex()));
  readonly groups = computed(() => groups(this.results()));
  readonly activeCount = computed(() => activeFilterCount(this.filters()));

  /** Stats ignore the status filter, so the tiles always show all three numbers. */
  readonly stats = computed(() => {
    const list = filterChanges(this.data.changes(), { ...this.filters(), status: [] }, this.data.searchIndex());
    return {
      inForce: list.filter((c) => c.status === 'in_force').length,
      soon: list.filter((c) => c.status === 'adopted').length,
      process: list.filter((c) => c.status === 'in_parliament' || c.status === 'draft').length,
    };
  });

  /** How many changes each option has across all the data (shown next to the checkboxes). */
  readonly totals = computed(() => {
    const who = new Map<string, number>();
    const area = new Map<string, number>();
    const status = new Map<string, number>();
    const cluster = new Map<number, number>();
    for (const c of this.data.changes()) {
      for (const w of c.who) who.set(w, (who.get(w) ?? 0) + 1);
      for (const a of c.areas) area.set(a, (area.get(a) ?? 0) + 1);
      status.set(c.status, (status.get(c.status) ?? 0) + 1);
      cluster.set(c.cluster, (cluster.get(c.cluster) ?? 0) + 1);
    }
    return { who, area, status, cluster };
  });

  /** Areas ordered by how many changes they hold, so the common ones come first. */
  readonly areasByCount = computed(() => {
    const t = this.totals().area;
    return [...AREAS].sort((a, b) => (t.get(b) ?? 0) - (t.get(a) ?? 0));
  });

  /** The next few laws that take effect, for the side panel. */
  readonly upcoming = computed(() =>
    this.data
      .changes()
      .filter((c) => (c.status === 'adopted' || c.status === 'in_force') && isUpcoming(c.law.in_force, this.data.today))
      .sort((a, b) => ((a.law.in_force ?? '') < (b.law.in_force ?? '') ? -1 : 1))
      .slice(0, 4),
  );

  toggle<T>(list: T[], value: T): T[] {
    return list.includes(value) ? list.filter((x) => x !== value) : [...list, value];
  }

  reset(): void {
    this.who.set([]);
    this.status.set([]);
    this.area.set([]);
    this.cluster.set(null);
  }
}
