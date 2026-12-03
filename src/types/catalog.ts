export interface MissionSummary {
  en: string;
  zh?: string;
}

export interface LessonEntry {
  kind: 'lesson';
  slug: string;
  number: number | null;
  code: string | null;
  title: string;
  zhTitle?: string;
  href: string;
}

export interface ReferenceSheetEntry {
  kind: 'reference';
  slug: string;
  title: string;
  zhTitle?: string;
  href: string;
}

export type CatalogItem = LessonEntry | ReferenceSheetEntry;

export interface TopicEntry {
  slug: string;
  title: string;
  missionSummary?: MissionSummary;
  lessons: LessonEntry[];
  referenceSheets: ReferenceSheetEntry[];
}

export interface PortalCatalog {
  topics: TopicEntry[];
}
