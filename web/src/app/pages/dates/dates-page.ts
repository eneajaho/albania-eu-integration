import { NgTemplateOutlet } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18n } from '../../core/i18n/i18n';
import type { MessageKey } from '../../core/i18n/sq';
import { datedItems, type DatedItem } from '../../data/filters';
import { detail, enables, title } from '../../data/localize';
import type { TimelineKind } from '../../data/model';
import { DataStore } from '../../data/store';
import { DateChip } from '../../ui/date-chip';

const TONE: Record<TimelineKind | 'law', string> = {
  law: 'bg-ad-soft text-ad',
  milestone: 'bg-brand-soft text-brand',
  'cluster-opened': 'bg-ok-soft text-ok',
  'chapter-closed': 'bg-ok-soft text-ok',
  funding: 'bg-pa-soft text-pa',
  report: 'bg-dr-soft text-dr',
};

interface Row {
  key: string;
  date: string;
  kind: MessageKey;
  tone: string;
  title: string;
  text: string;
  link: string[] | null;
}

@Component({
  selector: 'app-dates-page',
  imports: [NgTemplateOutlet, RouterLink, DateChip],
  template: `
    <div class="mx-auto max-w-[860px] px-4 pt-5 sm:px-6 lg:pt-8">
      <h1 class="text-2xl font-bold tracking-tight sm:text-[26px]">{{ i18n.t('dates.title') }}</h1>
      <p class="mt-1 text-sm text-muted-foreground">{{ i18n.t('dates.intro') }}</p>

      @if (data.loading()) {
        <p class="mt-10 min-h-96 text-sm text-muted-foreground" aria-live="polite">{{ i18n.t('state.loading') }}</p>
      } @else {
        <section class="mt-7" aria-labelledby="ahead-h">
          <h2 id="ahead-h" class="flex items-baseline gap-3 text-lg font-bold">
            {{ i18n.t('dates.ahead') }}
            <span class="text-sm font-normal text-muted-foreground">{{ i18n.t('dates.today') }}: {{ i18n.date(data.today) }}</span>
          </h2>
          <ol class="mt-3 flex flex-col gap-3">
            @for (r of ahead(); track r.key) {
              <li><ng-container *ngTemplateOutlet="row; context: { $implicit: r }" /></li>
            }
          </ol>
        </section>

        <section class="mt-10" aria-labelledby="past-h">
          <h2 id="past-h" class="text-lg font-bold">{{ i18n.t('dates.past') }}</h2>
          <ol class="mt-3 flex flex-col gap-3">
            @for (r of past(); track r.key) {
              <li><ng-container *ngTemplateOutlet="row; context: { $implicit: r }" /></li>
            }
          </ol>
        </section>
      }
    </div>

    <ng-template #row let-r>
      @if (r.link) {
        <a [routerLink]="r.link" class="flex gap-3.5 rounded-2xl border bg-card p-4 transition-colors hover:border-foreground/20">
          <ng-container *ngTemplateOutlet="inner; context: { $implicit: r }" />
        </a>
      } @else {
        <div class="flex gap-3.5 rounded-2xl border bg-card p-4">
          <ng-container *ngTemplateOutlet="inner; context: { $implicit: r }" />
        </div>
      }
    </ng-template>

    <ng-template #inner let-r>
      <app-date-chip [date]="r.date" [tone]="r.tone" />
      <span class="min-w-0 flex-1">
        <span class="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">{{ i18n.t(r.kind) }}</span>
        <span class="mt-0.5 block text-[15px] font-semibold leading-snug">{{ r.title }}</span>
        @if (r.text) {
          <span class="mt-1 block text-sm leading-relaxed text-muted-foreground">{{ r.text }}</span>
        }
      </span>
    </ng-template>
  `,
})
export class DatesPage {
  protected readonly i18n = inject(I18n);
  protected readonly data = inject(DataStore);

  private readonly items = computed(() => datedItems(this.data.changes(), this.data.timeline(), this.data.today));
  protected readonly ahead = computed(() => this.items().ahead.map((i) => this.row(i)));
  protected readonly past = computed(() => this.items().past.map((i) => this.row(i)));

  private row(i: DatedItem): Row {
    const lang = this.i18n.lang();
    if (i.kind === 'law') {
      return {
        key: 'law:' + i.change.id,
        date: i.date,
        kind: 'kind.law',
        tone: TONE.law,
        title: title(i.change, lang),
        text: enables(i.change, lang)[0] ?? '',
        link: ['/change', i.change.id],
      };
    }
    return {
      key: 'ev:' + i.date + i.event.title_en,
      date: i.date,
      kind: ('kind.' + i.event.kind) as MessageKey,
      tone: TONE[i.event.kind] ?? TONE.milestone,
      title: title(i.event, lang),
      text: detail(i.event, lang),
      link: null,
    };
  }
}
