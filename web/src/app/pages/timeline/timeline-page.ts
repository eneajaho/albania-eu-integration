import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideChevronLeft, lucideChevronRight } from '@ng-icons/lucide';
import { linkedQueryParam } from 'ngxtension/linked-query-param';
import { I18n } from '../../core/i18n/i18n';
import type { MessageKey } from '../../core/i18n/sq';
import {
  BEFORE,
  beforeCount,
  chunk,
  kohaItems,
  monthSteps,
  nearestFilled,
  touched,
  type KohaItem,
  type LawStep,
} from '../../data/koha';
import { CHAPTER_LABEL } from '../../data/labels';
import { detail, enables, title } from '../../data/localize';
import type { HistoryChange, HistoryEntry, TimelineKind } from '../../data/model';
import { DataStore } from '../../data/store';
import { fieldList, updateCaption, updateKindKey } from '../../data/update-text';
import { ChangeCard } from '../../ui/change-card';
import { DateChip } from '../../ui/date-chip';
import { StatusPill } from '../../ui/status-pill';
import { StepStrip, type StripStep } from '../../ui/step-strip';

type View = 'laws' | 'updates';

const TONE: Record<LawStep | TimelineKind, string> = {
  in_force: 'bg-ok-soft text-ok',
  adopted: 'bg-ad-soft text-ad',
  filed: 'bg-pa-soft text-pa',
  milestone: 'bg-brand-soft text-brand',
  'cluster-opened': 'bg-ok-soft text-ok',
  'chapter-closed': 'bg-ok-soft text-ok',
  funding: 'bg-pa-soft text-pa',
  report: 'bg-dr-soft text-dr',
};

const GROUPS = [
  { key: 'events', label: 'koha.group.events' },
  { key: 'in_force', label: 'koha.group.in_force' },
  { key: 'adopted', label: 'koha.group.adopted' },
  { key: 'filed', label: 'koha.group.filed' },
] as const;

const PAGE = 12;

