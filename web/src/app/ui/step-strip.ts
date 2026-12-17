import { Component, computed, input, output, signal } from '@angular/core';

export interface StripStep {
  key: string;
  count: number;
  future: boolean;
  /** Full name, e.g. "dhjetor 2026" or "17 dhjetor 2026 · Kontrolli javor". */
  label: string;
  /** e.g. "12 ngjarje". */
  caption: string;
  /** Short axis label under the bar (a year on January, a date for updates). */
  tick?: string;
}

/**
 * A row of bars (one per step, height = count, starting at zero) with a slider under it.
 * The slider is the keyboard control; the bars are a mouse shortcut and show what is where.
 * One colour: the selected bar is brand blue, future steps are lighter. No legend needed.
 */
@Component({
  selector: 'app-step-strip',
  host: { class: 'block' },
  template: `
    @let shown = steps()[hover() ?? index()];
    <p class="flex min-h-11 flex-col text-sm sm:min-h-6 sm:flex-row sm:items-baseline sm:justify-between sm:gap-3" aria-hidden="true">
      <span class="font-semibold">{{ shown?.label }}</span>
      <span class="num text-muted-foreground">{{ shown?.caption }}</span>
    </p>

    <div class="mt-2 flex h-24 items-end gap-px border-b border-foreground/20" (mouseleave)="hover.set(null)" aria-hidden="true">
      @for (s of steps(); track s.key; let i = $index) {
        <button
          type="button"
          tabindex="-1"
          class="flex h-full min-w-0 flex-1 cursor-pointer items-end justify-center"
          [attr.data-key]="s.key"
          (click)="pick.emit(s.key)"
          (mouseenter)="hover.set(i)"
        >
          <span
            class="block w-full max-w-10 rounded-t-[3px] transition-colors"
            [class]="tone(s, i)"
            [style.height]="height(s.count)"
          ></span>
        </button>
      }
    </div>

    <div class="relative mt-1 h-4 text-[11px] text-muted-foreground" aria-hidden="true">
      @for (t of ticks(); track t.key) {
        <span class="num absolute -translate-x-1/2 whitespace-nowrap" [style.left.%]="t.left">{{ t.text }}</span>
      }
    </div>

    <input
      type="range"
      class="mt-3 h-6 w-full cursor-pointer accent-brand"
      min="0"
      [max]="steps().length - 1"
      step="1"
      [value]="index()"
      [attr.aria-label]="ariaLabel()"
      [attr.aria-valuetext]="steps()[index()]?.label + ', ' + steps()[index()]?.caption"
      (input)="onSlide($event)"
    />
  `,
})
export class StepStrip {
  readonly steps = input.required<StripStep[]>();
  readonly selected = input<string | null>(null);
  readonly ariaLabel = input('');
  readonly pick = output<string>();

  protected readonly hover = signal<number | null>(null);
  protected readonly index = computed(() => Math.max(0, this.steps().findIndex((s) => s.key === this.selected())));
  private readonly max = computed(() => Math.max(1, ...this.steps().map((s) => s.count)));

  /** Tick labels, thinned so they never overlap (at most ~8 across). */
  protected readonly ticks = computed(() => {
    const steps = this.steps();
    const marked = steps.map((s, i) => ({ s, i })).filter((x) => x.s.tick);
    const every = Math.max(1, Math.ceil(marked.length / 8));
    return marked
      .filter((_, j) => j % every === 0)
      .map(({ s, i }) => ({ key: s.key, text: s.tick!, left: ((i + 0.5) / steps.length) * 100 }));
  });

  protected height(count: number): string {
    if (!count) return '2px';
    return `${Math.max(6, (count / this.max()) * 100)}%`;
  }

  protected tone(s: StripStep, i: number): string {
    if (i === this.index()) return 'bg-brand';
    if (!s.count) return 'bg-foreground/15';
    if (i === this.hover()) return 'bg-foreground/55';
    return s.future ? 'bg-foreground/15' : 'bg-foreground/30';
  }

  protected onSlide(e: Event): void {
    const s = this.steps()[Number((e.target as HTMLInputElement).value)];
    if (s) this.pick.emit(s.key);
  }
}
