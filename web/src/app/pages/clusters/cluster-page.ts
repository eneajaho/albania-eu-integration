import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideArrowLeft, lucideCircleCheck } from '@ng-icons/lucide';
import { I18n } from '../../core/i18n/i18n';
import { CLUSTERS, clusterView } from '../../data/clusters';
import { CHAPTER_LABEL, CLUSTER_LABEL } from '../../data/labels';
import type { Change } from '../../data/model';
import { DataStore } from '../../data/store';
import { ChangeCard } from '../../ui/change-card';

const PAGE = 6;

/** One cluster: its chapters (closed or open) and the changes under each. */
@Component({
  selector: 'app-cluster-page',
  imports: [RouterLink, NgIcon, ChangeCard],
  providers: [provideIcons({ lucideArrowLeft, lucideCircleCheck })],
  template: `
    <div class="mx-auto max-w-[1100px] px-4 pt-4 sm:px-6 lg:pt-6">
      <a routerLink="/clusters" class="-ml-2 inline-flex h-11 items-center gap-2 rounded-lg px-2 text-sm font-medium text-muted-foreground hover:text-foreground">
        <ng-icon name="lucideArrowLeft" class="text-lg" />
        {{ i18n.t('cluster.back') }}
      </a>

      @if (view(); as v) {
        <h1 class="mt-2 text-2xl font-bold leading-tight tracking-tight sm:text-3xl">
          {{ i18n.t('cluster.title', { n: v.n, name: i18n.pick(clusterLabel[v.n]) }) }}
        </h1>
        <p class="num mt-2 text-sm text-muted-foreground">
          @if (v.opened) {
            {{ i18n.t('clusters.opened', { date: i18n.date(v.opened) }) }} ·
          }
          {{ i18n.t('clusters.closedOf', { n: v.closed, total: v.chapters.length }) }} · {{ count(v.total) }}
        </p>

        <nav class="no-scrollbar -mx-4 mt-5 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0" [attr.aria-label]="i18n.t('cluster.jump')">
          @for (ch of v.chapters; track ch.n) {
            <button
              type="button"
              class="flex h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 text-sm transition-colors hover:border-foreground/30"
              [class]="ch.closed ? 'border-ok/30 bg-ok-soft text-ok font-semibold' : 'bg-card font-medium'"
              (click)="jump('ch-' + ch.n)"
            >
              @if (ch.closed) {
                <ng-icon name="lucideCircleCheck" aria-hidden="true" />
              }
              <span class="num">{{ ch.n }}</span> · {{ i18n.pick(chapterLabel[ch.n]) }}
            </button>
          }
        </nav>

        @for (ch of v.chapters; track ch.n) {
          <section [id]="'ch-' + ch.n" class="mt-9 scroll-mt-4" [attr.aria-labelledby]="'ch-' + ch.n + '-h'">
            <div class="flex flex-wrap items-center gap-x-3 gap-y-1.5">
              <h2 [id]="'ch-' + ch.n + '-h'" class="text-lg font-bold tracking-tight sm:text-xl">
                {{ i18n.t('chapter.title', { n: ch.n, name: i18n.pick(chapterLabel[ch.n]) }) }}
              </h2>
              @if (ch.closed) {
                <span class="flex items-center gap-1 rounded-full bg-ok-soft px-2.5 py-1 text-xs font-semibold text-ok">
                  <ng-icon name="lucideCircleCheck" aria-hidden="true" />
                  {{ ch.closedOn ? i18n.t('chapter.closedOn', { date: i18n.date(ch.closedOn) }) : i18n.t('chapter.closed') }}
                </span>
              } @else {
                <span class="rounded-full bg-muted px-2.5 py-1 text-xs font-semibold text-muted-foreground">{{ i18n.t('chapter.open') }}</span>
              }
            </div>
            <p class="num mt-1 text-sm text-muted-foreground">{{ count(ch.changes.length) }}</p>
            @if (ch.changes.length) {
              <ul class="mt-3 grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
                @for (c of shown('ch-' + ch.n, ch.changes); track c.id) {
                  <li><app-change-card [change]="c" /></li>
                }
              </ul>
              @if (ch.changes.length > PAGE && !isOpen('ch-' + ch.n)) {
                <button type="button" class="mt-3 h-11 w-full rounded-xl border text-sm font-medium transition-colors hover:bg-muted" (click)="open('ch-' + ch.n)">
                  {{ i18n.t('list.showAll', { n: ch.changes.length }) }}
                </button>
              }
            } @else {
              <p class="mt-3 rounded-2xl border border-dashed p-5 text-sm text-muted-foreground">{{ i18n.t('chapter.empty') }}</p>
            }
          </section>
        }

        @if (v.other.length) {
          <section class="mt-9" aria-labelledby="other-h">
            <h2 id="other-h" class="text-lg font-bold tracking-tight sm:text-xl">{{ i18n.t('cluster.other') }}</h2>
            <p class="num mt-1 text-sm text-muted-foreground">{{ count(v.other.length) }}</p>
            <ul class="mt-3 grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
              @for (c of v.other; track c.id) {
                <li><app-change-card [change]="c" /></li>
              }
            </ul>
          </section>
        }

        <a routerLink="/" [queryParams]="{ grupi: v.n }" class="mt-10 inline-flex h-11 items-center rounded-xl border px-4 text-sm font-medium transition-colors hover:bg-muted">
          {{ i18n.t('cluster.explore') }}
        </a>
      } @else if (data.loading()) {
        <p class="mt-10 min-h-96 text-sm text-muted-foreground" aria-live="polite">{{ i18n.t('state.loading') }}</p>
      } @else {
        <p class="mt-10 rounded-2xl border border-dashed p-8 text-center font-semibold">{{ i18n.t('cluster.notFound') }}</p>
      }
    </div>
  `,
})
export class ClusterPage {
  protected readonly i18n = inject(I18n);
  protected readonly data = inject(DataStore);
  protected readonly clusterLabel = CLUSTER_LABEL;
  protected readonly chapterLabel = CHAPTER_LABEL;
  protected readonly PAGE = PAGE;

  readonly n = input.required<string>();
  private readonly opened = signal(new Set<string>());

  protected readonly view = computed(() => {
    const n = Number(this.n());
    if (!(CLUSTERS as readonly number[]).includes(n) || this.data.loading()) return null;
    return clusterView(n, this.data.changes(), this.data.progress(), this.data.timeline());
  });

  constructor() {
    const title = inject(Title);
    effect(() => {
      const v = this.view();
      if (v) title.setTitle(`${this.i18n.t('cluster.title', { n: v.n, name: this.i18n.pick(CLUSTER_LABEL[v.n]) })} · ${this.i18n.t('app.name')}`);
    });
  }

  protected count(n: number): string {
    return n === 1 ? this.i18n.t('results.one') : this.i18n.t('results.count', { n });
  }

  protected shown(key: string, list: Change[]): Change[] {
    return this.isOpen(key) ? list : list.slice(0, PAGE);
  }

  protected isOpen(key: string): boolean {
    return this.opened().has(key);
  }

  protected open(key: string): void {
    this.opened.update((s) => new Set(s).add(key));
  }

  protected jump(id: string): void {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
}
