import { Component, computed, effect, inject, input } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { Router, RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideArrowLeft, lucideBookmark, lucideBookmarkCheck, lucideCircleCheck, lucideExternalLink } from '@ng-icons/lucide';
import { HlmButton } from '@spartan-ng/helm/button';
import { I18n } from '../../core/i18n/i18n';
import type { MessageKey } from '../../core/i18n/sq';
import { Saved } from '../../core/saved';
import { AREA_LABEL, CHAPTER_LABEL, CLUSTER_LABEL, WHO_LABEL } from '../../data/labels';
import { enables, summary, title } from '../../data/localize';
import type { Change, Confidence, SourceKind } from '../../data/model';
import { DataStore } from '../../data/store';
import { historyOf } from '../../data/koha';
import { fieldList, updateKindKey } from '../../data/update-text';
import { AreaIcon } from '../../ui/area-icon';
import { ChangeCard } from '../../ui/change-card';
import { StatusPill } from '../../ui/status-pill';

const CONF: Record<Confidence, { label: MessageKey; help: MessageKey; tone: string }> = {
  high: { label: 'conf.high', help: 'conf.highHelp', tone: 'bg-ok-soft text-ok' },
  medium: { label: 'conf.medium', help: 'conf.mediumHelp', tone: 'bg-pa-soft text-pa' },
  low: { label: 'conf.low', help: 'conf.lowHelp', tone: 'bg-dr-soft text-dr' },
};

const KIND: Record<SourceKind, MessageKey> = {
  official: 'src.official',
  eu: 'src.eu',
  ngo: 'src.ngo',
  media: 'src.media',
  other: 'src.other',
};