@Component({
  selector: 'app-timeline-page',
  imports: [NgTemplateOutlet, RouterLink, NgIcon, StepStrip, ChangeCard, DateChip, StatusPill],
  providers: [provideIcons({ lucideChevronLeft, lucideChevronRight })],
  template: `
    <div class="mx-auto max-w-[960px] px-4 pt-5 sm:px-6 lg:pt-8">
      <h1 class="text-2xl font-bold tracking-tight sm:text-[26px]">{{ i18n.t('koha.title') }}</h1>
      <p class="mt-1 max-w-[680px] text-sm leading-relaxed text-muted-foreground">{{ i18n.t('koha.intro') }}</p>

      <div class="mt-5 grid grid-cols-2 gap-1 rounded-xl bg-muted p-1 sm:inline-grid" role="group" [attr.aria-label]="i18n.t('koha.view')">
        @for (v of views; track v.key) {
          <button
            type="button"
            class="h-10 rounded-lg px-4 text-sm transition-colors"
            [class]="view() === v.key ? 'bg-card font-semibold shadow-sm' : 'font-medium text-muted-foreground hover:text-foreground'"
            [attr.aria-pressed]="view() === v.key"
            (click)="view.set(v.key)"
          >
            {{ i18n.t(v.label) }}
          </button>
        }
      </div>

      @if (data.loading()) {
        <p class="mt-10 min-h-96 text-sm text-muted-foreground" aria-live="polite">{{ i18n.t('state.loading') }}</p>
      } @else if (view() === 'laws') {
        <section class="mt-4 rounded-2xl border bg-card p-4 sm:p-5" [attr.aria-label]="i18n.t('koha.slider')">
          <div class="mb-3 flex items-center gap-2">
            @if (before()) {
              <button
                type="button"
                class="h-9 rounded-lg border px-3 text-[13px] transition-colors"
                [class]="monthKey() === BEFORE ? 'border-brand bg-brand-soft font-semibold text-brand' : 'font-medium hover:bg-muted'"
                [attr.aria-pressed]="monthKey() === BEFORE"
                (click)="month.set(BEFORE)"
              >
                {{ i18n.t('koha.before') }} <span class="num text-muted-foreground">· {{ before() }}</span>
              </button>
            }
            <span class="flex-1"></span>
            <button type="button" class="flex size-10 items-center justify-center rounded-lg border transition-colors hover:bg-muted disabled:opacity-40" [disabled]="!prevMonth()" [attr.aria-label]="i18n.t('koha.prev')" (click)="month.set(prevMonth())">
              <ng-icon name="lucideChevronLeft" class="text-lg" />
            </button>
            <button type="button" class="flex size-10 items-center justify-center rounded-lg border transition-colors hover:bg-muted disabled:opacity-40" [disabled]="!nextMonth()" [attr.aria-label]="i18n.t('koha.next')" (click)="month.set(nextMonth())">
              <ng-icon name="lucideChevronRight" class="text-lg" />
            </button>
          </div>
          <app-step-strip [steps]="monthStrip()" [selected]="monthKey()" [ariaLabel]="i18n.t('koha.slider')" (pick)="month.set($event)" />
          <p class="mt-2 text-xs leading-relaxed text-muted-foreground">{{ i18n.t('koha.legend') }}</p>
        </section>

        @let m = current();
        <section class="mt-8" aria-labelledby="month-h" aria-live="polite">
          <h2 id="month-h" class="text-xl font-bold capitalize tracking-tight">{{ monthLabel(monthKey()) }}</h2>
          <p class="num mt-0.5 text-sm text-muted-foreground">{{ itemsCaption(m.total) }}</p>

          @if (!m.total && !m.yearOnly.length) {
            <p class="mt-6 rounded-2xl border border-dashed p-6 text-center text-sm text-muted-foreground">{{ i18n.t('koha.empty') }}</p>
          }
          @for (g of groups; track g.key) {
            @if (m[g.key].length) {
              <h3 class="mt-6 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {{ i18n.t(g.label) }} <span class="num">· {{ m[g.key].length }}</span>
              </h3>
              <ol class="mt-3 flex flex-col gap-3">
                @for (it of m[g.key]; track key(it)) {
                  <li><ng-container *ngTemplateOutlet="row; context: { $implicit: it }" /></li>
                }
              </ol>
            }
          }
          @if (m.yearOnly.length) {
            <details class="mt-6 rounded-2xl border bg-card">
              <summary class="cursor-pointer p-4 text-sm font-medium">{{ yearOnlyLabel(m.yearOnly.length) }}</summary>
              <ol class="flex flex-col gap-3 px-4 pb-4">
                @for (it of m.yearOnly; track key(it)) {
                  <li><ng-container *ngTemplateOutlet="row; context: { $implicit: it }" /></li>
                }
              </ol>
            </details>
          }
        </section>
      } @else {
        <section class="mt-4 rounded-2xl border bg-card p-4 sm:p-5" [attr.aria-label]="i18n.t('koha.sliderUpdates')">
          <div class="mb-3 flex items-center justify-end gap-2">
            <button type="button" class="flex size-10 items-center justify-center rounded-lg border transition-colors hover:bg-muted disabled:opacity-40" [disabled]="!prevUpdate()" [attr.aria-label]="i18n.t('koha.prevUpdate')" (click)="update.set(prevUpdate())">
              <ng-icon name="lucideChevronLeft" class="text-lg" />
            </button>
            <button type="button" class="flex size-10 items-center justify-center rounded-lg border transition-colors hover:bg-muted disabled:opacity-40" [disabled]="!nextUpdate()" [attr.aria-label]="i18n.t('koha.nextUpdate')" (click)="update.set(nextUpdate())">
              <ng-icon name="lucideChevronRight" class="text-lg" />
            </button>
          </div>
          <app-step-strip [steps]="updateStrip()" [selected]="entry()?.id ?? null" [ariaLabel]="i18n.t('koha.sliderUpdates')" (pick)="update.set($event)" />
          <p class="mt-2 text-xs leading-relaxed text-muted-foreground">{{ i18n.t('koha.legendUpdates') }}</p>
        </section>

        @if (entry(); as e) {
          <section class="mt-8" aria-labelledby="upd-h" aria-live="polite">
            <h2 id="upd-h" class="text-xl font-bold tracking-tight">{{ i18n.date(e.date) }} · {{ i18n.t(kindKey(e)) }}</h2>
            <p class="num mt-0.5 text-sm text-muted-foreground">{{ updateCaption(e) }}</p>
            <p class="num mt-0.5 text-xs text-muted-foreground">{{ i18n.t('update.total', { n: e.total }) }}</p>

            @if (e.chapters_closed.length) {
              <h3 class="mt-6 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{{ i18n.t('update.h.closed') }}</h3>
              <ul class="mt-3 flex flex-wrap gap-2">
                @for (n of e.chapters_closed; track n) {
                  <li class="rounded-xl bg-ok-soft px-3 py-2 text-sm font-semibold text-ok"><span class="num">{{ n }}</span> · {{ chapterName(n) }}</li>
                }
              </ul>
            }

            @if (e.timeline_added.length) {
              <h3 class="mt-6 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{{ i18n.t('update.h.events') }}</h3>
              <ol class="mt-3 flex flex-col gap-3">
                @for (ev of e.timeline_added; track ev.date + ev.title_en) {
                  <li class="flex items-center gap-3.5 rounded-2xl border bg-card p-4">
                    <app-date-chip [date]="ev.date" [tone]="tone(ev.kind)" />
                    <span class="text-[15px] font-semibold leading-snug">{{ title(ev) }}</span>
                  </li>
                }
              </ol>
            }

            @if (e.added.length) {
              <h3 class="mt-6 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {{ i18n.t('update.h.added') }} <span class="num">· {{ e.added.length }}</span>
              </h3>
              <ul class="mt-3 grid gap-3 sm:grid-cols-2 sm:gap-4">
                @for (a of page(e, 'added', e.added); track a.id) {
                  <li>
                    @if (data.byId().get(a.id); as c) {
                      <app-change-card [change]="c" />
                    } @else {
                      <div class="h-full rounded-2xl border border-dashed p-4 text-sm">
                        <span class="block font-semibold">{{ title(a) }}</span>
                        <span class="mt-1 block text-muted-foreground">{{ i18n.t('update.gone') }}</span>
                      </div>
                    }
                  </li>
                }
              </ul>
              <ng-container *ngTemplateOutlet="more; context: { e, part: 'added', n: e.added.length }" />
            }

            @if (e.changed.length) {
              <h3 class="mt-6 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {{ i18n.t('update.h.changed') }} <span class="num">· {{ e.changed.length }}</span>
              </h3>
              <ul class="mt-3 flex flex-col gap-3">
                @for (ch of page(e, 'changed', e.changed); track ch.id) {
                  <li>
                    @if (data.byId().get(ch.id); as c) {
                      <a [routerLink]="['/change', c.id]" class="flex items-start gap-3 rounded-2xl border bg-card p-4 transition-colors hover:border-foreground/20">
                        <span class="min-w-0 flex-1">
                          <span class="block text-[15px] font-semibold leading-snug">{{ title(c) }}</span>
                          <span class="mt-1 block text-sm text-muted-foreground">{{ whatChanged(ch) }}</span>
                        </span>
                        <app-status-pill [status]="c.status" />
                      </a>
                    } @else {
                      <div class="rounded-2xl border border-dashed p-4 text-sm">{{ ch.id }} · {{ i18n.t('update.gone') }}</div>
                    }
                  </li>
                }
              </ul>
              <ng-container *ngTemplateOutlet="more; context: { e, part: 'changed', n: e.changed.length }" />
            }

            @if (e.removed.length) {
              <h3 class="mt-6 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{{ i18n.t('update.h.removed') }}</h3>
              <ul class="mt-3 flex flex-col gap-2 text-sm">
                @for (r of e.removed; track r.id) {
                  <li class="rounded-xl border border-dashed p-3 text-muted-foreground line-through">{{ title(r) }}</li>
                }
              </ul>
            }
          </section>
        }
      }
    </div>

    <ng-template #more let-e="e" let-part="part" let-n="n">
      @if (n > PAGE && !isOpen(e, part)) {
        <button type="button" class="mt-3 h-11 w-full rounded-xl border text-sm font-medium transition-colors hover:bg-muted" (click)="open(e, part)">
          {{ i18n.t('update.showAll', { n }) }}
        </button>
      }
    </ng-template>

    <ng-template #row let-it>
      @if (it.kind === 'law') {
        <a [routerLink]="['/change', it.change.id]" class="flex items-start gap-3.5 rounded-2xl border bg-card p-4 transition-colors hover:border-foreground/20">
          <app-date-chip [date]="it.date" [tone]="tone(it.step)" />
          <span class="min-w-0 flex-1">
            <span class="flex flex-col-reverse items-start gap-1.5 sm:flex-row sm:gap-2">
              <span class="min-w-0 flex-1 text-[15px] font-semibold leading-snug">{{ title(it.change) }}</span>
              <app-status-pill [status]="it.change.status" />
            </span>
            @if (firstEnables(it); as text) {
              <span class="mt-1 line-clamp-2 block text-sm leading-relaxed text-muted-foreground">{{ text }}</span>
            }
          </span>
        </a>
      } @else {
        <div class="flex items-start gap-3.5 rounded-2xl border bg-card p-4">
          <app-date-chip [date]="it.date" [tone]="tone(it.event.kind)" />
          <span class="min-w-0 flex-1">
            <span class="block text-[15px] font-semibold leading-snug">{{ title(it.event) }}</span>
            <span class="mt-1 block text-sm leading-relaxed text-muted-foreground">{{ eventDetail(it) }}</span>
          </span>
        </div>
      }
    </ng-template>
  `,
})
export class TimelinePage {
  protected readonly i18n = inject(I18n);
  protected readonly data = inject(DataStore);
  protected readonly BEFORE = BEFORE;
  protected readonly PAGE = PAGE;
  protected readonly groups = GROUPS;
  protected readonly views: { key: View; label: MessageKey }[] = [
    { key: 'laws', label: 'koha.view.laws' },
    { key: 'updates', label: 'koha.view.updates' },
  ];

