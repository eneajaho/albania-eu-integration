import type { I18n } from '../core/i18n/i18n';
import type { MessageKey } from '../core/i18n/sq';
import { STATUS_LABEL } from './labels';
import type { HistoryChange, HistoryEntry } from './model';

/** "13 të reja · 1 e ndryshuar · u mbyllën kapitujt 7, 13 · 1 ngjarje e re" */
export function updateCaption(i18n: I18n, e: HistoryEntry): string {
  const count = (key: string, n: number) =>
    n === 1 ? i18n.t(`${key}.one` as MessageKey) : i18n.t(key as MessageKey, { n });
  const parts: string[] = [];
  if (e.added.length) parts.push(count('update.added', e.added.length));
  if (e.changed.length) parts.push(count('update.changed', e.changed.length));
  if (e.removed.length) parts.push(count('update.removed', e.removed.length));
  if (e.chapters_closed.length) {
    const list = e.chapters_closed.join(', ');
    parts.push(i18n.t(e.chapters_closed.length === 1 ? 'update.closed' : 'update.closedMany', { list }));
  }
  if (e.timeline_added.length) parts.push(count('update.events', e.timeline_added.length));
  return parts.join(' · ');
}

/** The changed fields in words: "statusi (Në Kuvend → Miratuar), burimet". */
export function fieldList(i18n: I18n, fields: string[], status?: HistoryChange['status']): string {
  return fields
    .map((f) => {
      const name = i18n.t(`field.${f}` as MessageKey);
      if (f === 'status' && status) {
        const [a, b] = status.map((s) => i18n.pick(STATUS_LABEL[s]));
        return `${name} (${a} → ${b})`;
      }
      return name;
    })
    .join(', ');
}

export function updateKindKey(e: HistoryEntry): MessageKey {
  return `update.${e.kind}` as MessageKey;
}