@Component({
  selector: 'app-change-page',
  imports: [RouterLink, NgIcon, HlmButton, AreaIcon, StatusPill, ChangeCard],
  providers: [provideIcons({ lucideArrowLeft, lucideBookmark, lucideBookmarkCheck, lucideCircleCheck, lucideExternalLink })],
  template: `
    <div class="mx-auto max-w-[1200px] px-4 pt-4 sm:px-6 lg:px-8 lg:pt-7">
      <button type="button" class="-ml-2 flex h-11 items-center gap-2 rounded-lg px-2 text-sm font-medium text-muted-foreground hover:text-foreground" (click)="back()">
        <ng-icon name="lucideArrowLeft" class="text-lg" />
        {{ i18n.t('detail.back') }}
      </button>

      @if (change(); as c) {
        <div class="mt-2 grid gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-10">
          <article class="min-w-0">
            <div class="flex flex-wrap items-center gap-2.5">
              <app-area-icon [area]="c.areas[0]" [size]="40" />
              <span class="text-sm text-muted-foreground">{{ areas() }}</span>
              <app-status-pill [status]="c.status" />
            </div>
            <h1 class="mt-4 text-2xl font-bold leading-tight tracking-tight sm:text-3xl">{{ heading() }}</h1>
            @if (when()) {
              <p class="mt-2 text-sm text-muted-foreground">{{ when() }}</p>
            }
            <button hlmBtn [variant]="isSaved() ? 'secondary' : 'outline'" class="mt-4 h-11 px-4" [attr.aria-pressed]="isSaved()" (click)="saved.toggle(c.id)">
              <ng-icon [name]="isSaved() ? 'lucideBookmarkCheck' : 'lucideBookmark'" class="text-lg" />
              {{ isSaved() ? i18n.t('detail.saved') : i18n.t('detail.save') }}
            </button>

            <section class="mt-8" aria-labelledby="enables-h">
              <h2 id="enables-h" class="text-lg font-bold">{{ i18n.t('detail.enables') }}</h2>
              <ul class="mt-3 flex flex-col gap-3">
                @for (line of lines(); track $index) {
                  <li class="flex gap-3 rounded-2xl bg-brand-soft/60 p-4 text-[15px] leading-relaxed">
                    <ng-icon name="lucideCircleCheck" class="mt-0.5 shrink-0 text-lg text-brand" />
                    <span>{{ line }}</span>
                  </li>
                }
              </ul>
            </section>

            <section class="mt-8" aria-labelledby="summary-h">
              <h2 id="summary-h" class="text-lg font-bold">{{ i18n.t('detail.summary') }}</h2>
              <p class="mt-2 text-[15px] leading-relaxed">{{ text() }}</p>
            </section>

            <section class="mt-8" aria-labelledby="who-h">
              <h2 id="who-h" class="text-lg font-bold">{{ i18n.t('detail.who') }}</h2>
              <div class="mt-3 flex flex-wrap gap-2">
                @for (w of c.who; track w) {
                  <a routerLink="/" [queryParams]="{ per: w }" class="flex h-9 items-center rounded-full border bg-card px-3.5 text-sm font-medium hover:border-foreground/30">
                    {{ i18n.pick(whoLabel[w]) }}
                  </a>
                }
              </div>
            </section>

            @if (c.notes || c.status_note) {
              <details class="mt-8 rounded-2xl border bg-card p-4">
                <summary class="cursor-pointer text-sm font-semibold">{{ i18n.t('detail.notes') }}</summary>
                @if (c.status_note) {
                  <p class="mt-3 text-sm leading-relaxed text-muted-foreground" lang="en">{{ c.status_note }}</p>
                }
                @if (c.notes) {
                  <p class="mt-3 text-sm leading-relaxed text-muted-foreground" lang="en">{{ c.notes }}</p>
                }
              </details>
            }
          </article>

          <aside class="flex min-w-0 flex-col gap-4">
            <section class="rounded-2xl border bg-card p-5" aria-labelledby="law-h">
              <h2 id="law-h" class="text-[15px] font-bold">{{ i18n.t('detail.law') }}</h2>
              @if (c.law.name_sq) {
                <p class="mt-2 text-sm leading-relaxed" lang="sq">{{ c.law.name_sq }}</p>
              }
              <dl class="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2 text-sm">
                <dt class="text-muted-foreground">{{ i18n.t('detail.number') }}</dt>
                <dd class="num font-medium">{{ c.law.number || i18n.t('detail.noNumber') }}</dd>
                @if (c.law.adopted) {
                  <dt class="text-muted-foreground">{{ i18n.t('detail.adopted') }}</dt>
                  <dd>{{ i18n.date(c.law.adopted) }}</dd>
                }
                @if (c.law.filed && (c.status === 'in_parliament' || c.status === 'draft')) {
                  <dt class="text-muted-foreground">{{ i18n.t(c.status === 'draft' ? 'detail.filed.draft' : 'detail.filed.in_parliament') }}</dt>
                  <dd>{{ i18n.date(c.law.filed) }}</dd>
                }
                @if (c.law.in_force) {
                  <dt class="text-muted-foreground">{{ i18n.t('detail.inForce') }}</dt>
                  <dd>{{ i18n.date(c.law.in_force) }}</dd>
                }
                @if (c.law.gazette) {
                  <dt class="text-muted-foreground">{{ i18n.t('detail.gazette') }}</dt>
                  <dd>{{ c.law.gazette }}</dd>
                }
                @if (c.law.eu_act) {
                  <dt class="text-muted-foreground">{{ i18n.t('detail.euAct') }}</dt>
                  <dd lang="en">{{ c.law.eu_act }}</dd>
                }
              </dl>
            </section>

            <section class="rounded-2xl border bg-card p-5" aria-labelledby="ch-h">
              <h2 id="ch-h" class="text-[15px] font-bold">{{ i18n.t('detail.chapters') }}</h2>
              <a [routerLink]="c.cluster ? ['/cluster', c.cluster] : ['/']" [queryParams]="c.cluster ? {} : { grupi: 0 }" class="mt-2 block text-sm font-medium text-brand hover:underline">
                {{ c.cluster ? i18n.t('detail.cluster', { n: c.cluster }) + ' · ' : '' }}{{ i18n.pick(clusterLabel[c.cluster]) }}
              </a>
              @if (c.chapters.length) {
                <ul class="mt-2 flex flex-col gap-1.5 text-sm">
                  @for (n of c.chapters; track n) {
                    <li><span class="num font-semibold">{{ n }}</span> · {{ i18n.pick(chapterLabel[n]) }}</li>
                  }
                </ul>
              }
            </section>

            <section class="rounded-2xl border bg-card p-5" aria-labelledby="conf-h">
              <h2 id="conf-h" class="flex items-center gap-2 text-[15px] font-bold">
                {{ i18n.t('detail.confidence') }}
                <span class="rounded-full px-2.5 py-0.5 text-xs font-semibold" [class]="conf().tone">{{ i18n.t(conf().label) }}</span>
              </h2>
              <p class="mt-2 text-sm leading-relaxed text-muted-foreground">{{ i18n.t(conf().help) }}</p>
            </section>

            <section class="rounded-2xl border bg-card p-5" aria-labelledby="src-h">
              <h2 id="src-h" class="text-[15px] font-bold">{{ i18n.t('detail.sources') }}</h2>
              <ul class="mt-3 flex flex-col gap-3">
                @for (s of c.sources; track s.url) {
                  <li>
                    <a [href]="s.url" target="_blank" rel="noopener noreferrer" class="group flex gap-2.5 text-sm">
                      <span class="mt-0.5 h-fit shrink-0 rounded-md bg-muted px-1.5 py-0.5 text-[11px] font-semibold text-muted-foreground">{{ i18n.t(kind[s.kind]) }}</span>
                      <span class="min-w-0 flex-1 leading-snug group-hover:underline">{{ s.title }}<span class="sr-only"> {{ i18n.t('detail.newTab') }}</span></span>
                      <ng-icon name="lucideExternalLink" class="mt-0.5 shrink-0 text-muted-foreground" aria-hidden="true" />
                    </a>
                  </li>
                }
              </ul>
            </section>
            @if (historyRows().length) {
              <section class="rounded-2xl border bg-card p-5" aria-labelledby="hist-h">
                <h2 id="hist-h" class="text-[15px] font-bold">{{ i18n.t('detail.history') }}</h2>
                <ol class="mt-3 flex flex-col gap-3 text-sm">
                  @for (h of historyRows(); track h.key) {
                    <li>
                      <a routerLink="/timeline" [queryParams]="{ pamja: 'updates', hapi: h.id }" class="group block leading-snug">
                        <span class="font-semibold group-hover:underline">{{ h.what }}</span>
                        <span class="text-muted-foreground"> · {{ h.date }} · {{ h.kind }}</span>
                        @if (h.fields) {
                          <span class="mt-0.5 block text-muted-foreground">{{ h.fields }}</span>
                        }
                      </a>
                    </li>
                  }
                </ol>
              </section>
            }
          </aside>
        </div>

        @if (related().length) {
          <section class="mt-10" aria-labelledby="rel-h">
            <h2 id="rel-h" class="mb-3 text-lg font-bold">{{ i18n.t('detail.related') }}</h2>
            <ul class="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
              @for (r of related(); track r.id) {
                <li><app-change-card [change]="r" /></li>
              }
            </ul>
          </section>
        }
      } @else if (data.loading()) {
        <p class="mt-10 min-h-96 text-sm text-muted-foreground" aria-live="polite">{{ i18n.t('state.loading') }}</p>
      } @else {
        <div class="mt-10 rounded-2xl border border-dashed p-8 text-center">
          <p class="font-semibold">{{ i18n.t('detail.notFound') }}</p>
          <a hlmBtn variant="outline" routerLink="/" class="mt-4">{{ i18n.t('saved.browse') }}</a>
        </div>
      }
    </div>
  `,
})
export class ChangePage {
  protected readonly i18n = inject(I18n);
  protected readonly data = inject(DataStore);
  protected readonly saved = inject(Saved);
  private readonly titleService = inject(Title);
  private readonly router = inject(Router);