  readonly view = linkedQueryParam<View>('pamja', {
    parse: (v) => (v === 'updates' ? 'updates' : 'laws'),
    stringify: (v) => (v === 'updates' ? 'updates' : null),
  });
  readonly month = linkedQueryParam<string | null>('muaji', {
    parse: (v) => (v && (v === BEFORE || /^\d{4}-\d{2}$/.test(v)) ? v : null),
    stringify: (v) => v,
  });
  readonly update = linkedQueryParam<string | null>('hapi', { parse: (v) => v, stringify: (v) => v });

  // ---------- laws by month ----------
  private readonly items = computed(() => kohaItems(this.data.changes(), this.data.timeline()));
  private readonly steps = computed(() => monthSteps(this.items(), this.data.today));
  protected readonly before = computed(() => beforeCount(this.items()));

  protected readonly monthKey = computed(() => {
    const m = this.month();
    if (m === BEFORE && this.before()) return BEFORE;
    if (m && this.steps().some((s) => s.key === m)) return m;
    return this.data.today.slice(0, 7);
  });
  protected readonly current = computed(() => chunk(this.items(), this.monthKey()));

  protected readonly monthStrip = computed<StripStep[]>(() =>
    this.steps().map((s) => ({
      ...s,
      label: this.monthLabel(s.key),
      caption: this.itemsCaption(s.count) + (s.future ? ` · ${this.i18n.t('koha.future')}` : ''),
      tick: s.key.endsWith('-01') ? s.key.slice(0, 4) : undefined,
    })),
  );

