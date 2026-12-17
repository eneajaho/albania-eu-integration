import { Service, signal } from '@angular/core';
import { en } from './en';
import { sq, type MessageKey } from './sq';

export type Lang = 'sq' | 'en';

const KEY = 'eu-integration:lang';
const SQ_MONTHS = ['janar', 'shkurt', 'mars', 'prill', 'maj', 'qershor', 'korrik', 'gusht', 'shtator', 'tetor', 'nëntor', 'dhjetor'];
const SQ_MONTHS_SHORT = ['jan', 'shk', 'mar', 'pri', 'maj', 'qer', 'korr', 'gush', 'sht', 'tet', 'nën', 'dhj'];
const DICTS: Record<Lang, Record<MessageKey, string>> = { sq, en };

/** Albanian first, English second. Call t() at render time so a switch re-renders. */
@Service()
export class I18n {
  readonly lang = signal<Lang>(readLang());

  constructor() {
    document.documentElement.lang = this.lang();
  }

  t(key: MessageKey, params?: Record<string, string | number>): string {
    return interpolate(DICTS[this.lang()][key], params);
  }

  /** Picks the field for the current language from a `{ sq, en }` pair. */
  pick(pair: { sq: string; en: string }): string {
    return pair[this.lang()];
  }

  set(lang: Lang): void {
    this.lang.set(lang);
    document.documentElement.lang = lang;
    try {
      localStorage.setItem(KEY, lang);
    } catch {
      // Storage blocked: the choice still applies for this visit.
    }
  }

  toggle(): void {
    this.set(this.lang() === 'sq' ? 'en' : 'sq');
  }

  /** Formats ISO dates that may be partial: YYYY, YYYY-MM or YYYY-MM-DD. */
  date(iso: string | null, style: 'long' | 'short' = 'long'): string {
    if (!iso) return '';
    const [y, m, d] = iso.split('-').map(Number);
    if (!m) return String(y);
    const month = style === 'long' ? this.monthLong(y, m) : this.monthShort(y, m);
    return d ? `${d} ${month} ${y}` : `${month} ${y}`;
  }

  /** Albanian month names are written out: browsers often ship without Albanian date data. */
  monthLong(y: number, m: number): string {
    if (this.lang() === 'sq') return SQ_MONTHS[m - 1];
    return new Intl.DateTimeFormat('en-GB', { month: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, 1)));
  }

  monthShort(y: number, m: number): string {
    if (this.lang() === 'sq') return SQ_MONTHS_SHORT[m - 1];
    return new Intl.DateTimeFormat('en-GB', { month: 'short', timeZone: 'UTC' }).format(new Date(Date.UTC(y, m - 1, 1)));
  }

  /** Albanian writes decimals with a comma (398,5); English with a point. */
  number(n: number): string {
    const text = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 1, useGrouping: false }).format(n);
    return this.lang() === 'sq' ? text.replace('.', ',') : text;
  }
}

export function interpolate(text: string, params?: Record<string, string | number>): string {
  if (!params) return text;
  return text.replace(/\{(\w+)\}/g, (all, name: string) => (name in params ? String(params[name]) : all));
}

function readLang(): Lang {
  try {
    return localStorage.getItem(KEY) === 'en' ? 'en' : 'sq';
  } catch {
    return 'sq';
  }
}