  readonly id = input.required<string>();

  protected readonly whoLabel = WHO_LABEL;
  protected readonly clusterLabel = CLUSTER_LABEL;
  protected readonly chapterLabel = CHAPTER_LABEL;
  protected readonly kind = KIND;

  protected readonly change = computed<Change | undefined>(() => this.data.byId().get(this.id()));
  protected readonly heading = computed(() => {
    const c = this.change();
    return c ? title(c, this.i18n.lang()) : '';
  });
  protected readonly lines = computed(() => {
    const c = this.change();
    return c ? enables(c, this.i18n.lang()) : [];
  });
  protected readonly text = computed(() => {
    const c = this.change();
    return c ? summary(c, this.i18n.lang()) : '';
  });
  protected readonly areas = computed(() => (this.change()?.areas ?? []).map((a) => this.i18n.pick(AREA_LABEL[a])).join(' · '));
  protected readonly isSaved = computed(() => this.saved.list().includes(this.id()));
  protected readonly conf = computed(() => CONF[this.change()?.confidence ?? 'medium']);

  /** "Adopted 29 October 2026 · in force from 11 May 2027". */
  protected readonly when = computed(() => {
    const c = this.change();
    if (!c) return '';
    const parts: string[] = [];
    if (c.law.adopted) parts.push(`${this.i18n.t('detail.adopted')} ${this.i18n.date(c.law.adopted)}`);
    if (c.law.in_force) parts.push(`${this.i18n.t('detail.inForce').toLowerCase()} ${this.i18n.date(c.law.in_force)}`);
    return parts.join(' · ');
  });

  /** Up to three other changes from the same first chapter (or cluster when it has none). */
  /** When this change was added to the site and what later updates changed in it. */
  protected readonly historyRows = computed(() => {
    const c = this.change();
    if (!c) return [];
    return historyOf(this.data.history(), c.id).map((h) => ({
      key: h.entry.id + (h.added ? ':a' : ':c'),
      id: h.entry.id,
      what: this.i18n.t(h.added ? 'detail.history.added' : 'detail.history.changed'),
      date: this.i18n.date(h.entry.date),
      kind: this.i18n.t(updateKindKey(h.entry)),
      fields: h.added ? '' : fieldList(this.i18n, h.fields, h.entry.changed.find((x) => x.id === c.id)?.status),
    }));
  });

  protected readonly related = computed(() => {
    const c = this.change();
    if (!c) return [];
    const ch = c.chapters[0];
    return this.data
      .changes()
      .filter((x) => x.id !== c.id && (ch ? x.chapters.includes(ch) : x.cluster === c.cluster))
      .slice(0, 3);
  });

  constructor() {
    effect(() => {
      const h = this.heading();
      if (h) this.titleService.setTitle(`${h} · ${this.i18n.t('app.name')}`);
    });
  }

  protected back(): void {
    // Back to the filtered list when we came from it; home when the page was opened directly.
    if (this.router.lastSuccessfulNavigation()?.previousNavigation) history.back();
    else void this.router.navigateByUrl('/');
  }
}
