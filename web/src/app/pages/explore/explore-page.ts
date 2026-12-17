import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronRight, lucideSearch, lucideSlidersHorizontal, lucideSparkles, lucideX } from '@ng-icons/lucide';
import { HlmButton } from '@spartan-ng/helm/button';
import { HlmSheetImports } from '@spartan-ng/helm/sheet';
import { I18n } from '../../core/i18n/i18n';
import type { MessageKey } from '../../core/i18n/sq';
import { WHO_LABEL } from '../../data/labels';
import { title } from '../../data/localize';
import { WHO, type Change, type HistoryEntry } from '../../data/model';
import { DataStore } from '../../data/store';
import { updateCaption } from '../../data/update-text';
import { ChangeCard } from '../../ui/change-card';
import { DateChip } from '../../ui/date-chip';
import { ExploreState } from './explore-state';
import { FilterPanel } from './filter-panel';

interface Section {
  id: 'now' | 'soon' | 'process';
  title: MessageKey;
  hint: MessageKey;
  items: Change[];
  variant: 'full' | 'dated';
}

const FIRST = 6;

@Component({
  selector: 'app-explore-page',
  imports: [RouterLink, NgIcon, HlmButton, HlmSheetImports, ChangeCard, DateChip, FilterPanel],
  providers: [ExploreState, provideIcons({ lucideSearch, lucideSlidersHorizontal, lucideX, lucideSparkles, lucideChevronRight })],
  template: `
    <div class="mx-auto flex max-w-[1360px] gap-7 px-4 pt-4 sm:px-6 lg:px-8 lg:pt-7">
      <aside class="hidden w-60 shrink-0 lg:block" [attr.aria-label]="i18n.t('filter.title')">
        <app-filter-panel />
      </aside>

      <div class="min-w-0 flex-1">
        <div class="flex gap-2">
          <div class="flex h-12 min-w-0 flex-1 items-center gap-2.5 rounded-2xl border bg-card px-3.5 text-muted-foreground focus-within:ring-3 focus-within:ring-ring/40">
            <ng-icon name="lucideSearch" class="shrink-0 text-lg" />
            <label for="q" class="sr-only">{{ i18n.t('search.label') }}</label>
            <input
              id="q"
              type="search"
              enterkeyhint="search"
              autocomplete="off"
              class="h-full min-w-0 flex-1 bg-transparent text-[15px] text-foreground outline-none placeholder:text-muted-foreground"
              [placeholder]="i18n.t('search.placeholder')"
              [value]="state.q()"
              (input)="state.q.set($any($event.target).value)"
            />
            @if (state.q()) {
              <button type="button" class="-mr-1.5 flex size-9 items-center justify-center rounded-lg hover:bg-muted" [attr.aria-label]="i18n.t('search.clear')" (click)="state.q.set('')">
                <ng-icon name="lucideX" />
              </button>
            }
          </div>
          <button
            type="button"
            class="relative flex h-12 shrink-0 items-center gap-2 rounded-2xl border bg-card px-3.5 text-sm font-medium lg:hidden"
            (click)="sheet.set(true)"
          >
            <ng-icon name="lucideSlidersHorizontal" class="text-lg" />
            <span class="sr-only sm:not-sr-only">{{ i18n.t('filter.open') }}</span>
            @if (state.activeCount()) {
              <span class="num flex size-5 items-center justify-center rounded-full bg-brand text-[11px] font-bold text-brand-foreground">{{ state.activeCount() }}</span>
            }
          </button>
        </div>

        <div class="lg:hidden">
          <div class="mt-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{{ i18n.t('filter.who') }}</div>
          <div class="no-scrollbar -mx-4 mt-2 flex gap-2 overflow-x-auto px-4 pb-1 sm:-mx-6 sm:px-6" role="group" [attr.aria-label]="i18n.t('filter.who')">
            <button
              type="button"
              class="h-9 shrink-0 rounded-full px-3.5 text-sm"
              [class]="state.who().length ? 'border bg-card font-medium' : 'bg-foreground font-semibold text-background'"
              [attr.aria-pressed]="!state.who().length"
              (click)="state.who.set([])"
            >
              {{ i18n.t('filter.everyone') }}
            </button>
            @for (w of who; track w) {
              <button
                type="button"
                class="h-9 shrink-0 rounded-full px-3.5 text-sm"
                [class]="state.who().includes(w) ? 'bg-foreground font-semibold text-background' : 'border bg-card font-medium'"
                [attr.aria-pressed]="state.who().includes(w)"
                (click)="state.who.set(state.toggle(state.who(), w))"
              >
                {{ i18n.pick(whoLabel[w]) }}
              </button>
            }
          </div>
        </div>

        @if (data.failed()) {
          <div role="alert" class="mt-6 rounded-2xl bg-pa-soft p-4 text-sm text-pa">
            <p>{{ i18n.t('state.error') }}</p>
            <button hlmBtn variant="outline" class="mt-3" (click)="data.retry()">{{ i18n.t('state.retry') }}</button>
          </div>
        } @else if (data.loading()) {
          <p class="mt-10 min-h-96 text-sm text-muted-foreground" aria-live="polite">{{ i18n.t('state.loading') }}</p>
        } @else {
          <div class="mt-4 grid grid-cols-3 gap-2 sm:gap-3">
            <button type="button" (click)="jump('now')" class="rounded-2xl text-left bg-ok-soft p-3 text-ok sm:p-4">
              <span class="num block text-2xl font-bold leading-tight">{{ state.stats().inForce }}</span>
              <span class="block text-xs font-medium sm:text-sm">{{ i18n.t('stats.inForce') }}</span>
            </button>
            <button type="button" (click)="jump('soon')" class="rounded-2xl text-left bg-ad-soft p-3 text-ad sm:p-4">
              <span class="num block text-2xl font-bold leading-tight">{{ state.stats().soon }}</span>
              <span class="block text-xs font-medium sm:text-sm">{{ i18n.t('stats.soon') }}</span>
            </button>
            <button type="button" (click)="jump('process')" class="rounded-2xl text-left bg-pa-soft p-3 text-pa sm:p-4">
              <span class="num block text-2xl font-bold leading-tight">{{ state.stats().process }}</span>
              <span class="block text-xs font-medium sm:text-sm">{{ i18n.t('stats.process') }}</span>
            </button>
          </div>

          @if (data.latest(); as u) {
            <a
              routerLink="/timeline"
              [queryParams]="{ pamja: 'updates', hapi: u.id }"
              class="mt-3 flex items-center gap-3 rounded-2xl border border-brand/25 bg-brand-soft p-3.5 text-sm text-brand transition-colors hover:border-brand/60 sm:p-4"
            >
              <ng-icon name="lucideSparkles" class="shrink-0 text-lg" aria-hidden="true" />
              <span class="min-w-0 flex-1 leading-snug">
                <span class="font-semibold">{{ i18n.t('update.banner', { date: i18n.date(u.date) }) }}</span>
                <span class="num"> · {{ updateText(u) }}</span>
              </span>
              <span class="hidden shrink-0 font-semibold sm:inline">{{ i18n.t('update.see') }}</span>
              <ng-icon name="lucideChevronRight" class="shrink-0" aria-hidden="true" />
            </a>
          }

          @if (!state.results().length) {
            <div class="mt-10 rounded-2xl border border-dashed p-8 text-center">
              <p class="text-base font-semibold">{{ i18n.t('empty.title') }}</p>
              <p class="mt-1 text-sm text-muted-foreground">{{ i18n.t('empty.body') }}</p>
              @if (state.activeCount() || state.q()) {
                <button hlmBtn variant="outline" class="mt-4" (click)="state.reset(); state.q.set('')">{{ i18n.t('filter.reset') }}</button>
              }
            </div>
          }

          @for (s of sections(); track s.id) {
            <section [id]="s.id" class="mt-7 scroll-mt-4" [attr.aria-labelledby]="s.id + '-h'">
              <div class="mb-3 flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                <h2 [id]="s.id + '-h'" class="text-lg font-bold tracking-tight sm:text-xl">{{ i18n.t(s.title) }}</h2>
                <span class="text-sm text-muted-foreground">{{ i18n.t(s.hint) }} · {{ countLabel(s.items.length) }}</span>
              </div>
              <ul class="grid gap-3 sm:grid-cols-2 sm:gap-4">
                @for (c of visible(s); track c.id) {
                  <li><app-change-card [change]="c" [variant]="s.variant" /></li>
                }
              </ul>
              @if (s.items.length > first) {
                <button hlmBtn variant="outline" class="mt-3 h-11 w-full sm:w-auto" (click)="toggleOpen(s.id)">
                  {{ open().has(s.id) ? i18n.t('list.showLess') : i18n.t('list.showAll', { n: s.items.length }) }}
                </button>
              }
            </section>
          }
        }
      </div>

      <aside class="hidden w-80 shrink-0 flex-col gap-4 xl:flex">
        @if (data.progress(); as p) {
          <section class="rounded-2xl border bg-card p-[18px]">
            <h2 class="text-[15px] font-bold">{{ i18n.t('aside.where') }}</h2>
            <p class="mt-1 text-[13px] text-muted-foreground">{{ i18n.t('aside.closed', { n: p.chapters_closed.length, total: p.chapters_total }) }}</p>
            <div class="mt-3 h-2.5 overflow-hidden rounded-full bg-dr-soft">
              <div class="h-full rounded-full bg-brand" [style.width.%]="(p.chapters_closed.length / p.chapters_total) * 100"></div>
            </div>
            <p class="mt-3 text-[13px] leading-relaxed text-muted-foreground">{{ i18n.lang() === 'sq' ? p.next_event_sq : p.next_event_en }}</p>
            <p class="mt-2 text-[13px] leading-relaxed text-muted-foreground">
              {{ i18n.t('aside.growth', { got: i18n.number(p.growth_plan.received_eur_m), total: i18n.number(p.growth_plan.total_eur_m) }) }}
            </p>
          </section>
        }
        @if (state.upcoming().length) {
          <section class="flex flex-col gap-3.5 rounded-2xl border bg-card p-[18px]">
            <h2 class="text-[15px] font-bold">{{ i18n.t('aside.upcoming') }}</h2>
            @for (c of state.upcoming(); track c.id) {
              <a [routerLink]="['/change', c.id]" class="flex items-center gap-3 rounded-lg hover:text-brand">
                <app-date-chip [date]="c.law.in_force!" />
                <span class="text-sm leading-snug">{{ heading(c) }}</span>
              </a>
            }
            <a routerLink="/dates" class="text-sm font-semibold text-brand hover:underline">{{ i18n.t('aside.allDates') }} →</a>
          </section>
        }
        @if (data.progress(); as p) {
          <p class="px-1 text-xs text-muted-foreground">{{ i18n.t('aside.updated', { date: i18n.date(p.as_of) }) }}</p>
        }
      </aside>
    </div>

    <hlm-sheet side="bottom" [state]="sheet() ? 'open' : 'closed'" (closed)="sheet.set(false)">
      <hlm-sheet-content *hlmSheetPortal="let ctx" class="max-h-[85dvh] gap-0 overflow-y-auto rounded-t-3xl p-0">
        <hlm-sheet-header class="px-5 pt-5">
          <h2 hlmSheetTitle>{{ i18n.t('filter.title') }}</h2>
        </hlm-sheet-header>
        <app-filter-panel class="px-5 pb-4 pt-2" />
        <div class="safe-bottom sticky bottom-0 border-t bg-background px-5 py-3">
          <button hlmBtn class="h-12 w-full text-[15px]" (click)="sheet.set(false)">
            {{ i18n.t('filter.show', { n: state.results().length }) }}
          </button>
        </div>
      </hlm-sheet-content>
    </hlm-sheet>
  `,
})
export class ExplorePage {
  protected readonly i18n = inject(I18n);
  protected readonly data = inject(DataStore);
  protected readonly state = inject(ExploreState);
  protected readonly who = WHO;
  protected readonly whoLabel = WHO_LABEL;
  protected readonly first = FIRST;
  protected readonly sheet = signal(false);
  protected readonly open = signal(new Set<string>());

  protected readonly sections = computed<Section[]>(() => {
    const g = this.state.groups();
    const all: Section[] = [
      { id: 'now', title: 'section.now', hint: 'section.nowHint', items: g.now, variant: 'full' },
      { id: 'soon', title: 'section.soon', hint: 'section.soonHint', items: g.soon, variant: 'dated' },
      { id: 'process', title: 'section.process', hint: 'section.processHint', items: g.process, variant: 'full' },
    ];
    return all.filter((s) => s.items.length);
  });

  protected visible(s: Section): Change[] {
    return this.open().has(s.id) ? s.items : s.items.slice(0, FIRST);
  }

  protected toggleOpen(id: string): void {
    this.open.update((set) => {
      const next = new Set(set);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  protected jump(id: string): void {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  protected updateText(u: HistoryEntry): string {
    return updateCaption(this.i18n, u);
  }

  protected countLabel(n: number): string {
    return n === 1 ? this.i18n.t('results.one') : this.i18n.t('results.count', { n });
  }

  protected heading(c: Change): string {
    return title(c, this.i18n.lang());
  }
}
