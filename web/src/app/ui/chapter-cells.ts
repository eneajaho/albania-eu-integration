import { Component, inject, input } from '@angular/core';
import { I18n } from '../core/i18n/i18n';
import { CHAPTER_LABEL } from '../data/labels';

/** One small numbered square per chapter; closed chapters are green with a check, never colour alone. */
@Component({
  selector: 'app-chapter-cells',
  host: { class: 'flex flex-wrap gap-1.5' },
  template: `
    @for (c of chapters(); track c.n) {
      <span
        class="num flex h-8 min-w-8 items-center justify-center gap-0.5 rounded-lg px-1.5 text-[13px] font-semibold"
        [class]="c.closed ? 'bg-ok-soft text-ok' : 'bg-muted text-muted-foreground'"
        [attr.title]="c.n + ' · ' + i18n.pick(label[c.n])"
        [attr.aria-label]="i18n.t(c.closed ? 'chapter.cellClosed' : 'chapter.cellOpen', { n: c.n, name: i18n.pick(label[c.n]) })"
        role="img"
      >
        {{ c.n }}@if (c.closed) {<span aria-hidden="true">✓</span>}
      </span>
    }
  `,
})
export class ChapterCells {
  protected readonly i18n = inject(I18n);
  protected readonly label = CHAPTER_LABEL;
  readonly chapters = input.required<{ n: number; closed: boolean }[]>();
}
