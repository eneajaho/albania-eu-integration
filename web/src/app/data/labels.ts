import type { Area, Status, Who } from './model';

/** Domain labels in both languages. UI strings live in core/i18n. */
export interface Bi {
  sq: string;
  en: string;
}

export const WHO_LABEL: Record<Who, Bi> = {
  citizens: { sq: 'Qytetarë', en: 'Citizens' },
  businesses: { sq: 'Biznese', en: 'Businesses' },
  investors: { sq: 'Investitorë', en: 'Investors' },
  workers: { sq: 'Punëtorë', en: 'Workers' },
  students: { sq: 'Studentë', en: 'Students' },
  farmers: { sq: 'Fermerë', en: 'Farmers' },
  consumers: { sq: 'Konsumatorë', en: 'Consumers' },
  travellers: { sq: 'Udhëtarë', en: 'Travellers' },
  'public-sector': { sq: 'Sektori publik', en: 'Public sector' },
};

export const STATUS_LABEL: Record<Status, Bi> = {
  in_force: { sq: 'Në fuqi', en: 'In force' },
  adopted: { sq: 'Miratuar', en: 'Adopted' },
  in_parliament: { sq: 'Në Kuvend', en: 'In Parliament' },
  draft: { sq: 'Projektligj', en: 'Draft' },
};

export const AREA_LABEL: Record<Area, Bi> = {
  business: { sq: 'Biznes', en: 'Business' },
  finance: { sq: 'Financa', en: 'Finance' },
  digital: { sq: 'Digjitale', en: 'Digital' },
  consumer: { sq: 'Konsumatori', en: 'Consumers' },
  justice: { sq: 'Drejtësi', en: 'Justice' },
  rights: { sq: 'Të drejtat', en: 'Rights' },
  'tax-customs': { sq: 'Tatime dhe dogana', en: 'Tax and customs' },
  'agriculture-food': { sq: 'Bujqësi dhe ushqim', en: 'Farming and food' },
  'public-admin': { sq: 'Administrata', en: 'Public administration' },
  'labour-social': { sq: 'Punë dhe sigurime', en: 'Work and social' },
  security: { sq: 'Siguri', en: 'Security' },
  environment: { sq: 'Mjedis', en: 'Environment' },
  transport: { sq: 'Transport', en: 'Transport' },
  energy: { sq: 'Energji', en: 'Energy' },
  'migration-travel': { sq: 'Udhëtim dhe migrim', en: 'Travel and migration' },
  health: { sq: 'Shëndetësi', en: 'Health' },
  education: { sq: 'Arsim', en: 'Education' },
  'anti-corruption': { sq: 'Antikorrupsion', en: 'Anti-corruption' },
  property: { sq: 'Pronë', en: 'Property' },
  tourism: { sq: 'Turizëm', en: 'Tourism' },
  procurement: { sq: 'Prokurim', en: 'Procurement' },
  media: { sq: 'Media', en: 'Media' },
  competition: { sq: 'Konkurrencë', en: 'Competition' },
  'data-privacy': { sq: 'Të dhënat personale', en: 'Data privacy' },
};

/** Lucide icon per area (registered in ui/area-icon.ts). */
export const AREA_ICON: Record<Area, string> = {
  business: 'lucideBriefcase',
  finance: 'lucideBanknote',
  digital: 'lucideSmartphone',
  consumer: 'lucideShoppingBag',
  justice: 'lucideScale',
  rights: 'lucideHandHeart',
  'tax-customs': 'lucideReceipt',
  'agriculture-food': 'lucideWheat',
  'public-admin': 'lucideLandmark',
  'labour-social': 'lucideHardHat',
  security: 'lucideShield',
  environment: 'lucideLeaf',
  transport: 'lucideTruck',
  energy: 'lucideZap',
  'migration-travel': 'lucidePlane',
  health: 'lucideHeartPulse',
  education: 'lucideGraduationCap',
  'anti-corruption': 'lucideShieldAlert',
  property: 'lucideHouse',
  tourism: 'lucideTreePalm',
  procurement: 'lucideClipboardList',
  media: 'lucideNewspaper',
  competition: 'lucideTrophy',
  'data-privacy': 'lucideShieldCheck',
};

