import { computed, Service, signal } from '@angular/core';

const KEY = 'eu-integration:saved';

/** Changes the user bookmarked, kept on this device only. */
@Service()
export class Saved {
  private readonly ids = signal<string[]>(read());
  readonly list = this.ids.asReadonly();
  readonly count = computed(() => this.ids().length);

  has(id: string): boolean {
    return this.ids().includes(id);
  }

  toggle(id: string): void {
    this.ids.update((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [id, ...ids]));
    try {
      localStorage.setItem(KEY, JSON.stringify(this.ids()));
    } catch {
      // Storage blocked: kept for this visit only.
    }
  }
}

function read(): string[] {
  try {
    const v: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}
