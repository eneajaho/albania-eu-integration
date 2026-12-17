import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronRight } from '@ng-icons/lucide';
import { I18n } from '../../core/i18n/i18n';
import { CLUSTERS, clusterView } from '../../data/clusters';
import { CLUSTER_LABEL } from '../../data/labels';
import { DataStore } from '../../data/store';
import { ChapterCells } from '../../ui/chapter-cells';

/** Overview of the six negotiating clusters: chapters closed and changes in each. */
@Component({
  selector: 'app-clusters-page',
  imports: [RouterLink, NgIcon, ChapterCells],
  providers: [provideIcons({ lucideChevronRight })],
  template: `
    <div class="mx-auto max-w-[1100px] px-4 pt-5 sm:px-6 lg:pt-8">
      <h1 class="text-2xl font-bold tracking-tight sm:text-[26px]">{{ i18n.t('clusters.title') }}</h1>
      <p class="mt-1 max-w-[680px] text-sm leading-relaxed text-muted-foreground">{{ i18n.t('clusters.intro') }}</p>

      @if (data.loading()) {
        <p class="mt-10 min-h-96 text-sm text-muted-foreground" aria-live="polite">{{ i18n.t('state.loading') }}</p>
      } @else {
        @if (data.progress(); as p) {
          <section class="mt-5 rounded-2xl border bg-card p-4 sm:p-5" aria-labelledby="all-h">
            <h2 id="all-h" class="text-[15px] font-bold">
              {{ i18n.t('aside.closed', { n: p.chapters_closed.length, total: p.chapters_total }) }}
            </h2>
            <app-chapter-cells class="mt-3" [chapters]="allChapters()" />
            <p class="mt-3 text-xs text-muted-foreground">{{ i18n.t('clusters.legend') }}</p>
          </section>
        }

        <ul class="mt-5 grid gap-3 sm:grid-cols-2 sm:gap-4">
          @for (v of views(); track v.n) {
            <li>
              <a
                [routerLink]="['/cluster', v.n]"
                class="flex h-full flex-col gap-3 rounded-2xl border bg-card p-4 transition-colors hover:border-foreground/20 sm:p-5"
              >
                <span class="flex items-start gap-3">
                  <span class="num flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-lg font-bold text-brand">{{ v.n }}</span>
                  <span class="min-w-0 flex-1">
                    <span class="block text-[17px] font-semibold leading-snug">{{ i18n.pick(label[v.n]) }}</span>
                    @if (v.opened) {
                      <span class="mt-0.5 block text-[13px] text-muted-foreground">{{ i18n.t('clusters.opened', { date: i18n.date(v.opened) }) }}</span>
                    }
                  </span>
                  <ng-icon name="lucideChevronRight" class="mt-1 shrink-0 text-muted-foreground" aria-hidden="true" />
                </span>
                <app-chapter-cells [chapters]="v.chapters" />
                <span class="text-sm font-medium">{{ i18n.t('clusters.closedOf', { n: v.closed, total: v.chapters.length }) }}</span>
                <span class="num mt-auto flex flex-wrap gap-x-3 gap-y-1 border-t pt-3 text-[13px] text-muted-foreground">
                  <span class="font-semibold text-foreground">{{ count(v.total) }}</span>
                  <span><span class="font-semibold text-ok">{{ v.counts.in_force }}</span> {{ i18n.t('stats.inForce') }}</span>
                  <span><span class="font-semibold text-ad">{{ v.counts.adopted }}</span> {{ i18n.t('stats.soon') }}</span>
                  <span><span class="font-semibold text-pa">{{ v.counts.in_parliament + v.counts.draft }}</span> {{ i18n.t('stats.process') }}</span>
                </span>
              </a>
            </li>
          }
          <li>
            <a
              routerLink="/"
              [queryParams]="{ grupi: 0 }"
              class="flex h-full flex-col gap-2 rounded-2xl border border-dashed p-4 transition-colors hover:border-foreground/30 sm:p-5"
            >
              <span class="text-[17px] font-semibold">{{ i18n.pick(label[0]) }}</span>
              <span class="text-sm text-muted-foreground">{{ i18n.t('clusters.cross') }}</span>
              <span class="num mt-auto text-[13px] font-semibold">{{ count(cross()) }}</span>
            </a>
          </li>
        </ul>
      }
    </div>
  `,
})
export class ClustersPage {
  protected readonly i18n = inject(I18n);
  protected readonly data = inject(DataStore);
  protected readonly label = CLUSTER_LABEL;

  protected readonly views = computed(() =>
    CLUSTERS.map((n) => clusterView(n, this.data.changes(), this.data.progress(), this.data.timeline())),
  );
  protected readonly allChapters = computed(() =>
    this.views()
      .flatMap((v) => v.chapters)
      .sort((a, b) => a.n - b.n),
  );
  protected readonly cross = computed(() => this.data.changes().filter((c) => c.cluster === 0).length);

  protected count(n: number): string {
    return n === 1 ? this.i18n.t('results.one') : this.i18n.t('results.count', { n });
  }
}
