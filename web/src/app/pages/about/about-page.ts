import { Component, inject } from '@angular/core';
import { Logo } from '../../layout/logo';
import { I18n, type Lang } from '../../core/i18n/i18n';
import { Theme, type ThemeMode } from '../../core/theme';
import { DataStore } from '../../data/store';

@Component({
  selector: 'app-about-page',
  imports: [Logo],
  template: `
    <div class="mx-auto max-w-[760px] px-4 pt-5 sm:px-6 lg:pt-8">
      <div class="flex items-center gap-3">
        <app-logo [size]="48" />
        <h1 class="text-2xl font-bold tracking-tight sm:text-[26px]">{{ i18n.t('about.title') }}</h1>
      </div>
      <p class="mt-5 text-[15px] leading-relaxed">{{ i18n.t('about.what') }}</p>
      <p class="mt-3 text-[15px] leading-relaxed text-muted-foreground">{{ i18n.t('about.scope') }}</p>

      <section class="mt-8 rounded-2xl border bg-card p-5" aria-labelledby="data-h">
        <h2 id="data-h" class="font-bold">{{ i18n.t('about.data') }}</h2>
        @let n = data.counts();
        <p class="mt-2 text-sm leading-relaxed">
          {{ i18n.t('about.counts', { n: n.all, f: n.in_force, a: n.adopted, p: n.in_parliament, d: n.draft }) }}
        </p>
        @if (data.progress(); as p) {
          <p class="mt-2 text-sm text-muted-foreground">{{ i18n.t('aside.closed', { n: p.chapters_closed.length, total: p.chapters_total }) }}</p>
          <p class="mt-1 text-sm text-muted-foreground">
            {{ i18n.t('aside.growth', { got: i18n.number(p.growth_plan.received_eur_m), total: i18n.number(p.growth_plan.total_eur_m) }) }}
          </p>
          <p class="mt-1 text-sm text-muted-foreground">{{ i18n.t('aside.updated', { date: i18n.date(p.as_of) }) }}</p>
        }
        <p class="mt-3 text-sm leading-relaxed text-muted-foreground">{{ i18n.t('about.sources') }}</p>
      </section>

      <section class="mt-4 rounded-2xl border bg-card p-5" aria-labelledby="upd-h">
        <h2 id="upd-h" class="font-bold">{{ i18n.t('about.updates') }}</h2>
        <p class="mt-2 text-sm leading-relaxed text-muted-foreground">{{ i18n.t('about.updatesBody') }}</p>
      </section>

      <section class="mt-4 rounded-2xl border bg-card p-5" aria-labelledby="oss-h">
        <h2 id="oss-h" class="font-bold">{{ i18n.t('about.open') }}</h2>
        <p class="mt-2 text-sm leading-relaxed text-muted-foreground">{{ i18n.t('about.openBody') }}</p>
        <div class="mt-3 flex flex-wrap gap-2">
          <a [href]="repo" target="_blank" rel="noopener noreferrer" class="inline-flex h-10 items-center rounded-xl border px-3.5 text-sm font-medium transition-colors hover:bg-muted">
            {{ i18n.t('about.code') }}<span class="sr-only"> {{ i18n.t('detail.newTab') }}</span>
          </a>
          <a [href]="repo + '/issues/new/choose'" target="_blank" rel="noopener noreferrer" class="inline-flex h-10 items-center rounded-xl border px-3.5 text-sm font-medium transition-colors hover:bg-muted">
            {{ i18n.t('about.report') }}<span class="sr-only"> {{ i18n.t('detail.newTab') }}</span>
          </a>
        </div>
      </section>

      <section class="mt-4 rounded-2xl border bg-card p-5" aria-labelledby="set-h">
        <h2 id="set-h" class="font-bold">{{ i18n.t('about.settings') }}</h2>
        <fieldset class="mt-4">
          <legend class="mb-2 text-sm font-medium">{{ i18n.t('lang.label') }}</legend>
          <div class="inline-flex rounded-xl bg-muted p-1">
            @for (l of langs; track l.id) {
              <button
                type="button"
                class="h-10 rounded-lg px-4 text-sm font-medium"
                [class]="i18n.lang() === l.id ? 'bg-card font-semibold shadow-xs' : 'text-muted-foreground'"
                [attr.aria-pressed]="i18n.lang() === l.id"
                (click)="i18n.set(l.id)"
              >
                {{ l.label }}
              </button>
            }
          </div>
        </fieldset>
        <fieldset class="mt-4">
          <legend class="mb-2 text-sm font-medium">{{ i18n.t('theme.label') }}</legend>
          <div class="inline-flex flex-wrap rounded-xl bg-muted p-1">
            @for (m of modes; track m) {
              <button
                type="button"
                class="h-10 rounded-lg px-4 text-sm font-medium"
                [class]="theme.mode() === m ? 'bg-card font-semibold shadow-xs' : 'text-muted-foreground'"
                [attr.aria-pressed]="theme.mode() === m"
                (click)="theme.set(m)"
              >
                {{ i18n.t(m === 'light' ? 'theme.light' : m === 'dark' ? 'theme.dark' : 'theme.system') }}
              </button>
            }
          </div>
        </fieldset>
      </section>

      <section class="mt-4 rounded-2xl border bg-card p-5" aria-labelledby="inst-h">
        <h2 id="inst-h" class="font-bold">{{ i18n.t('about.install') }}</h2>
        <p class="mt-2 text-sm leading-relaxed text-muted-foreground">{{ i18n.t('about.installBody') }}</p>
      </section>

      <p class="mt-6 rounded-2xl bg-pa-soft p-4 text-sm leading-relaxed text-pa">{{ i18n.t('about.disclaimer') }}</p>
    </div>
  `,
})
export class AboutPage {
  protected readonly i18n = inject(I18n);
  protected readonly theme = inject(Theme);
  protected readonly data = inject(DataStore);
  protected readonly repo = 'https://github.com/eneajaho/albania-eu-integration';
  protected readonly langs: { id: Lang; label: string }[] = [
    { id: 'sq', label: 'Shqip' },
    { id: 'en', label: 'English' },
  ];
  protected readonly modes: ThemeMode[] = ['light', 'dark', 'system'];
}
