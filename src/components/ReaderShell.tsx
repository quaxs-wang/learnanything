import { useEffect, useRef } from 'react';
import {
  findCatalogSelection,
  resolveFrameLink,
  resolvePortalPath,
  type CatalogSelection,
} from '../lib/portal-route';
import type { PortalCatalog } from '../types/catalog';

export interface ReaderShellProps {
  selection: CatalogSelection;
  catalog: PortalCatalog;
  baseUrl: string;
  iframeHash?: string;
  onBackToPortal: () => void;
  onSelectItem: (itemHref: string, hash?: string) => void;
}

function mergeExternalRel(existingRel: string | null): string {
  const tokens = new Set(
    (existingRel ?? '')
      .split(/\s+/)
      .map((token) => token.trim().toLowerCase())
      .filter(Boolean),
  );
  tokens.add('noopener');
  tokens.add('noreferrer');
  return Array.from(tokens).join(' ');
}

function markExternalLink(anchor: HTMLAnchorElement): void {
  anchor.setAttribute('target', '_blank');
  anchor.setAttribute('rel', mergeExternalRel(anchor.getAttribute('rel')));
}

export function ReaderShell({
  selection,
  catalog,
  baseUrl,
  iframeHash = '',
  onBackToPortal,
  onSelectItem,
}: ReaderShellProps) {
  const { topic, item, previousLesson, nextLesson } = selection;
  const iframeSrc = `${resolvePortalPath(baseUrl, item.href)}${iframeHash}`;

  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const cleanupDocListenerRef = useRef<(() => void) | null>(null);
  const latestPropsRef = useRef({
    catalog,
    baseUrl,
    activeHref: item.href,
    onSelectItem,
  });

  latestPropsRef.current = {
    catalog,
    baseUrl,
    activeHref: item.href,
    onSelectItem,
  };

  useEffect(() => {
    return () => {
      cleanupDocListenerRef.current?.();
      cleanupDocListenerRef.current = null;
    };
  }, []);

  const handleIframeLoad = () => {
    const frame = iframeRef.current;
    if (!frame) return;

    cleanupDocListenerRef.current?.();
    cleanupDocListenerRef.current = null;

    const {
      catalog: currentCatalog,
      baseUrl: currentBaseUrl,
      activeHref,
      onSelectItem: selectItem,
    } = latestPropsRef.current;

    const fallbackDocBase = new URL(
      resolvePortalPath(currentBaseUrl, activeHref),
      window.location.origin,
    ).href;

    let docBaseHref = fallbackDocBase;
    try {
      const frameHref = frame.contentWindow?.location?.href;
      if (frameHref && frameHref !== 'about:blank') {
        const frameUrl = new URL(frameHref, window.location.origin);
        docBaseHref = frameUrl.href;

        if (frameUrl.origin === window.location.origin) {
          const loadedSelection = findCatalogSelection(
            currentCatalog,
            frameUrl.pathname,
            currentBaseUrl,
          );
          if (loadedSelection && loadedSelection.item.href !== activeHref) {
            selectItem(loadedSelection.item.href, frameUrl.hash);
          }
        }
      }
    } catch {
      // Cross-origin frame access is safely ignored.
    }

    let doc: Document | null = null;
    try {
      doc = frame.contentDocument;
    } catch {
      doc = null;
    }
    if (!doc) return;

    const anchors = doc.querySelectorAll('a[href]');
    for (const anchor of anchors) {
      const rawHref = anchor.getAttribute('href');
      if (!rawHref) continue;

      const resolved = resolveFrameLink(
        rawHref,
        docBaseHref,
        window.location.origin,
        currentBaseUrl,
        currentCatalog,
      );
      if (resolved.kind === 'external') {
        markExternalLink(anchor as HTMLAnchorElement);
      }
    }

    const handleDocClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const rawTarget = event.target as
        | (EventTarget & { closest?: Element['closest']; parentElement?: Element | null })
        | null;
      const element =
        rawTarget && typeof rawTarget.closest === 'function'
          ? rawTarget
          : rawTarget?.parentElement ?? null;
      if (!element || typeof element.closest !== 'function') return;

      const anchor = element.closest('a[href]');
      if (!anchor) return;
      if (anchor.hasAttribute('download')) return;

      const rawHref = anchor.getAttribute('href');
      if (!rawHref) return;

      const latest = latestPropsRef.current;
      const effectiveBase = (() => {
        try {
          const href = frame.contentWindow?.location?.href;
          if (href && href !== 'about:blank') return href;
        } catch {
          // Ignore cross-origin error.
        }
        return new URL(
          resolvePortalPath(latest.baseUrl, latest.activeHref),
          window.location.origin,
        ).href;
      })();

      const resolved = resolveFrameLink(
        rawHref,
        effectiveBase,
        window.location.origin,
        latest.baseUrl,
        latest.catalog,
      );

      if (resolved.kind === 'external') {
        markExternalLink(anchor as HTMLAnchorElement);
        return;
      }

      if (resolved.kind === 'catalog' && resolved.itemHref) {
        event.preventDefault();
        latest.onSelectItem(resolved.itemHref, resolved.hash ?? '');
      }
    };

    doc.addEventListener('click', handleDocClick);
    cleanupDocListenerRef.current = () => {
      doc?.removeEventListener('click', handleDocClick);
    };
  };

  return (
    <div className="h-viewport flex flex-col overflow-hidden bg-[var(--paper)] text-[var(--ink)]">
      <header className="shrink-0 border-b border-[var(--rule)] bg-[var(--panel)]/95">
        <nav
          aria-label="Reader navigation · 阅读导航"
          className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-3 py-2.5 sm:px-6"
        >
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <button
              type="button"
              onClick={onBackToPortal}
              className="font-ui inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-md border border-[var(--rule)] bg-[var(--paper)] px-2.5 py-1.5 text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--panel-hover)] hover:text-[var(--accent)]"
            >
              <span aria-hidden="true">←</span>
              <span>Back to Portal</span>
              <span className="text-[var(--muted)]">· 返回目录</span>
            </button>

            <div className="min-w-0 flex-1">
              <div className="font-ui flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[var(--muted)]">
                <span className="font-semibold tracking-wider text-[var(--accent)] uppercase">
                  {topic.title}
                </span>
                <span aria-hidden="true">·</span>
                {item.kind === 'lesson' ? (
                  <span className="font-code rounded bg-[var(--accent-soft)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--accent)] tabular-nums">
                    {item.code ?? 'Lesson'}
                  </span>
                ) : (
                  <span className="rounded bg-[var(--accent-soft)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--accent)]">
                    Reference · 速查表
                  </span>
                )}
              </div>
              <div className="flex min-w-0 flex-wrap items-baseline gap-x-2">
                <span className="max-w-full truncate text-sm font-medium text-[var(--ink)] sm:text-base">
                  {item.title}
                </span>
                {item.zhTitle && (
                  <span className="font-ui max-w-full truncate text-xs text-[var(--muted)] sm:text-sm">
                    {item.zhTitle}
                  </span>
                )}
              </div>
            </div>
          </div>

          {item.kind === 'lesson' && (
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                disabled={!previousLesson}
                onClick={() => previousLesson && onSelectItem(previousLesson.href)}
                title={
                  previousLesson
                    ? `${previousLesson.code ?? ''} ${previousLesson.title}`.trim()
                    : undefined
                }
                className="font-ui inline-flex cursor-pointer items-center gap-1 rounded-md border border-[var(--rule)] bg-[var(--paper)] px-2.5 py-1.5 text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--panel-hover)] hover:text-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:border-[var(--rule)] disabled:hover:bg-[var(--paper)] disabled:hover:text-[var(--ink)]"
              >
                <span aria-hidden="true">←</span>
                <span>Previous</span>
                <span className="hidden text-[var(--muted)] sm:inline">· 上一课</span>
              </button>

              <button
                type="button"
                disabled={!nextLesson}
                onClick={() => nextLesson && onSelectItem(nextLesson.href)}
                title={
                  nextLesson ? `${nextLesson.code ?? ''} ${nextLesson.title}`.trim() : undefined
                }
                className="font-ui inline-flex cursor-pointer items-center gap-1 rounded-md border border-[var(--rule)] bg-[var(--paper)] px-2.5 py-1.5 text-xs font-medium text-[var(--ink)] transition-colors hover:border-[var(--accent)] hover:bg-[var(--panel-hover)] hover:text-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:border-[var(--rule)] disabled:hover:bg-[var(--paper)] disabled:hover:text-[var(--ink)]"
              >
                <span>Next</span>
                <span className="hidden text-[var(--muted)] sm:inline">· 下一课</span>
                <span aria-hidden="true">→</span>
              </button>
            </div>
          )}
        </nav>
      </header>

      <iframe
        ref={iframeRef}
        src={iframeSrc}
        title={`${topic.title}: ${item.title}`}
        onLoad={handleIframeLoad}
        className="min-h-0 w-full flex-1 border-0 bg-[var(--paper)]"
      />
    </div>
  );
}
