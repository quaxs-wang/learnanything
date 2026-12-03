import { useMemo, useRef, useState } from 'react';
import type { PortalCatalog, TopicEntry } from '../types/catalog';
import { TopicSection, type OnOpenCatalogItem } from './TopicSection';

export interface HomeViewProps {
  catalog: PortalCatalog;
  baseUrl: string;
  onOpenItem?: OnOpenCatalogItem;
}

function matchesQuery(
  item: { title: string; zhTitle?: string; code?: string | null },
  normalizedQuery: string,
): boolean {
  if (!normalizedQuery) return true;
  return [item.title, item.zhTitle, item.code].some((field) =>
    field?.toLowerCase().includes(normalizedQuery),
  );
}

function filterTopic(topic: TopicEntry, normalizedQuery: string): TopicEntry | null {
  if (!normalizedQuery) return topic;

  const lessons = topic.lessons.filter((lesson) => matchesQuery(lesson, normalizedQuery));
  const referenceSheets = topic.referenceSheets.filter((sheet) =>
    matchesQuery(sheet, normalizedQuery),
  );

  if (lessons.length === 0 && referenceSheets.length === 0) {
    return null;
  }

  return {
    ...topic,
    lessons,
    referenceSheets,
  };
}

export function HomeView({ catalog, baseUrl, onOpenItem }: HomeViewProps) {
  const [query, setQuery] = useState('');
  const searchInputRef = useRef<HTMLInputElement>(null);

  const trimmedQuery = query.trim();
  const normalizedQuery = trimmedQuery.toLowerCase();
  const isFiltering = normalizedQuery.length > 0;

  const visibleTopics = useMemo(() => {
    if (!isFiltering) return catalog.topics;
    return catalog.topics
      .map((topic) => filterTopic(topic, normalizedQuery))
      .filter((topic): topic is TopicEntry => topic !== null);
  }, [catalog.topics, isFiltering, normalizedQuery]);

  const totalCounts = useMemo(
    () =>
      catalog.topics.reduce(
        (acc, topic) => ({
          lessons: acc.lessons + topic.lessons.length,
          references: acc.references + topic.referenceSheets.length,
        }),
        { lessons: 0, references: 0 },
      ),
    [catalog.topics],
  );

  const matchingItemCount = useMemo(
    () =>
      visibleTopics.reduce(
        (total, topic) => total + topic.lessons.length + topic.referenceSheets.length,
        0,
      ),
    [visibleTopics],
  );

  const handleClearFilter = () => {
    setQuery('');
    searchInputRef.current?.focus();
  };

  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)]">
      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-8 sm:py-14">
        <header className="border-b border-[var(--rule)] pb-8">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="font-ui text-xs font-semibold tracking-[0.14em] text-[var(--accent)] uppercase">
              LearnAnything · 双语学习门户
            </p>
            {catalog.topics.length > 0 && (
              <p className="font-ui text-xs text-[var(--muted)] tabular-nums">
                {catalog.topics.length} {catalog.topics.length === 1 ? 'topic' : 'topics'} ·{' '}
                {totalCounts.lessons} {totalCounts.lessons === 1 ? 'lesson' : 'lessons'} ·{' '}
                {totalCounts.references}{' '}
                {totalCounts.references === 1 ? 'reference' : 'references'}
              </p>
            )}
          </div>
          <h1 className="mt-2 text-3xl font-normal tracking-tight text-[var(--ink)] sm:text-4xl">
            Bilingual Study Portal
          </h1>
          <p className="mt-2 max-w-2xl text-base text-[var(--muted)] italic">
            Focused one-sitting lessons and one-page reference sheets across AP topics.
          </p>
          <p className="font-ui mt-1 max-w-2xl text-sm text-[var(--muted)]">
            各学科双语课程与一页速查表索引，打开即可直接阅读与练习。
          </p>

          <div className="mt-6 max-w-xl">
            <label
              htmlFor="portal-keyword-filter"
              className="font-ui mb-2 block text-xs font-semibold tracking-wider text-[var(--muted)] uppercase"
            >
              Filter lessons &amp; reference sheets · 按标题关键词筛选
            </label>
            <div className="flex items-stretch gap-2">
              <input
                ref={searchInputRef}
                id="portal-keyword-filter"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search by title, Chinese subtitle, or lesson # (e.g. Euler, 长除法, 0001)…"
                className="font-ui min-w-0 flex-1 rounded-md border border-[var(--rule)] bg-[var(--paper)] px-3.5 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--muted)]/80 focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/20"
              />
              {isFiltering && (
                <button
                  type="button"
                  onClick={handleClearFilter}
                  className="font-ui shrink-0 cursor-pointer rounded-md border border-[var(--rule)] bg-[var(--panel)] px-3.5 py-2 text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--panel-hover)] hover:text-[var(--accent)]"
                >
                  Clear · 清空
                </button>
              )}
            </div>
            {isFiltering && visibleTopics.length > 0 && (
              <p aria-live="polite" className="font-ui mt-2 text-xs text-[var(--muted)]">
                Showing {matchingItemCount} {matchingItemCount === 1 ? 'item' : 'items'} across{' '}
                {visibleTopics.length} {visibleTopics.length === 1 ? 'topic' : 'topics'} · 共匹配{' '}
                {matchingItemCount} 项，分布于 {visibleTopics.length} 个主题
              </p>
            )}
          </div>

          {visibleTopics.length > 1 && (
            <nav aria-label="Topics · 主题导航" className="mt-6 flex flex-wrap items-center gap-2">
              <span className="font-ui mr-1 text-xs font-medium tracking-wider text-[var(--muted)] uppercase">
                Jump to · 快速跳转
              </span>
              {visibleTopics.map((topic) => (
                <a
                  key={topic.slug}
                  href={`#topic-${topic.slug}`}
                  className="font-ui inline-flex items-center gap-1.5 rounded-full border border-[var(--rule)] bg-[var(--panel)] px-3 py-1 text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--panel-hover)] hover:text-[var(--accent)]"
                >
                  <span>{topic.title}</span>
                  <span className="text-[var(--muted)] tabular-nums">
                    {topic.lessons.length + topic.referenceSheets.length}
                  </span>
                </a>
              ))}
            </nav>
          )}
        </header>

        <main className="mt-10 space-y-8">
          {catalog.topics.length === 0 ? (
            <p className="rounded-lg border border-[var(--rule)] bg-[var(--panel)] p-6 text-sm text-[var(--muted)]">
              No topics discovered yet. <span className="font-ui">暂未发现任何学习主题。</span>
            </p>
          ) : visibleTopics.length === 0 ? (
            <div
              role="status"
              className="rounded-lg border border-[var(--rule)] bg-[var(--panel)]/70 p-6 sm:p-8"
            >
              <p className="text-base text-[var(--ink)]">
                No lessons or reference sheets match “{trimmedQuery}”.
              </p>
              <p className="font-ui mt-1 text-sm text-[var(--muted)]">
                没有找到匹配的课程或速查表，请尝试其他关键词或清空筛选。
              </p>
              <button
                type="button"
                onClick={handleClearFilter}
                className="font-ui mt-4 cursor-pointer rounded-md border border-[var(--accent)]/40 bg-[var(--paper)] px-4 py-2 text-xs font-medium text-[var(--accent)] transition-colors hover:bg-[var(--accent-soft)]"
              >
                Show all topics · 显示全部主题
              </button>
            </div>
          ) : (
            visibleTopics.map((topic) => (
              <TopicSection
                key={topic.slug}
                topic={topic}
                baseUrl={baseUrl}
                isFiltering={isFiltering}
                onOpenItem={onOpenItem}
              />
            ))
          )}
        </main>

        <footer className="font-ui mt-14 border-t border-[var(--rule)] pt-6 text-xs text-[var(--muted)]">
          Stateless bilingual study index · 无需登录，打开课程或速查表即可直接学习
        </footer>
      </div>
    </div>
  );
}
