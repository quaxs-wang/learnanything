import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { buildPortalCatalog } from '../src/content/indexer';

const tempDirs: string[] = [];

function createWorkspaceFixture(): string {
  const dir = mkdtempSync(join(tmpdir(), 'learnanything-indexer-'));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) {
      rmSync(dir, { recursive: true, force: true });
    }
  }
});

describe('buildPortalCatalog', () => {
  it('discovers valid topics with mission metadata and excludes non-topic directories', () => {
    const root = createWorkspaceFixture();

    // Valid topic with MISSION.md and empty lessons/
    mkdirSync(join(root, 'ap-calculus-bc', 'lessons'), { recursive: true });
    writeFileSync(
      join(root, 'ap-calculus-bc', 'MISSION.md'),
      [
        '# Mission: AP Calculus BC',
        '',
        '## Why',
        'Prepare for and pass the AP Calculus BC exam in May 2027.',
        '目标：备考并通过 2027 年 5 月的 AP Calculus BC 考试。',
        '',
        '## Success looks like',
        '- Explain each topic.',
      ].join('\n'),
      'utf8',
    );
    writeFileSync(join(root, 'ap-calculus-bc', 'lessons', '.gitkeep'), '', 'utf8');

    // Non-topic directories that must be excluded even if they contain markdown or html
    for (const excluded of ['assets', 'docs', 'node_modules', 'dist', 'src', '.git', '.github']) {
      mkdirSync(join(root, excluded, 'lessons'), { recursive: true });
      writeFileSync(join(root, excluded, 'MISSION.md'), `# Mission: ${excluded}\n`, 'utf8');
    }

    // Random folder without MISSION.md or lessons/ must also be excluded
    mkdirSync(join(root, 'scratch-notes'), { recursive: true });
    writeFileSync(join(root, 'scratch-notes', 'readme.txt'), 'not a topic', 'utf8');

    const catalog = buildPortalCatalog(root);

    expect(catalog.topics).toEqual([
      {
        slug: 'ap-calculus-bc',
        title: 'AP Calculus BC',
        missionSummary: {
          en: 'Prepare for and pass the AP Calculus BC exam in May 2027.',
          zh: '目标：备考并通过 2027 年 5 月的 AP Calculus BC 考试。',
        },
        lessons: [],
        referenceSheets: [],
      },
    ]);
  });

  it('sorts lessons numerically and extracts decoded titles and Chinese subtitles', () => {
    const root = createWorkspaceFixture();
    const lessonsDir = join(root, 'ap-microeconomics', 'lessons');
    mkdirSync(lessonsDir, { recursive: true });

    // Create out-of-order numbered lessons (10, 2, 1) plus non-html ignored file
    writeFileSync(
      join(lessonsDir, '0010-euler-method.html'),
      `<!DOCTYPE html><html><head><title>Fallback</title></head><body><h1>Euler&apos;s Method</h1><p class="zh-sub">欧拉方法</p></body></html>`,
      'utf8',
    );
    writeFileSync(
      join(lessonsDir, '0002-supply-shifts.html'),
      `<!DOCTYPE html><html><head><title>0002 Title Fallback</title></head><body><p class="zh-sub">供求变动</p></body></html>`,
      'utf8',
    );
    writeFileSync(
      join(lessonsDir, '0001-factor-markets.html'),
      `<!DOCTYPE html><html><head><title>Ignored Title</title></head><body><h1>Factor Markets &amp; Derived Demand</h1><p class="zh-sub">要素市场导论</p></body></html>`,
      'utf8',
    );
    writeFileSync(join(lessonsDir, '.gitkeep'), '', 'utf8');

    const catalog = buildPortalCatalog(root);

    expect(catalog.topics).toHaveLength(1);
    expect(catalog.topics[0].title).toBe('Ap Microeconomics');
    expect(catalog.topics[0].lessons).toEqual([
      {
        kind: 'lesson',
        slug: '0001-factor-markets',
        number: 1,
        code: '0001',
        title: 'Factor Markets & Derived Demand',
        zhTitle: '要素市场导论',
        href: 'ap-microeconomics/lessons/0001-factor-markets.html',
      },
      {
        kind: 'lesson',
        slug: '0002-supply-shifts',
        number: 2,
        code: '0002',
        title: '0002 Title Fallback',
        zhTitle: '供求变动',
        href: 'ap-microeconomics/lessons/0002-supply-shifts.html',
      },
      {
        kind: 'lesson',
        slug: '0010-euler-method',
        number: 10,
        code: '0010',
        title: "Euler's Method",
        zhTitle: '欧拉方法',
        href: 'ap-microeconomics/lessons/0010-euler-method.html',
      },
    ]);
  });

  it('discovers and deterministically sorts reference sheets while ignoring non-html files', () => {
    const root = createWorkspaceFixture();
    const refDir = join(root, 'ap-statistics', 'reference');
    mkdirSync(refDir, { recursive: true });
    writeFileSync(join(root, 'ap-statistics', 'MISSION.md'), '# Mission: AP Statistics\n', 'utf8');

    writeFileSync(
      join(refDir, 'unit-3-glossary.html'),
      '<h1>Unit 3 Glossary &amp; Notation</h1><p class="zh-sub">第三单元术语与符号</p>',
      'utf8',
    );
    writeFileSync(
      join(refDir, 'confidence-intervals.html'),
      '<h1>Confidence Intervals</h1><p class="zh-sub">置信区间</p>',
      'utf8',
    );
    writeFileSync(join(refDir, '.gitkeep'), '', 'utf8');

    const catalog = buildPortalCatalog(root);

    expect(catalog.topics[0].referenceSheets).toEqual([
      {
        kind: 'reference',
        slug: 'confidence-intervals',
        title: 'Confidence Intervals',
        zhTitle: '置信区间',
        href: 'ap-statistics/reference/confidence-intervals.html',
      },
      {
        kind: 'reference',
        slug: 'unit-3-glossary',
        title: 'Unit 3 Glossary & Notation',
        zhTitle: '第三单元术语与符号',
        href: 'ap-statistics/reference/unit-3-glossary.html',
      },
    ]);
  });

  it('indexes the real repository topics accurately', () => {
    const catalog = buildPortalCatalog(process.cwd());
    const slugs = catalog.topics.map((topic) => topic.slug);

    expect(slugs).toEqual(['ap-calculus-bc', 'ap-microeconomics', 'ap-statistics', 'toefl']);

    const calc = catalog.topics.find((t) => t.slug === 'ap-calculus-bc');
    expect(calc?.title).toBe('AP Calculus BC');
    expect(calc?.lessons.map((l) => l.number)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20]);
    expect(calc?.referenceSheets).toHaveLength(13);
    expect(calc?.referenceSheets.some((sheet) => sheet.slug === 'knowledge-point-index')).toBe(true);

    const micro = catalog.topics.find((t) => t.slug === 'ap-microeconomics');
    expect(micro?.lessons[0].title).toBe('Introduction to Factor Markets & Derived Demand');
    expect(micro?.referenceSheets[0].title).toBe('Unit 5: Factor Markets — Formulas, Graphs & Glossary');

    const stats = catalog.topics.find((t) => t.slug === 'ap-statistics');
    expect(stats?.lessons).toHaveLength(1);
    expect(stats?.referenceSheets).toHaveLength(1);

    const toefl = catalog.topics.find((t) => t.slug === 'toefl');
    expect(toefl?.title).toBe('New TOEFL iBT (1–6 Scale)');
    expect(toefl?.lessons).toHaveLength(0);
    expect(toefl?.referenceSheets).toHaveLength(0);
  });
});
