// @vitest-environment jsdom
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT_DIR = process.cwd();
const CALC_DIR = join(ROOT_DIR, 'ap-calculus-bc');
const LESSONS_DIR = join(CALC_DIR, 'lessons');
const REFERENCE_DIR = join(CALC_DIR, 'reference');

const LESSON_0012_PATH = join(LESSONS_DIR, '0012-separation-of-variables-particular.html');
const LESSON_0013_PATH = join(LESSONS_DIR, '0013-exponential-models.html');
const LESSON_0014_PATH = join(LESSONS_DIR, '0014-logistic-models.html');
const REF_EXP_PATH = join(REFERENCE_DIR, 'exponential-models.html');
const REF_LOG_PATH = join(REFERENCE_DIR, 'logistic-models.html');
const KP_INDEX_PATH = join(REFERENCE_DIR, 'knowledge-point-index.html');

interface ParsedHtml {
  filePath: string;
  raw: string;
  doc: Document;
  ids: Set<string>;
  duplicateIds: string[];
}

const parsedCache = new Map<string, ParsedHtml>();

function parseHtmlFile(filePath: string): ParsedHtml {
  const normalized = resolve(filePath);
  const cached = parsedCache.get(normalized);
  if (cached) return cached;

  const raw = readFileSync(normalized, 'utf8');
  const doc = new DOMParser().parseFromString(raw, 'text/html');

  const ids = new Set<string>();
  const duplicateIds: string[] = [];
  for (const el of doc.querySelectorAll('[id]')) {
    const id = el.getAttribute('id') ?? '';
    if (!id) continue;
    if (ids.has(id)) {
      duplicateIds.push(id);
    } else {
      ids.add(id);
    }
  }

  const parsed: ParsedHtml = { filePath: normalized, raw, doc, ids, duplicateIds };
  parsedCache.set(normalized, parsed);
  return parsed;
}

function getCalculusHtmlFiles(): string[] {
  const files: string[] = [];
  for (const dir of [LESSONS_DIR, REFERENCE_DIR]) {
    if (!existsSync(dir)) continue;
    for (const entry of readdirSync(dir).sort()) {
      if (entry.toLowerCase().endsWith('.html')) {
        files.push(join(dir, entry));
      }
    }
  }
  return files;
}

function isExternalOrSpecialHref(href: string): boolean {
  const trimmed = href.trim();
  return (
    trimmed === '' ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('https://') ||
    trimmed.startsWith('mailto:') ||
    trimmed.startsWith('tel:') ||
    trimmed.startsWith('javascript:') ||
    trimmed.startsWith('data:')
  );
}

const FORBIDDEN_BC_SCOPE_PATTERNS: Array<{ label: string; pattern: RegExp }> = [
  { label: 'partial derivative', pattern: /partial\s+derivative/i },
  { label: '\\partial', pattern: /\\partial(?![a-zA-Z])/i },
  { label: '偏导', pattern: /偏导/ },
  { label: 'Picard', pattern: /\bPicard\b/i },
  { label: 'Lindelöf / Lindelof', pattern: /\bLindel(?:ö|o)f\b/i },
  { label: 'Lipschitz', pattern: /\bLipschitz\b/i },
  { label: 'existence and uniqueness', pattern: /existence\s+and\s+uniqueness/i },
  { label: '存在唯一性', pattern: /存在唯一性/ },
  { label: 'integrating factor', pattern: /integrating\s+factor/i },
  { label: '积分因子', pattern: /积分因子/ },
  { label: 'Wronskian', pattern: /\bWronskian\b/i },
];

const REQUIRED_KP_INDEX_ANCHORS = [
  'kp-abs-def',
  'kp-exp-laws',
  'kp-even-root',
  'kp-reciprocal-sign',
  'kp-function-single-output',
  'kp-domain-asymptotes',
  'kp-domain-radicals',
  'kp-continuity-ivt',
  'kp-diff-implies-cont',
  'kp-power-rule-diff',
  'kp-chain-rule',
  'kp-tangent-line',
  'kp-power-rule-int',
  'kp-ftc-part1',
  'kp-ftc-zero-width',
];

