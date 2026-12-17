import type { Lang } from '../core/i18n/i18n';
import type { Change, TimelineEvent } from './model';

export function title(c: { title_sq: string; title_en: string }, lang: Lang): string {
  return (lang === 'en' ? c.title_en : c.title_sq) || c.title_sq;
}

export function summary(c: Change, lang: Lang): string {
  return (lang === 'en' ? c.summary_en : c.summary_sq) || c.summary_sq;
}

export function enables(c: Change, lang: Lang): string[] {
  const list = lang === 'en' ? c.enables_en : c.enables_sq;
  return list.length ? list : c.enables_sq;
}

export function detail(e: TimelineEvent, lang: Lang): string {
  return (lang === 'en' ? e.detail_en : e.detail_sq) || e.detail_sq;
}

/** The first law number when a change bundles several ("99/2026; 117/2026"). */
export function firstNumber(c: Change): string | null {
  return c.law.number?.split(';')[0].trim() || null;
}
