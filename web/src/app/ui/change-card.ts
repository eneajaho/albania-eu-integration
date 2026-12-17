import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18n } from '../core/i18n/i18n';
import { AREA_LABEL } from '../data/labels';
import { DataStore } from '../data/store';
import { enables, firstNumber, summary, title } from '../data/localize';
import type { Change } from '../data/model';
import { AreaIcon } from './area-icon';
import { DateChip } from './date-chip';
import { StatusPill } from './status-pill';

/**
 * One change. "full": icon tile, meta, status, title and the first thing it makes possible.
 * "dated": a date block and the title, for things that start later.
 */
@Component({
  selector: 'app-change-card',
  imports: [RouterLink, AreaIcon, StatusPill, DateChip],
  host: { class: 'block h-full' },
  template: `
    @let c = change();
    @if (variant() === 'dated') {
      <a
        [routerLink]="['/change', c.id]"
        class="flex h-full items-center gap-3.5 rounded-2xl border bg-card p-4 transition-colors hover:border-foreground/20"
      >
        @if (c.law.in_force) {
          <app-date-chip [date]="c.law.in_force" />
        } @else {
          <app-area-icon [area]="c.areas[0]" [size]="44" />
        }
        <span class="min-w-0 flex-1">
          <span class="block text-[15px] font-semibold leading-snug">{{ heading() }}</span>
          <span class="mt-1 block text-[13px] text-muted-foreground">{{ meta() }}</span>
        </span>
      </a>
    } @else {
      <a
        [routerLink]="['/change', c.id]"
        class="flex h-full flex-col gap-2.5 rounded-2xl border bg-card p-4 transition-colors hover:border-foreground/20 sm:p-[18px]"
      >
        <span class="flex items-center gap-2.5">
          <app-area-icon [area]="c.areas[0]" />
          <span class="min-w-0 flex-1 text-[13px] text-muted-foreground">{{ meta() }}</span>
          @if (isNew()) {
            <span class="shrink-0 rounded-full bg-brand px-2 py-1 text-[11px] font-bold uppercase tracking-wide text-brand-foreground">{{ newLabel() }}</span>
          }
          <app-status-pill [status]="c.status" />
        </span>
        <span class="text-base font-semibold leading-snug sm:text-[17px]">{{ heading() }}</span>
        <span class="line-clamp-4 text-sm leading-relaxed text-muted-foreground">{{ body() }}</span>
      </a>
    }
  `,
})
export class ChangeCard {
  private readonly i18n = inject(I18n);
  private readonly data = inject(DataStore);
  readonly change = input.required<Change>();
  readonly variant = input<'full' | 'dated'>('full');

  /** Added by the latest weekly update (see koha.ts latestUpdate). */
  protected readonly isNew = computed(() => this.data.newIds().has(this.change().id));
  protected readonly newLabel = computed(() => this.i18n.t('update.new'));
  protected readonly heading = computed(() => title(this.change(), this.i18n.lang()));
  protected readonly body = computed(() => enables(this.change(), this.i18n.lang())[0] ?? summary(this.change(), this.i18n.lang()));
  protected readonly meta = computed(() => {
    const c = this.change();
    const area = c.areas[0] ? this.i18n.pick(AREA_LABEL[c.areas[0]]) : '';
    const n = firstNumber(c);
    const ref = n
      ? this.i18n.t('card.law', { n })
      : c.chapters.length
        ? this.i18n.t('card.chapters', { list: c.chapters.join(', ') })
        : '';
    return [area, ref].filter(Boolean).join(' · ');
  });
}
