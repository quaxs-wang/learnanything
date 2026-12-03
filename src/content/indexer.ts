import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import type {
  LessonEntry,
  MissionSummary,
  PortalCatalog,
  ReferenceSheetEntry,
  TopicEntry,
} from '../types/catalog';

const EXCLUDED_DIRS = new Set([
  'assets',
  'docs',
  'node_modules',
  'dist',
  'src',
  'public',
  'tests',
  'coverage',
]);

const NAMED_ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  middot: '·',
  ndash: '–',
  mdash: '—',
  rsquo: '’',
  lsquo: '‘',
  rdquo: '”',
  ldquo: '“',
};

function decodeHtmlEntities(input: string): string {
  return input.replace(/&(#x[0-9a-fA-F]+|#\d+|[a-zA-Z]+);/g, (full, entity: string) => {
    if (entity.startsWith('#x') || entity.startsWith('#X')) {
      const codePoint = Number.parseInt(entity.slice(2), 16);
      return Number.isFinite(codePoint) ? String.fromCodePoint(codePoint) : full;
    }
    if (entity.startsWith('#')) {
      const codePoint = Number.parseInt(entity.slice(1), 10);
      return Number.isFinite(codePoint) ? String.fromCodePoint(codePoint) : full;
    }
    return NAMED_ENTITIES[entity] ?? full;
  });
}

function cleanHtmlText(fragment: string): string {
  const withoutTags = fragment.replace(/<[^>]*>/g, '');
  return decodeHtmlEntities(withoutTags).replace(/\s+/g, ' ').trim();
}

function extractHtmlMetadata(htmlPath: string, fallbackTitle: string): {
  title: string;
  zhTitle?: string;
} {
  const html = readFileSync(htmlPath, 'utf8');
  const h1Match = html.match(/<h1(?:\s[^>]*)?>([\s\S]*?)<\/h1>/i);
  const docTitleMatch = html.match(/<title(?:\s[^>]*)?>([\s\S]*?)<\/title>/i);
  const zhSubMatch = html.match(
    /<p\b[^>]*class\s*=\s*["'][^"']*\bzh-sub\b[^"']*["'][^>]*>([\s\S]*?)<\/p>/i,
  );

  const rawTitle = h1Match?.[1] ?? docTitleMatch?.[1];
  const title = rawTitle ? cleanHtmlText(rawTitle) : fallbackTitle;
  const zhTitle = zhSubMatch ? cleanHtmlText(zhSubMatch[1]) : undefined;

  return {
    title: title || fallbackTitle,
    ...(zhTitle ? { zhTitle } : {}),
  };
}

function isDirectory(path: string): boolean {
  try {
    return statSync(path).isDirectory();
  } catch {
    return false;
  }
}

function formatSlugTitle(slug: string): string {
  return slug
    .split('-')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function parseMissionFile(missionPath: string, fallbackSlug: string): {
  title: string;
  missionSummary?: MissionSummary;
} {
  const raw = readFileSync(missionPath, 'utf8').replace(/\r\n/g, '\n');
  const lines = raw.split('\n');

  let title = formatSlugTitle(fallbackSlug);
  for (const line of lines) {
    const headingMatch = line.match(/^#\s+(?:Mission:\s*)?(.+?)\s*$/);
    if (headingMatch) {
      title = headingMatch[1];
      break;
    }
  }

  const whyIndex = lines.findIndex((line) => /^##\s+Why\s*$/i.test(line.trim()));
  let missionSummary: MissionSummary | undefined;
  if (whyIndex !== -1) {
    const enLines: string[] = [];
    const zhLines: string[] = [];
    for (let i = whyIndex + 1; i < lines.length; i++) {
      const trimmed = lines[i].trim();
      if (/^##\s+/.test(trimmed)) break;
      if (!trimmed) continue;
      if (/[\u4e00-\u9fff]/.test(trimmed)) {
        zhLines.push(trimmed);
      } else {
        enLines.push(trimmed);
      }
    }
    if (enLines.length > 0 || zhLines.length > 0) {
      missionSummary = {
        en: enLines.join(' '),
        ...(zhLines.length > 0 ? { zh: zhLines.join(' ') } : {}),
      };
    }
  }

  return { title, missionSummary };
}

function listHtmlFiles(dir: string): string[] {
  if (!isDirectory(dir)) return [];
  return readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.toLowerCase().endsWith('.html'))
    .map((entry) => entry.name);
}

function collectLessons(topicDir: string, topicSlug: string): LessonEntry[] {
  const lessonsDir = join(topicDir, 'lessons');
  const lessons: LessonEntry[] = listHtmlFiles(lessonsDir).map((filename) => {
    const slug = filename.slice(0, -'.html'.length);
    const numMatch = slug.match(/^(\d+)(?:-|$)/);
    const code = numMatch ? numMatch[1] : null;
    const number = code !== null ? Number.parseInt(code, 10) : null;
    const meta = extractHtmlMetadata(join(lessonsDir, filename), formatSlugTitle(slug));

    return {
      kind: 'lesson',
      slug,
      number,
      code,
      title: meta.title,
      ...(meta.zhTitle ? { zhTitle: meta.zhTitle } : {}),
      href: `${topicSlug}/lessons/${filename}`,
    };
  });

  lessons.sort((a, b) => {
    if (a.number !== null && b.number !== null && a.number !== b.number) {
      return a.number - b.number;
    }
    if (a.number !== null && b.number === null) return -1;
    if (a.number === null && b.number !== null) return 1;
    return a.slug.localeCompare(b.slug, 'en');
  });

  return lessons;
}

function collectReferenceSheets(topicDir: string, topicSlug: string): ReferenceSheetEntry[] {
  const refDir = join(topicDir, 'reference');
  const sheets: ReferenceSheetEntry[] = listHtmlFiles(refDir).map((filename) => {
    const slug = filename.slice(0, -'.html'.length);
    const meta = extractHtmlMetadata(join(refDir, filename), formatSlugTitle(slug));

    return {
      kind: 'reference',
      slug,
      title: meta.title,
      ...(meta.zhTitle ? { zhTitle: meta.zhTitle } : {}),
      href: `${topicSlug}/reference/${filename}`,
    };
  });

  sheets.sort((a, b) => a.slug.localeCompare(b.slug, 'en'));
  return sheets;
}

/**
 * Discovers all Topic folders at `rootDir` and builds a typed PortalCatalog.
 */
export function buildPortalCatalog(rootDir: string): PortalCatalog {
  const entries = readdirSync(rootDir, { withFileTypes: true });
  const topics: TopicEntry[] = [];

  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const slug = entry.name;
    if (slug.startsWith('.') || EXCLUDED_DIRS.has(slug)) continue;

    const topicDir = join(rootDir, slug);
    const missionPath = join(topicDir, 'MISSION.md');
    const lessonsDir = join(topicDir, 'lessons');
    const hasMission = existsSync(missionPath);
    const hasLessonsDir = isDirectory(lessonsDir);

    if (!hasMission && !hasLessonsDir) continue;

    const mission = hasMission
      ? parseMissionFile(missionPath, slug)
      : { title: formatSlugTitle(slug), missionSummary: undefined };

    topics.push({
      slug,
      title: mission.title,
      ...(mission.missionSummary ? { missionSummary: mission.missionSummary } : {}),
      lessons: collectLessons(topicDir, slug),
      referenceSheets: collectReferenceSheets(topicDir, slug),
    });
  }

  topics.sort((a, b) => a.slug.localeCompare(b.slug, 'en'));
  return { topics };
}