/** Cluster 0 holds cross-cutting changes that no single chapter owns. */
export const CLUSTER_LABEL: Record<number, Bi> = {
  0: { sq: 'Ndërsektoriale', en: 'Cross-cutting' },
  1: { sq: 'Themelet', en: 'Fundamentals' },
  2: { sq: 'Tregu i brendshëm', en: 'Internal market' },
  3: { sq: 'Konkurrueshmëria dhe rritja', en: 'Competitiveness and growth' },
  4: { sq: 'Agjenda e gjelbër', en: 'Green agenda' },
  5: { sq: 'Bujqësia dhe kohezioni', en: 'Agriculture and cohesion' },
  6: { sq: 'Marrëdhëniet me jashtë', en: 'External relations' },
};

export const CLUSTER_CHAPTERS: Record<number, number[]> = {
  1: [23, 24, 5, 18, 32],
  2: [1, 2, 3, 4, 6, 7, 8, 9, 28],
  3: [10, 16, 17, 19, 20, 25, 26, 29],
  4: [14, 15, 21, 27],
  5: [11, 12, 13, 22, 33],
  6: [30, 31],
};

export const CHAPTER_LABEL: Record<number, Bi> = {
  1: { sq: 'Lëvizja e lirë e mallrave', en: 'Free movement of goods' },
  2: { sq: 'Lëvizja e lirë e punëtorëve', en: 'Freedom of movement for workers' },
  3: { sq: 'E drejta e vendosjes dhe ofrimi i shërbimeve', en: 'Right of establishment and services' },
  4: { sq: 'Lëvizja e lirë e kapitalit', en: 'Free movement of capital' },
  5: { sq: 'Prokurimi publik', en: 'Public procurement' },
  6: { sq: 'E drejta e shoqërive tregtare', en: 'Company law' },
  7: { sq: 'Pronësia intelektuale', en: 'Intellectual property' },
  8: { sq: 'Politika e konkurrencës', en: 'Competition policy' },
  9: { sq: 'Shërbimet financiare', en: 'Financial services' },
  10: { sq: 'Transformimi digjital dhe media', en: 'Digital transformation and media' },
  11: { sq: 'Bujqësia dhe zhvillimi rural', en: 'Agriculture and rural development' },
  12: { sq: 'Siguria ushqimore, veterinaria dhe fitosanitaria', en: 'Food safety, veterinary and phytosanitary' },
  13: { sq: 'Peshkimi dhe akuakultura', en: 'Fisheries and aquaculture' },
  14: { sq: 'Politika e transportit', en: 'Transport policy' },
  15: { sq: 'Energjia', en: 'Energy' },
  16: { sq: 'Tatimet', en: 'Taxation' },
  17: { sq: 'Politika ekonomike dhe monetare', en: 'Economic and monetary policy' },
  18: { sq: 'Statistikat', en: 'Statistics' },
  19: { sq: 'Politika sociale dhe punësimi', en: 'Social policy and employment' },
  20: { sq: 'Sipërmarrja dhe politika industriale', en: 'Enterprise and industrial policy' },
  21: { sq: 'Rrjetet trans-evropiane', en: 'Trans-European networks' },
  22: { sq: 'Politika rajonale', en: 'Regional policy' },
  23: { sq: 'Gjyqësori dhe të drejtat themelore', en: 'Judiciary and fundamental rights' },
  24: { sq: 'Drejtësia, liria dhe siguria', en: 'Justice, freedom and security' },
  25: { sq: 'Shkenca dhe kërkimi', en: 'Science and research' },
  26: { sq: 'Arsimi dhe kultura', en: 'Education and culture' },
  27: { sq: 'Mjedisi dhe ndryshimet klimatike', en: 'Environment and climate change' },
  28: { sq: 'Mbrojtja e konsumatorit dhe shëndetit', en: 'Consumer and health protection' },
  29: { sq: 'Bashkimi doganor', en: 'Customs union' },
  30: { sq: 'Marrëdhëniet me jashtë', en: 'External relations' },
  31: { sq: 'Politika e jashtme, e sigurisë dhe e mbrojtjes', en: 'Foreign, security and defence policy' },
  32: { sq: 'Kontrolli financiar', en: 'Financial control' },
  33: { sq: 'Dispozitat financiare dhe buxhetore', en: 'Financial and budgetary provisions' },
};
