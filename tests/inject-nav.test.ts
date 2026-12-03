import { describe, expect, it } from 'vitest';
import { findCatalogSelection } from '../src/content/catalog-lookup';
import { injectPortalNav } from '../src/content/inject-nav';
import type { PortalCatalog } from '../src/types/catalog';

const SAMPLE_CATALOG: PortalCatalog = {
  topics: [
    {
      slug: 'ap-calculus-bc',
      title: 'AP Calculus BC',
      lessons: [
        {
          kind: 'lesson',
          slug: '0001-integration-by-long-division',
          number: 1,
          code: '0001',
          title: 'Integration by Long Division',
          href: 'ap-calculus-bc/lessons/0001-integration-by-long-division.html',
        },
        {
          kind: 'lesson',
          slug: '0002-integration-by-parts-basics',
          number: 2,
          code: '0002',
          title: 'Integration by Parts & Review',
          href: 'ap-calculus-bc/lessons/0002-integration-by-parts-basics.html',
        },
        {
          kind: 'lesson',
          slug: '0003-integration-by-parts-advanced',
          number: 3,
          code: '0003',
          title: 'Integration by Parts, Part 2',
          href: 'ap-calculus-bc/lessons/0003-integration-by-parts-advanced.html',
        },
      ],
      referenceSheets: [
        {
          kind: 'reference',
          slug: 'long-division-integration',
          title: 'Integration by Long Division',
          href: 'ap-calculus-bc/reference/long-division-integration.html',
        },
      ],
    },
  ],
};

const SAMPLE_LESSON_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Lesson 0002</title>
  <link rel="stylesheet" href="../../assets/style.css">
</head>
<body>
  <h1>Integration by Parts &amp; Review</h1>
  <p>Content stays intact: $\\int u\\,dv$.</p>
</body>
</html>`;

describe('injectPortalNav', () => {
  it('injects Back to Portal and sequential Previous/Next links into a Lesson while keeping content intact', () => {
    const selection = findCatalogSelection(
      SAMPLE_CATALOG,
      'ap-calculus-bc/lessons/0002-integration-by-parts-basics.html',
      '/learnanything/',
    );
    expect(selection).not.toBeNull();

    const injected = injectPortalNav(SAMPLE_LESSON_HTML, selection!, '/learnanything/');

    expect(injected).toContain('href="/learnanything/"');
    expect(injected).toContain('Back to Portal · 返回目录');
    expect(injected).toContain('AP Calculus BC &middot; Lesson 0002');
    expect(injected).toContain(
      'href="/learnanything/ap-calculus-bc/lessons/0001-integration-by-long-division.html"',
    );
    expect(injected).toContain(
      'href="/learnanything/ap-calculus-bc/lessons/0003-integration-by-parts-advanced.html"',
    );
    expect(injected).toContain('<h1>Integration by Parts &amp; Review</h1>');
    expect(injected).toContain('href="../../assets/style.css"');
    expect(injected).not.toContain('<iframe');
  });

  it('disables Previous on the first Lesson and omits pager links on a Reference Sheet', () => {
    const firstLesson = findCatalogSelection(
      SAMPLE_CATALOG,
      'ap-calculus-bc/lessons/0001-integration-by-long-division.html',
      '/learnanything/',
    );
    const firstHtml = injectPortalNav(SAMPLE_LESSON_HTML, firstLesson!, '/learnanything/');
    expect(firstHtml).toContain('aria-disabled="true"');
    expect(firstHtml).toContain(
      'href="/learnanything/ap-calculus-bc/lessons/0002-integration-by-parts-basics.html"',
    );

    const refSelection = findCatalogSelection(
      SAMPLE_CATALOG,
      'ap-calculus-bc/reference/long-division-integration.html',
      '/learnanything/',
    );
    const refHtml = injectPortalNav(SAMPLE_LESSON_HTML, refSelection!, '/learnanything/');
    expect(refHtml).toContain('href="/learnanything/"');
    expect(refHtml).toContain('Reference · 速查表');
    expect(refHtml).not.toContain('Previous · 上一课');
    expect(refHtml).not.toContain('Next · 下一课');
  });

  it('is idempotent when called multiple times', () => {
    const selection = findCatalogSelection(
      SAMPLE_CATALOG,
      'ap-calculus-bc/lessons/0001-integration-by-long-division.html',
      '/',
    );
    const once = injectPortalNav(SAMPLE_LESSON_HTML, selection!, '/');
    const twice = injectPortalNav(once, selection!, '/');
    expect(twice).toBe(once);
  });
});
