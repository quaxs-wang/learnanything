import type {
  CatalogItem,
  LessonEntry,
  PortalCatalog,
  TopicEntry,
} from '../types/catalog';

export interface PrimaryClickEvent {
  defaultPrevented: boolean;
  button: number;
  metaKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
}

export function isUnmodifiedPrimaryClick(event: PrimaryClickEvent): boolean {
  return (
    !event.defaultPrevented &&
    event.button === 0 &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey
  );
}

export interface CatalogSelection {
  topic: TopicEntry;
  item: CatalogItem;
  previousLesson: LessonEntry | null;
  nextLesson: LessonEntry | null;
}

export interface PortalRouteState {
  itemHref: string;
  hash: string;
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

export interface ResolvedFrameLink {
  kind: 'hash' | 'catalog' | 'external' | 'other';
  itemHref?: string;
  hash?: string;
}

export function resolveFrameLink(
  rawHref: string,
  documentBaseHref: string,
  portalOrigin: string,
  baseUrl: string,
  catalog: PortalCatalog,
): ResolvedFrameLink {
  const trimmed = rawHref.trim();
  if (!trimmed || trimmed.startsWith('#')) {
    return { kind: 'hash' };
  }

  let resolved: URL;
  try {
    resolved = new URL(trimmed, documentBaseHref);
  } catch {
    return { kind: 'other' };
  }

  if (resolved.protocol !== 'http:' && resolved.protocol !== 'https:') {
    return { kind: 'other' };
  }

  if (resolved.origin !== portalOrigin) {
    return { kind: 'external' };
  }

  const match = findCatalogSelection(catalog, resolved.pathname, baseUrl);
  if (match) {
    return {
      kind: 'catalog',
      itemHref: match.item.href,
      hash: resolved.hash,
    };
  }

  return { kind: 'other' };
}

export function findCatalogSelection(
  catalog: PortalCatalog,
  rawViewPath: string | null | undefined,
  baseUrl: string,
): CatalogSelection | null {
  if (!rawViewPath) return null;

  const targetHref = normalizeCatalogPath(rawViewPath, baseUrl);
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

export function readPortalRouteFromLocation(
  search: string,
  hash = '',
): PortalRouteState | null {
  const params = new URLSearchParams(search);
  const rawView = params.get('view');
  if (!rawView) return null;

  const [itemPath, inlineHash] = rawView.split('#');
  const resolvedHash = inlineHash ? `#${inlineHash}` : hash;

  return {
    itemHref: itemPath,
    hash: resolvedHash,
  };
}

export function buildPortalUrl(
  currentUrl: string,
  itemHref: string | null,
  hash = '',
): string {
  const url = new URL(currentUrl, 'http://localhost');
  url.searchParams.delete('view');

  if (itemHref === null) {
    url.hash = '';
    const query = url.searchParams.toString();
    return `${url.pathname}${query ? `?${query}` : ''}`;
  }

  const otherParams = url.searchParams.toString();
  const viewParam = `view=${encodeURIComponent(itemHref).replace(/%2F/g, '/')}`;
  const query = otherParams ? `${otherParams}&${viewParam}` : viewParam;
  const normalizedHash = hash && !hash.startsWith('#') ? `#${hash}` : hash;

  return `${url.pathname}?${query}${normalizedHash}`;
}
