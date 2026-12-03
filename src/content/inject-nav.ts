import { resolvePortalPath } from '../lib/paths';
import type { CatalogSelection } from './catalog-lookup';

const PORTAL_NAV_MARKER = 'data-portal-nav';

const PORTAL_NAV_STYLES = `<style ${PORTAL_NAV_MARKER}>
.portal-top-nav {
  font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.65rem 1rem;
  margin: 0 0 1.75rem;
  padding: 0.65rem 0.9rem;
  background: var(--panel, #f5f1e6);
  border: 1px solid var(--rule, #d9d4c7);
  border-radius: 6px;
  font-size: 0.875rem;
  line-height: 1.4;
}
.portal-top-nav a {
  color: var(--accent, #8a3b12);
  text-decoration: none;
  font-weight: 600;
}
.portal-top-nav a:hover {
  text-decoration: underline;
}
.portal-top-nav-context {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.35rem 0.6rem;
  min-width: 0;
}
.portal-top-nav-topic {
  color: var(--muted, #6b6b6b);
  font-size: 0.8rem;
}
.portal-top-nav-sep {
  color: var(--rule, #d9d4c7);
}
.portal-top-nav-pager {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-left: auto;
}
.portal-top-nav-disabled {
  color: var(--muted, #6b6b6b);
  opacity: 0.6;
}
@media print {
  .portal-top-nav {
    display: none;
  }
}
</style>`;

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function buildNavMarkup(selection: CatalogSelection, baseUrl: string): string {
  const { topic, item, previousLesson, nextLesson } = selection;
  const portalHomeHref = resolvePortalPath(baseUrl, '');
  const itemBadge =
    item.kind === 'lesson'
      ? `Lesson ${item.code ?? ''}`.trim()
      : 'Reference · 速查表';

  const pagerHtml =
    item.kind === 'lesson'
      ? `<div class="portal-top-nav-pager">
    ${
      previousLesson
        ? `<a href="${escapeHtml(resolvePortalPath(baseUrl, previousLesson.href))}" title="${escapeHtml(previousLesson.title)}">&larr; Previous · 上一课</a>`
        : `<span class="portal-top-nav-disabled" aria-disabled="true">&larr; Previous · 上一课</span>`
    }
    ${
      nextLesson
        ? `<a href="${escapeHtml(resolvePortalPath(baseUrl, nextLesson.href))}" title="${escapeHtml(nextLesson.title)}">Next · 下一课 &rarr;</a>`
        : `<span class="portal-top-nav-disabled" aria-disabled="true">Next · 下一课 &rarr;</span>`
    }
  </div>`
      : '';

  return `<nav class="portal-top-nav" ${PORTAL_NAV_MARKER} aria-label="Portal navigation · 导航栏">
  <div class="portal-top-nav-context">
    <a href="${escapeHtml(portalHomeHref)}">&larr; Back to Portal · 返回目录</a>
    <span class="portal-top-nav-sep" aria-hidden="true">/</span>
    <span class="portal-top-nav-topic">${escapeHtml(topic.title)} &middot; ${escapeHtml(itemBadge)}</span>
  </div>
  ${pagerHtml}
</nav>`;
}

export function injectPortalNav(
  html: string,
  selection: CatalogSelection,
  baseUrl: string,
): string {
  if (html.includes(PORTAL_NAV_MARKER)) {
    return html;
  }

  let output = html;
  if (/<\/head>/i.test(output)) {
    output = output.replace(/<\/head>/i, `${PORTAL_NAV_STYLES}\n</head>`);
  } else {
    output = `${PORTAL_NAV_STYLES}\n${output}`;
  }

  const navMarkup = buildNavMarkup(selection, baseUrl);
  if (/<body\b[^>]*>/i.test(output)) {
    output = output.replace(/<body\b[^>]*>/i, (match) => `${match}\n${navMarkup}`);
  } else {
    output = `${navMarkup}\n${output}`;
  }

  return output;
}
