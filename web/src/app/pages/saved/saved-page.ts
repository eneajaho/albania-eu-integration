import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideBookmark } from '@ng-icons/lucide';
import { HlmButton } from '@spartan-ng/helm/button';
import { I18n } from '../../core/i18n/i18n';
import { Saved } from '../../core/saved';
import type { Change } from '../../data/model';
import { DataStore } from '../../data/store';
import { ChangeCard } from '../../ui/change-card';

@Component({
  selector: 'app-saved-page',
  imports: [RouterLink, NgIcon, HlmButton, ChangeCard],
  providers: [provideIcons({ lucideBookmark })],
  template: `
    <div class="mx-auto max-w-[1100px] px-4 pt-5 sm:px-6 lg:px-8 lg:pt-8">
      <h1 class="text-2xl font-bold tracking-tight sm:text-[26px]">{{ i18n.t('saved.title') }}</h1>
      @if (data.loading()) {
        <p class="mt-10 min-h-96 text-sm text-muted-foreground" aria-live="polite">{{ i18n.t('state.loading') }}</p>
      } @else if (items().length) {
        <ul class="mt-5 grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
          @for (c of items(); track c.id) {
            <li><app-change-card [change]="c" /></li>
          }
        </ul>
      } @else {
        <div class="mt-8 flex flex-col items-center rounded-2xl border border-dashed p-10 text-center">
          <span class="flex size-12 items-center justify-center rounded-2xl bg-brand-soft text-brand">
            <ng-icon name="lucideBookmark" class="text-2xl" />
          </span>
          <p class="mt-4 font-semibold">{{ i18n.t('saved.emptyTitle') }}</p>
          <p class="mt-1 max-w-sm text-sm text-muted-foreground">{{ i18n.t('saved.emptyBody') }}</p>
          <a hlmBtn routerLink="/" class="mt-5 h-11 px-5">{{ i18n.t('saved.browse') }}</a>
        </div>
      }
    </div>
  `,
})
export class SavedPage {
  protected readonly i18n = inject(I18n);
  protected readonly data = inject(DataStore);
  private readonly saved = inject(Saved);

  protected readonly items = computed(() =>
    this.saved
      .list()
      .map((id) => this.data.byId().get(id))
      .filter((c): c is Change => !!c),
  );
}