  protected readonly prevMonth = computed(() => {
    const k = this.monthKey();
    if (k === BEFORE) return null;
    return nearestFilled(this.steps(), k, -1) ?? (this.before() ? BEFORE : null);
  });
  protected readonly nextMonth = computed(() => {
    const k = this.monthKey();
    if (k === BEFORE) return this.steps().find((s) => s.count)?.key ?? null;
    return nearestFilled(this.steps(), k, 1);
  });

  // ---------- Site updates ----------
  protected readonly entry = computed(() => {
    const h = this.data.history();
    return h.find((e) => e.id === this.update()) ?? h.at(-1) ?? null;
  });
  protected readonly updateStrip = computed<StripStep[]>(() =>
    this.data.history().map((e) => {
      const [, m, d] = e.date.split('-').map(Number);
      return {
        key: e.id,
        count: touched(e),
        future: false,
        label: `${this.i18n.date(e.date)} · ${this.i18n.t(this.kindKey(e))}`,
        caption: this.updateCaption(e),
        tick: `${d} ${this.i18n.monthShort(2000, m)}`,
      };
    }),
  );
  private readonly entryIndex = computed(() => this.data.history().findIndex((e) => e.id === this.entry()?.id));
  protected readonly prevUpdate = computed(() => this.data.history()[this.entryIndex() - 1]?.id ?? null);
  protected readonly nextUpdate = computed(() => {
    const i = this.entryIndex();
    return i < 0 ? null : (this.data.history()[i + 1]?.id ?? null);
  });

