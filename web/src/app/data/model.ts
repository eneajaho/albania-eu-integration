/** Shapes of the researched data in public/data (see research/SCHEMA.md). */

export const STATUSES = ['in_force', 'adopted', 'in_parliament', 'draft'] as const;
export type Status = (typeof STATUSES)[number];

export const WHO = [
  'citizens',
  'businesses',
  'investors',
  'workers',
  'students',
  'farmers',
  'consumers',
  'travellers',
  'public-sector',
] as const;
export type Who = (typeof WHO)[number];

export const AREAS = [
  'business',
  'finance',
  'digital',
  'consumer',
  'justice',
  'rights',
  'tax-customs',
  'agriculture-food',
  'public-admin',
  'labour-social',
  'security',
  'environment',
  'transport',
  'energy',
  'migration-travel',
  'health',
  'education',
  'anti-corruption',
  'property',
  'tourism',
  'procurement',
  'media',
  'competition',
  'data-privacy',
] as const;
export type Area = (typeof AREAS)[number];

export type SourceKind = 'official' | 'eu' | 'ngo' | 'media' | 'other';
export type Confidence = 'high' | 'medium' | 'low';

export interface Source {
  title: string;
  url: string;
  kind: SourceKind;
}

export interface Law {
  name_sq: string | null;
  number: string | null;
  adopted: string | null;
  in_force: string | null;
  /** When a bill reached Parliament, or a draft went to public consultation (merge.py derives it). */
  filed?: string | null;
  gazette: string | null;
  eu_act: string | null;
}

export interface Change {
  id: string;
  cluster: number;
  chapters: number[];
  areas: Area[];
  who: Who[];
  title_sq: string;
  title_en: string;
  summary_sq: string;
  summary_en: string;
  enables_sq: string[];
  enables_en: string[];
  law: Law;
  status: Status;
  status_note: string | null;
  sources: Source[];
  confidence: Confidence;
  notes: string | null;
}

export type TimelineKind = 'milestone' | 'cluster-opened' | 'chapter-closed' | 'funding' | 'report';

export interface TimelineEvent {
  date: string;
  title_sq: string;
  title_en: string;
  detail_sq: string;
  detail_en: string;
  kind: TimelineKind;
  sources: Source[];
  confidence: Confidence;
}

export interface Progress {
  as_of: string;
  chapters_total: number;
  chapters_closed: number[];
  growth_plan: { received_eur_m: number; total_eur_m: number };
  next_event_sq: string;
  next_event_en: string;
}

/** The site's own update history (data/history.json, written by scripts/history.py). */
export type UpdateKind = 'research' | 'fact-check' | 'weekly' | 'manual';

export interface ChangeRef {
  id: string;
  title_sq: string;
  title_en: string;
}

export interface HistoryChange {
  id: string;
  fields: string[];
  status?: [Status, Status];
}

export interface HistoryEntry {
  id: string;
  date: string;
  kind: UpdateKind;
  source: string | null;
  added: ChangeRef[];
  removed: ChangeRef[];
  changed: HistoryChange[];
  chapters_closed: number[];
  timeline_added: { date: string; title_sq: string; title_en: string; kind: TimelineKind }[];
  total: number;
}
