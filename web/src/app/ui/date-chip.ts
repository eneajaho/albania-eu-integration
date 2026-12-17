import { Component, computed, inject, input } from '@angular/core';
import { I18n } from '../core/i18n/i18n';

/** A small calendar block: "11 / MAJ 27". Partial dates show what is known. */
@Component({
  selector: 'app-date-chip',
  host: {
    class: 'flex w-14 shrink-0 flex-col items-center justify-center rounded-xl py-2 text-center',
    '[class]': 'tone()',
    '[attr.aria-label]': 'full()',
  },
  template: `
    <span class="num text-lg font-bold leading-none" aria-hidden="true">{{ top() }}</span>
    <span class="mt-0.5 text-[11px] font-semibold uppercase leading-tight" aria-hidden="true">{{ bottom() }}</span>
  `,
})
export class DateChip {
  private readonly i18n = inject(I18n);
  readonly date = input.required<string>();
  readonly tone = input('bg-ad-soft text-ad');

  private readonly parts = computed(() => this.date().split('-').map(Number));
  protected readonly full = computed(() => this.i18n.date(this.date()));

  protected readonly top = computed(() => {
    const [y, m, d] = this.parts();
    if (d) return String(d);
    if (m) return this.month(y, m);
    return String(y);
  });

  protected readonly bottom = computed(() => {
    const [y, m, d] = this.parts();
    if (d) return `${this.month(y, m)} ${String(y).slice(2)}`;
    if (m) return String(y);
    return '';
  });

  private month(y: number, m: number): string {
    return this.i18n.monthShort(y, m);
  }
}