  private readonly opened = signal(new Set<string>());

  // ---------- helpers ----------
  protected title(x: { title_sq: string; title_en: string }): string {
    return title(x, this.i18n.lang());
  }

  protected monthLabel(key: string): string {
    if (key === BEFORE) return this.i18n.t('koha.beforeLong');
    const [y, m] = key.split('-').map(Number);
    return `${this.i18n.monthLong(y, m)} ${y}`;
  }

  protected itemsCaption(n: number): string {
    return n === 1 ? this.i18n.t('koha.items.one') : this.i18n.t('koha.items', { n });
  }

  protected yearOnlyLabel(n: number): string {
    const year = this.monthKey().slice(0, 4);
    return n === 1 ? this.i18n.t('koha.yearOnly.one', { year }) : this.i18n.t('koha.yearOnly', { n, year });
  }

  protected kindKey(e: HistoryEntry): MessageKey {
    return updateKindKey(e);
  }

  protected updateCaption(e: HistoryEntry): string {
    return updateCaption(this.i18n, e);
  }

  protected whatChanged(ch: HistoryChange): string {
    return this.i18n.t('update.what', { list: fieldList(this.i18n, ch.fields, ch.status) });
  }

  protected chapterName(n: number): string {
    return CHAPTER_LABEL[n] ? this.i18n.pick(CHAPTER_LABEL[n]) : '';
  }

  protected tone(k: LawStep | TimelineKind): string {
    return TONE[k] ?? TONE.milestone;
  }

  protected key(it: KohaItem): string {
    return it.kind === 'law' ? `${it.step}:${it.change.id}` : `ev:${it.date}:${it.event.title_en}`;
  }

  protected firstEnables(it: KohaItem): string {
    return it.kind === 'law' ? (enables(it.change, this.i18n.lang())[0] ?? '') : '';
  }

  protected eventDetail(it: KohaItem): string {
    return it.kind === 'event' ? detail(it.event, this.i18n.lang()) : '';
  }

  protected page<T>(e: HistoryEntry, part: string, list: T[]): T[] {
    return this.isOpen(e, part) ? list : list.slice(0, PAGE);
  }

  protected isOpen(e: HistoryEntry, part: string): boolean {
    return this.opened().has(`${e.id}:${part}`);
  }

  protected open(e: HistoryEntry, part: string): void {
    this.opened.update((s) => new Set(s).add(`${e.id}:${part}`));
  }
}
