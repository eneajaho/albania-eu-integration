import { Component, computed, inject, signal } from '@angular/core';
import { I18n } from '../../core/i18n/i18n';
import { AREA_LABEL, CLUSTER_LABEL, STATUS_LABEL, WHO_LABEL } from '../../data/labels';
import { STATUSES, WHO } from '../../data/model';
import { ExploreState } from './explore-state';

/** Checkbox filters: the desktop sidebar, and the body of the phone filter sheet. */
@Component({
  selector: 'app-filter-panel',
  host: { class: 'flex flex-col gap-6' },
  template: `
    <fieldset>
      <legend class="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{{ i18n.t('filter.who') }}</legend>
      @for (w of who; track w) {
        <label class="flex min-h-10 cursor-pointer items-center gap-3 text-sm">
          <input type="checkbox" class="size-[18px] accent-brand" [checked]="state.who().includes(w)" (change)="state.who.set(state.toggle(state.who(), w))" />
          <span class="flex-1">{{ i18n.pick(whoLabel[w]) }}</span>
          <span class="num text-xs text-muted-foreground">{{ state.totals().who.get(w) ?? 0 }}</span>
        </label>
      }
    </fieldset>

    <fieldset>
      <legend class="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{{ i18n.t('filter.status') }}</legend>
      @for (s of statuses; track s) {
        <label class="flex min-h-10 cursor-pointer items-center gap-3 text-sm">
          <input type="checkbox" class="size-[18px] accent-brand" [checked]="state.status().includes(s)" (change)="state.status.set(state.toggle(state.status(), s))" />
          <span class="flex-1">{{ i18n.pick(statusLabel[s]) }}</span>
          <span class="num text-xs text-muted-foreground">{{ state.totals().status.get(s) ?? 0 }}</span>
        </label>
      }
    </fieldset>

    <fieldset>
      <legend class="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{{ i18n.t('filter.area') }}</legend>
      @for (a of shownAreas(); track a) {
        <label class="flex min-h-10 cursor-pointer items-center gap-3 text-sm">
          <input type="checkbox" class="size-[18px] accent-brand" [checked]="state.area().includes(a)" (change)="state.area.set(state.toggle(state.area(), a))" />
          <span class="flex-1">{{ i18n.pick(areaLabel[a]) }}</span>
          <span class="num text-xs text-muted-foreground">{{ state.totals().area.get(a) ?? 0 }}</span>
        </label>
      }
      <button type="button" class="mt-1 min-h-10 text-sm font-medium text-brand hover:underline" (click)="allAreas.set(!allAreas())">
        {{ allAreas() ? i18n.t('filter.fewerAreas') : i18n.t('filter.moreAreas', { n: hiddenAreas() }) }}
      </button>
    </fieldset>

    <div>
      <label for="cluster-{{ uid }}" class="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">{{ i18n.t('filter.cluster') }}</label>
      <select
        id="cluster-{{ uid }}"
        class="h-11 w-full rounded-xl border bg-card px-3 text-sm"
        [value]="state.cluster() === null ? '' : state.cluster()"
        (change)="pickCluster($event)"
      >
        <option value="">{{ i18n.t('filter.anyCluster') }}</option>
        @for (k of clusters; track k) {
          <option [value]="k">{{ k ? k + ' · ' : '' }}{{ i18n.pick(clusterLabel[k]) }} ({{ state.totals().cluster.get(k) ?? 0 }})</option>
        }
      </select>
    </div>

    @if (state.activeCount()) {
      <button type="button" class="min-h-10 self-start text-sm font-medium text-brand hover:underline" (click)="state.reset()">
        {{ i18n.t('filter.reset') }}
      </button>
    }
  `,
})
export class FilterPanel {
  private static next = 0;
  protected readonly uid = FilterPanel.next++;
  protected readonly i18n = inject(I18n);
  protected readonly state = inject(ExploreState);

  protected readonly who = WHO;
  protected readonly statuses = STATUSES;
  protected readonly clusters = [1, 2, 3, 4, 5, 6, 0];
  protected readonly whoLabel = WHO_LABEL;
  protected readonly statusLabel = STATUS_LABEL;
  protected readonly areaLabel = AREA_LABEL;
  protected readonly clusterLabel = CLUSTER_LABEL;

  protected readonly allAreas = signal(false);
  private readonly shortList = 6;
  protected readonly shownAreas = computed(() => {
    const all = this.state.areasByCount();
    if (this.allAreas()) return all;
    // Keep selected areas visible even when they are not in the short list.
    const top = all.slice(0, this.shortList);
    return [...top, ...this.state.area().filter((a) => !top.includes(a))];
  });
  protected readonly hiddenAreas = computed(() => this.state.areasByCount().length - this.shownAreas().length);

  protected pickCluster(e: Event): void {
    const v = (e.target as HTMLSelectElement).value;
    this.state.cluster.set(v === '' ? null : Number(v));
  }
}