describe('AP Calculus BC integrity & Topics 7.7–7.9 acceptance suite', () => {
  it('verifies no duplicate id attributes exist in any ap-calculus-bc HTML file', () => {
    const files = getCalculusHtmlFiles();
    expect(files.length).toBeGreaterThan(0);

    const violations: string[] = [];
    for (const file of files) {
      const parsed = parseHtmlFile(file);
      if (parsed.duplicateIds.length > 0) {
        violations.push(`${file}: duplicate ids [${parsed.duplicateIds.join(', ')}]`);
      }
    }
    expect(violations).toEqual([]);
  });

  it('verifies all relative links, scripts, stylesheets, and #fragment anchors resolve across ap-calculus-bc/', () => {
    const files = getCalculusHtmlFiles();
    const broken: string[] = [];

    for (const file of files) {
      const parsed = parseHtmlFile(file);
      const baseDir = dirname(file);

      // Check <a href="..."> and <link href="...">
      for (const el of parsed.doc.querySelectorAll('a[href], link[href]')) {
        const href = el.getAttribute('href') ?? '';
        if (isExternalOrSpecialHref(href)) continue;

        const hashIndex = href.indexOf('#');
        const rawPath = hashIndex === -1 ? href : href.slice(0, hashIndex);
        const cleanPath = rawPath.split('?')[0];
        const rawFragment = hashIndex === -1 ? '' : href.slice(hashIndex + 1);
        const fragment = rawFragment ? decodeURIComponent(rawFragment) : '';

        const targetPath = cleanPath ? resolve(baseDir, cleanPath) : resolve(file);
        if (!existsSync(targetPath) || !statSync(targetPath).isFile()) {
          broken.push(`${file} -> href="${href}" (missing target file: ${targetPath})`);
          continue;
        }

        if (fragment) {
          if (!targetPath.toLowerCase().endsWith('.html')) {
            broken.push(`${file} -> href="${href}" (fragment on non-HTML target)`);
            continue;
          }
          const targetParsed = parseHtmlFile(targetPath);
          if (!targetParsed.ids.has(fragment)) {
            broken.push(`${file} -> href="${href}" (missing #${fragment} in ${targetPath})`);
          }
        }
      }

      // Check <script src="..."> and <img src="...">
      for (const el of parsed.doc.querySelectorAll('script[src], img[src]')) {
        const src = el.getAttribute('src') ?? '';
        if (isExternalOrSpecialHref(src)) continue;
        const cleanPath = src.split('#')[0].split('?')[0];
        const targetPath = resolve(baseDir, cleanPath);
        if (!existsSync(targetPath) || !statSync(targetPath).isFile()) {
          broken.push(`${file} -> src="${src}" (missing target file: ${targetPath})`);
        }
      }
    }

    expect(broken).toEqual([]);
  });

  it('enforces strict AP Calculus BC scope (no forbidden university ODE terms) across Lessons 0012–0014 and reference sheets', () => {
    const scopedFiles = [
      LESSON_0012_PATH,
      LESSON_0013_PATH,
      LESSON_0014_PATH,
      REF_EXP_PATH,
      REF_LOG_PATH,
      KP_INDEX_PATH,
    ];
    for (const file of scopedFiles) {
      expect(existsSync(file), `Missing ${file}`).toBe(true);
    }

    const violations: string[] = [];
    for (const file of scopedFiles) {
      const { raw } = parseHtmlFile(file);
      for (const { label, pattern } of FORBIDDEN_BC_SCOPE_PATTERNS) {
        if (pattern.test(raw)) {
          violations.push(`${file} contains forbidden out-of-scope term: ${label}`);
        }
      }
    }

    expect(violations).toEqual([]);
  });

  function assertLessonInvariants(opts: {
    filePath: string;
    label: string;
    minDiagramSvgs: number;
    expectedRefHref: string;
  }) {
    const { filePath, label, minDiagramSvgs, expectedRefHref } = opts;
    expect(existsSync(filePath), `Missing ${filePath}`).toBe(true);
    const { raw, doc } = parseHtmlFile(filePath);

    // Required shared ../../assets/ references
    for (const assetRel of [
      '../../assets/style.css',
      '../../assets/katex/katex.min.css',
      '../../assets/katex/katex.min.js',
      '../../assets/katex/contrib/auto-render.min.js',
      '../../assets/math.js',
      '../../assets/quiz.js',
    ]) {
      expect(raw, `${label} must reference ${assetRel}`).toContain(assetRel);
    }

    // Top lesson navigation bar with link to reference sheet
    const nav = doc.querySelector('nav.lesson-nav');
    expect(nav, `${label} must include <nav class="lesson-nav">`).not.toBeNull();
    expect(
      nav!.querySelector(`a[href="${expectedRefHref}"]`),
      `${label} nav must link to ${expectedRefHref}`,
    ).not.toBeNull();

    // Step-by-step worked solution boxes
    const stepBoxes = doc.querySelectorAll('div.step-box');
    expect(stepBoxes.length, `${label} must include <div class="step-box"> worked solutions`).toBeGreaterThanOrEqual(3);

    // Embedded static SVGs inside <figure class="diagram">, with no $ delimiters inside <svg>
    const diagramSvgs = Array.from(doc.querySelectorAll('figure.diagram > svg'));
    expect(diagramSvgs.length, `${label} must have >= ${minDiagramSvgs} diagram SVGs`).toBeGreaterThanOrEqual(
      minDiagramSvgs,
    );

    for (const [index, svg] of diagramSvgs.entries()) {
      expect(
        svg.textContent ?? '',
        `${label} SVG #${index + 1} textContent must not contain "$" KaTeX delimiters`,
      ).not.toContain('$');
      expect(
        svg.innerHTML,
        `${label} SVG #${index + 1} innerHTML must not contain "$" KaTeX delimiters`,
      ).not.toContain('$');
      const viewBox = svg.getAttribute('viewBox') ?? '';
      expect(viewBox, `${label} SVG #${index + 1} missing viewBox`).toBeTruthy();
      const parts = viewBox.trim().split(/[\s,]+/).map(Number);
      expect(parts, `${label} SVG #${index + 1} viewBox must have 4 numbers`).toHaveLength(4);
      expect(parts.every(Number.isFinite), `${label} SVG #${index + 1} viewBox numbers must be finite`).toBe(true);
      expect(parts[2], `${label} SVG #${index + 1} viewBox width > 0`).toBeGreaterThan(0);
      expect(parts[3], `${label} SVG #${index + 1} viewBox height > 0`).toBeGreaterThan(0);

      expect(svg.getAttribute('id') ?? '', `${label} SVG #${index + 1} must have id="fig-..."`).toMatch(/^fig-/);
      expect(svg.getAttribute('role'), `${label} SVG #${index + 1} must have role="img"`).toBe('img');
      expect(
        (svg.getAttribute('aria-label') ?? '').trim().length,
        `${label} SVG #${index + 1} must have non-empty aria-label`,
      ).toBeGreaterThan(0);
    }

    // Knowledge-point section, .kp-table inside .kp-category, and .kp-link badges
    expect(doc.querySelector('h2#kp-index'), `${label} must have <h2 id="kp-index">`).not.toBeNull();
    const kpTables = doc.querySelectorAll('.kp-category table.kp-table');
    expect(kpTables.length, `${label} must include .kp-category table.kp-table`).toBeGreaterThan(0);
    const kpLinks = doc.querySelectorAll('a.kp-link');
    expect(kpLinks.length, `${label} must include inline .kp-link badges`).toBeGreaterThan(0);

    // Bilingual + pedagogical elements
    expect(raw, `${label} must contain "Try first"`).toContain('Try first');
    expect(doc.querySelectorAll('details').length, `${label} must have >= 3 <details>`).toBeGreaterThanOrEqual(3);
    expect(doc.querySelectorAll('p.zh').length, `${label} must have >= 5 <p class="zh">`).toBeGreaterThanOrEqual(5);
    expect(doc.querySelector('footer'), `${label} must include <footer>`).not.toBeNull();

    // Quiz with 5 .q questions and rotated data-answer
    const quiz = doc.querySelector('div.quiz');
    expect(quiz, `${label} must include <div class="quiz">`).not.toBeNull();
    const questions = Array.from(quiz!.querySelectorAll('.q[data-answer]'));
    expect(questions, `${label} must have 5 quiz questions`).toHaveLength(5);

    const answerIndices: number[] = [];
    for (const [qi, q] of questions.entries()) {
      const answerRaw = q.getAttribute('data-answer');
      const answerNum = Number(answerRaw);
      const buttons = q.querySelectorAll('.opts button');
      expect(buttons.length, `${label} Quiz Q${qi + 1} must have 4 options`).toBe(4);
      expect(Number.isInteger(answerNum) && answerNum >= 0 && answerNum < buttons.length).toBe(true);
      expect(q.querySelector('.feedback'), `${label} Quiz Q${qi + 1} missing .feedback`).not.toBeNull();
      expect(q.querySelector('.explain'), `${label} Quiz Q${qi + 1} missing .explain`).not.toBeNull();
      answerIndices.push(answerNum);
    }

    expect(new Set(answerIndices).size, `${label} Quiz data-answer values must be rotated`).toBeGreaterThanOrEqual(3);
  }

  it.each([
    {
      filePath: LESSON_0012_PATH,
      label: 'Lesson 0012',
      minDiagramSvgs: 6,
      expectedRefHref: '../reference/separation-of-variables.html',
    },
    {
      filePath: LESSON_0013_PATH,
      label: 'Lesson 0013',
      minDiagramSvgs: 4,
      expectedRefHref: '../reference/exponential-models.html',
    },
    {
      filePath: LESSON_0014_PATH,
      label: 'Lesson 0014',
      minDiagramSvgs: 4,
      expectedRefHref: '../reference/logistic-models.html',
    },
  ])(
    'verifies $label structural, SVG, .step-box, #kp-index, bilingual, and quiz requirements',
    (opts) => {
      assertLessonInvariants(opts);
    },
  );

  it('verifies reference/exponential-models.html and reference/logistic-models.html anchors, assets, and cross-links', () => {
    const refSpecs = [
      {
        filePath: REF_EXP_PATH,
        label: 'reference/exponential-models.html',
        requiredAnchors: [
          'kp-ref-core',
          'kp-ref-two-points',
          'kp-ref-half-life',
          'kp-ref-cooling',
          'kp-ref-motion',
          'kp-ref-traps',
        ],
        expectedLessonLinkPrefix: '../lessons/0013-exponential-models.html',
      },
      {
        filePath: REF_LOG_PATH,
        label: 'reference/logistic-models.html',
        requiredAnchors: ['kp-ref-forms', 'kp-ref-behavior', 'kp-ref-concavity', 'kp-ref-traps'],
        expectedLessonLinkPrefix: '../lessons/0014-logistic-models.html',
      },
    ];

    for (const spec of refSpecs) {
      expect(existsSync(spec.filePath), `Missing ${spec.filePath}`).toBe(true);
      const { raw, doc, ids } = parseHtmlFile(spec.filePath);

      expect(doc.querySelector('h1')?.textContent?.trim().length).toBeGreaterThan(0);
      expect(doc.querySelector('p.zh-sub')?.textContent?.trim().length).toBeGreaterThan(0);

      for (const assetRel of [
        '../../assets/style.css',
        '../../assets/katex/katex.min.css',
        '../../assets/katex/katex.min.js',
        '../../assets/katex/contrib/auto-render.min.js',
        '../../assets/math.js',
      ]) {
        expect(raw, `${spec.label} must reference ${assetRel}`).toContain(assetRel);
      }

      const missingAnchors = spec.requiredAnchors.filter((id) => !ids.has(id));
      expect(missingAnchors, `${spec.label} missing anchors`).toEqual([]);

      const kpLinks = Array.from(doc.querySelectorAll('a.kp-link')).map((a) => a.getAttribute('href') ?? '');
      expect(
        kpLinks.some((href) => href.startsWith(spec.expectedLessonLinkPrefix)),
        `${spec.label} must have .kp-link pointing to ${spec.expectedLessonLinkPrefix}`,
      ).toBe(true);
      expect(
        kpLinks.some((href) => href.startsWith('knowledge-point-index.html')),
        `${spec.label} must have .kp-link pointing to knowledge-point-index.html`,
      ).toBe(true);
    }
  });

  it('verifies knowledge-point-index.html exists with Portal metadata, required #kp-* anchors, and Topics 7.8–7.9 links', () => {
    expect(existsSync(KP_INDEX_PATH), `Missing ${KP_INDEX_PATH}`).toBe(true);
    const { raw, doc, ids } = parseHtmlFile(KP_INDEX_PATH);

    expect(doc.querySelector('h1')?.textContent?.trim().length).toBeGreaterThan(0);
    expect(doc.querySelector('p.zh-sub')?.textContent?.trim().length).toBeGreaterThan(0);

    for (const assetRel of [
      '../../assets/style.css',
      '../../assets/katex/katex.min.css',
      '../../assets/katex/katex.min.js',
      '../../assets/katex/contrib/auto-render.min.js',
      '../../assets/math.js',
    ]) {
      expect(raw, `knowledge-point-index.html must reference ${assetRel}`).toContain(assetRel);
    }

    const missingAnchors = REQUIRED_KP_INDEX_ANCHORS.filter((id) => !ids.has(id));
    expect(missingAnchors).toEqual([]);

    expect(doc.querySelectorAll('.kp-category table.kp-table').length).toBeGreaterThan(0);
    const hrefs = Array.from(doc.querySelectorAll('a[href]')).map((a) => a.getAttribute('href') ?? '');
    for (const expectedTarget of [
      '0013-exponential-models.html',
      '0014-logistic-models.html',
      'exponential-models.html',
      'logistic-models.html',
    ]) {
      expect(
        hrefs.some((href) => href.includes(expectedTarget)),
        `knowledge-point-index.html must link to ${expectedTarget}`,
      ).toBe(true);
    }
  });
});
