import { Component, computed, inject, input } from '@angular/core';
import { I18n } from '../core/i18n/i18n';
import { STATUS_LABEL } from '../data/labels';
import type { Status } from '../data/model';

const TONE: Record<Status, string> = {
  in_force: 'bg-ok-soft text-ok',
  adopted: 'bg-ad-soft text-ad',
  in_parliament: 'bg-pa-soft text-pa',
  draft: 'bg-dr-soft text-dr',
};

/** Status as a tinted pill with a word, never colour alone. */
@Component({
  selector: 'app-status-pill',
  host: { class: 'inline-flex shrink-0' },
  template: `<span class="rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap" [class]="tone()">{{ label() }}</span>`,
})
export class StatusPill {
  private readonly i18n = inject(I18n);
  readonly status = input.required<Status>();
  protected readonly tone = computed(() => TONE[this.status()]);
  protected readonly label = computed(() => this.i18n.pick(STATUS_LABEL[this.status()]));
}
