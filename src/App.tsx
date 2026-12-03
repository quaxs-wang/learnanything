import { useCallback, useEffect, useState, type MouseEvent } from 'react';
import defaultCatalog from 'virtual:portal-catalog';
import { ReaderShell } from './components/ReaderShell';
import {
  buildPortalUrl,
  findCatalogSelection,
  readPortalRouteFromLocation,
  resolvePortalPath,
  type PortalRouteState,
} from './lib/portal-route';
import type { PortalCatalog, TopicEntry } from './types/catalog';

export interface AppProps {
  catalog?: PortalCatalog;
  baseUrl?: string;
}

export { resolvePortalPath };

const DEFAULT_DOCUMENT_TITLE = 'LearnAnything · 双语学习门户';

function isModifiedClick(event: MouseEvent<HTMLAnchorElement>): boolean {
  return (
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  );
}

function TopicSection({
  topic,
  baseUrl,
  onOpenItem,
}: {
  topic: TopicEntry;
  baseUrl: string;
  onOpenItem: (itemHref: string) => void;
}) {
  const isEmpty = topic.lessons.length === 0 && topic.referenceSheets.length === 0;

  const handleLinkClick = (href: string) => (event: MouseEvent<HTMLAnchorElement>) => {
    if (isModifiedClick(event)) return;
    event.preventDefault();
    onOpenItem(href);
  };

  return (
    <section
      aria-labelledby={`topic-${topic.slug}`}
      className="rounded-lg border border-[var(--rule)] bg-[var(--panel)]/65 p-6 sm:p-8"
    >
      <header className="border-b border-[var(--rule)] pb-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2
            id={`topic-${topic.slug}`}
            className="text-2xl font-normal tracking-tight text-[var(--ink)]"
          >
            {topic.title}
          </h2>
          <span className="font-ui text-xs tracking-wider text-[var(--muted)] uppercase">
            {topic.lessons.length} {topic.lessons.length === 1 ? 'lesson' : 'lessons'} ·{' '}
            {topic.referenceSheets.length}{' '}
            {topic.referenceSheets.length === 1 ? 'reference' : 'references'}
          </span>
        </div>

        {topic.missionSummary && (
          <div className="mt-3 space-y-1 text-sm leading-relaxed">
            <p className="text-[var(--ink)]/90">{topic.missionSummary.en}</p>
            {topic.missionSummary.zh && (
              <p className="font-ui text-[var(--muted)]">{topic.missionSummary.zh}</p>
            )}
          </div>
        )}
      </header>

      {isEmpty ? (
        <p className="mt-5 text-sm text-[var(--muted)]">
          No lessons published yet. <span className="font-ui">暂未发布课程。</span>
        </p>
      ) : (
        <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <div>
            <h3 className="font-ui mb-3 text-xs font-semibold tracking-widest text-[var(--accent)] uppercase">
              Lessons · 课程
            </h3>
            {topic.lessons.length === 0 ? (
              <p className="text-sm text-[var(--muted)]">
                No lessons yet. <span className="font-ui">暂无课程。</span>
              </p>
            ) : (
              <ol className="divide-y divide-[var(--rule)]/80 rounded-md border border-[var(--rule)] bg-[var(--paper)]">
                {topic.lessons.map((lesson) => (
                  <li key={lesson.slug}>
                    <a
                      href={resolvePortalPath(baseUrl, lesson.href)}
                      onClick={handleLinkClick(lesson.href)}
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

          <div>
            <h3 className="font-ui mb-3 text-xs font-semibold tracking-widest text-[var(--accent)] uppercase">
              Reference Sheets · 速查表
            </h3>
            {topic.referenceSheets.length === 0 ? (
              <p className="text-sm text-[var(--muted)]">
                No reference sheets yet. <span className="font-ui">暂无速查表。</span>
              </p>
            ) : (
              <ul className="divide-y divide-[var(--rule)]/80 rounded-md border border-[var(--rule)] bg-[var(--paper)]">
                {topic.referenceSheets.map((sheet) => (
                  <li key={sheet.slug}>
                    <a
                      href={resolvePortalPath(baseUrl, sheet.href)}
                      onClick={handleLinkClick(sheet.href)}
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
        </div>
      )}
    </section>
  );
}

export function App({
  catalog = defaultCatalog,
  baseUrl = import.meta.env.BASE_URL,
}: AppProps) {
  const [route, setRoute] = useState<PortalRouteState | null>(() =>
    readPortalRouteFromLocation(window.location.search, window.location.hash),
  );

  const selection = route
    ? findCatalogSelection(catalog, route.itemHref, baseUrl)
    : null;

  useEffect(() => {
    const handlePopState = () => {
      setRoute(
        readPortalRouteFromLocation(window.location.search, window.location.hash),
      );
    };

    window.addEventListener('popstate', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
    };
  }, []);

  useEffect(() => {
    if (selection) {
      document.title = `${selection.item.title} · ${selection.topic.title} — LearnAnything`;
    } else {
      document.title = DEFAULT_DOCUMENT_TITLE;
    }
  }, [selection]);

  const navigateToItem = useCallback((itemHref: string, hash = '') => {
    const nextUrl = buildPortalUrl(window.location.href, itemHref, hash);
    window.history.pushState({ view: itemHref }, '', nextUrl);
    setRoute({ itemHref, hash });
  }, []);

  const navigateToPortal = useCallback(() => {
    const nextUrl = buildPortalUrl(window.location.href, null);
    window.history.pushState({ view: null }, '', nextUrl);
    setRoute(null);
  }, []);

  if (selection) {
    return (
      <ReaderShell
        selection={selection}
        catalog={catalog}
        baseUrl={baseUrl}
        iframeHash={route?.hash ?? ''}
        onBackToPortal={navigateToPortal}
        onSelectItem={navigateToItem}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--ink)]">
      <div className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-14">
        <header className="border-b border-[var(--rule)] pb-8">
          <p className="font-ui text-xs font-semibold tracking-[0.14em] text-[var(--accent)] uppercase">
            LearnAnything · 双语学习门户
          </p>
          <h1 className="mt-2 text-3xl font-normal tracking-tight text-[var(--ink)] sm:text-4xl">
            Bilingual Study Portal
          </h1>
          <p className="mt-2 max-w-2xl text-base text-[var(--muted)] italic">
            Focused one-sitting lessons and one-page reference sheets across AP topics.
          </p>
          <p className="font-ui mt-1 max-w-2xl text-sm text-[var(--muted)]">
            各学科双语课程与一页速查表索引，打开即可直接阅读与练习。
          </p>
        </header>

        <main className="mt-10 space-y-8">
          {catalog.topics.length === 0 ? (
            <p className="rounded-lg border border-[var(--rule)] bg-[var(--panel)] p-6 text-sm text-[var(--muted)]">
              No topics discovered yet. <span className="font-ui">暂未发现任何学习主题。</span>
            </p>
          ) : (
            catalog.topics.map((topic) => (
              <TopicSection
                key={topic.slug}
                topic={topic}
                baseUrl={baseUrl}
                onOpenItem={navigateToItem}
              />
            ))
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
