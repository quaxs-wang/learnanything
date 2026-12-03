import type { MouseEvent } from 'react';
import { resolvePortalPath } from '../lib/paths';
import type { LessonEntry, ReferenceSheetEntry, TopicEntry } from '../types/catalog';

export type CatalogItem = LessonEntry | ReferenceSheetEntry;

export type OnOpenCatalogItem = (
  item: CatalogItem,
  topic: TopicEntry,
  event: MouseEvent<HTMLAnchorElement>,
) => void;

export interface TopicSectionProps {
  topic: TopicEntry;
  baseUrl: string;
  isFiltering?: boolean;
  onOpenItem?: OnOpenCatalogItem;
}

export function TopicSection({
  topic,
  baseUrl,
  isFiltering = false,
  onOpenItem,
}: TopicSectionProps) {
  const isEmpty = topic.lessons.length === 0 && topic.referenceSheets.length === 0;
  const sectionId = `topic-${topic.slug}`;
  const titleId = `topic-${topic.slug}-title`;
  const lessonsHeadingId = `topic-${topic.slug}-lessons`;
  const refsHeadingId = `topic-${topic.slug}-references`;

  const showLessonsColumn = !isFiltering || topic.lessons.length > 0;
  const showRefsColumn = !isFiltering || topic.referenceSheets.length > 0;
  const showSplitGrid = showLessonsColumn && showRefsColumn;

  const handleLinkClick = (item: CatalogItem) => (event: MouseEvent<HTMLAnchorElement>) => {
    onOpenItem?.(item, topic, event);
  };

  return (
    <section
      id={sectionId}
      aria-labelledby={titleId}
      className="rounded-lg border border-[var(--rule)] bg-[var(--panel)]/65 p-5 shadow-[0_1px_0_rgba(29,29,31,0.03)] sm:p-8"
    >
      <header className="border-b border-[var(--rule)] pb-5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h2
              id={titleId}
              className="text-2xl font-normal tracking-tight text-[var(--ink)] sm:text-[1.65rem]"
            >
              {topic.title}
            </h2>
            {topic.zhTitle && (
              <span className="font-ui text-base text-[var(--muted)]">{topic.zhTitle}</span>
            )}
          </div>

          <span className="font-ui text-xs tracking-wider text-[var(--muted)] uppercase">
            {topic.lessons.length} {topic.lessons.length === 1 ? 'lesson' : 'lessons'} ·{' '}
            {topic.referenceSheets.length}{' '}
            {topic.referenceSheets.length === 1 ? 'reference' : 'references'}
            <span className="ml-1.5 hidden sm:inline">
              / {topic.lessons.length} 课 · {topic.referenceSheets.length} 份速查表
            </span>
          </span>
        </div>

        {topic.missionSummary && (
          <div className="mt-3 space-y-1 text-sm leading-relaxed">
            {topic.missionSummary.en && (
              <p className="text-[var(--ink)]/90">{topic.missionSummary.en}</p>
            )}
            {topic.missionSummary.zh && (
              <p className="font-ui text-[var(--muted)]">{topic.missionSummary.zh}</p>
            )}
          </div>
        )}
      </header>

      {isEmpty ? (
        <div className="mt-5 rounded-md border border-dashed border-[var(--rule)] bg-[var(--paper)]/70 px-4 py-4 text-sm text-[var(--muted)]">
          <p>No lessons published yet. New study units will appear here automatically.</p>
          <p className="font-ui mt-1">暂未发布课程。新增学习单元后将自动显示在此处。</p>
        </div>
      ) : (
        <div
          className={
            showSplitGrid
              ? 'mt-6 grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]'
              : 'mt-6 grid gap-8'
          }
        >
          {showLessonsColumn && (
            <div>
              <h3
                id={lessonsHeadingId}
                className="font-ui mb-3 text-xs font-semibold tracking-widest text-[var(--accent)] uppercase"
              >
                Lessons · 课程
              </h3>
              {topic.lessons.length === 0 ? (
                <p className="text-sm text-[var(--muted)]">
                  No lessons yet. <span className="font-ui">暂无课程。</span>
                </p>
              ) : (
                <ol
                  aria-labelledby={lessonsHeadingId}
                  className="divide-y divide-[var(--rule)]/80 rounded-md border border-[var(--rule)] bg-[var(--paper)]"
                >
                  {topic.lessons.map((lesson) => (
                    <li key={lesson.slug}>
                      <a
                        href={resolvePortalPath(baseUrl, lesson.href)}
                        onClick={handleLinkClick(lesson)}
                        className="group flex items-baseline gap-3.5 px-4 py-3 transition-colors hover:bg-[var(--panel-hover)]/65"
                      >
                        <span className="font-code shrink-0 rounded bg-[var(--accent-soft)] px-2 py-0.5 text-xs font-medium text-[var(--accent)] tabular-nums">
                          {lesson.code ?? '—'}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-base text-[var(--ink)] group-hover:text-[var(--accent)]">
                            {lesson.title}
                          </span>
                          {lesson.zhTitle && (
                            <span className="font-ui mt-0.5 block text-sm text-[var(--muted)]">
                              {lesson.zhTitle}
                            </span>
                          )}
                        </span>
                        <span
                          aria-hidden="true"
                          className="font-ui shrink-0 text-sm text-[var(--muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--accent)]"
                        >
                          →
                        </span>
                      </a>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          )}

          {showRefsColumn && (
            <div>
              <h3
                id={refsHeadingId}
                className="font-ui mb-3 text-xs font-semibold tracking-widest text-[var(--accent)] uppercase"
              >
                Reference Sheets · 速查表
              </h3>
              {topic.referenceSheets.length === 0 ? (
                <p className="text-sm text-[var(--muted)]">
                  No reference sheets yet. <span className="font-ui">暂无速查表。</span>
                </p>
              ) : (
                <ul
                  aria-labelledby={refsHeadingId}
                  className="divide-y divide-[var(--rule)]/80 rounded-md border border-[var(--rule)] bg-[var(--paper)]"
                >
                  {topic.referenceSheets.map((sheet) => (
                    <li key={sheet.slug}>
                      <a
                        href={resolvePortalPath(baseUrl, sheet.href)}
                        onClick={handleLinkClick(sheet)}
                        className="group flex items-baseline justify-between gap-3 px-4 py-3 transition-colors hover:bg-[var(--panel-hover)]/65"
                      >
                        <span className="min-w-0">
                          <span className="block text-sm font-medium text-[var(--ink)] group-hover:text-[var(--accent)]">
                            {sheet.title}
                          </span>
                          {sheet.zhTitle && (
                            <span className="font-ui mt-0.5 block text-xs text-[var(--muted)]">
                              {sheet.zhTitle}
                            </span>
                          )}
                        </span>
                        <span
                          aria-hidden="true"
                          className="font-ui shrink-0 text-xs text-[var(--muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--accent)]"
                        >
                          →
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
