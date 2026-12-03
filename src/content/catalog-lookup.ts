import type {
  CatalogItem,
  LessonEntry,
  PortalCatalog,
  TopicEntry,
} from '../types/catalog';

export interface CatalogSelection {
  topic: TopicEntry;
  item: CatalogItem;
  previousLesson: LessonEntry | null;
  nextLesson: LessonEntry | null;
}

function normalizeCatalogPath(rawPath: string, baseUrl: string): string {
  const withoutHash = rawPath.split('#')[0] ?? '';
  const withoutQuery = withoutHash.split('?')[0] ?? '';
  let normalized = withoutQuery.trim().replace(/^\/+/, '');

  const trimmedBase = baseUrl.replace(/^\/+/, '').replace(/\/+$/, '');
  if (trimmedBase && normalized.startsWith(`${trimmedBase}/`)) {
    normalized = normalized.slice(trimmedBase.length + 1);
  } else if (trimmedBase && normalized === trimmedBase) {
    normalized = '';
  }

  return normalized;
}

export function findCatalogSelection(
  catalog: PortalCatalog,
  rawPath: string | null | undefined,
  baseUrl: string,
): CatalogSelection | null {
  if (!rawPath) return null;

  const targetHref = normalizeCatalogPath(rawPath, baseUrl);
  if (!targetHref) return null;

  for (const topic of catalog.topics) {
    const lessonIndex = topic.lessons.findIndex((lesson) => lesson.href === targetHref);
    if (lessonIndex !== -1) {
      return {
        topic,
        item: topic.lessons[lessonIndex],
        previousLesson: lessonIndex > 0 ? topic.lessons[lessonIndex - 1] : null,
        nextLesson:
          lessonIndex < topic.lessons.length - 1 ? topic.lessons[lessonIndex + 1] : null,
      };
    }

    const sheet = topic.referenceSheets.find((entry) => entry.href === targetHref);
    if (sheet) {
      return {
        topic,
        item: sheet,
        previousLesson: null,
        nextLesson: null,
      };
    }
  }

  return null;
}
