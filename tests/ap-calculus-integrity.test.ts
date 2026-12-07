// @vitest-environment jsdom
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT_DIR = process.cwd();
const CALC_DIR = join(ROOT_DIR, 'ap-calculus-bc');
const LESSONS_DIR = join(CALC_DIR, 'lessons');
const REFERENCE_DIR = join(CALC_DIR, 'reference');

const LESSON_0012_PATH = join(LESSONS_DIR, '0012-separation-of-variables-particular.html');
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

describe('AP Calculus BC integrity & Topic 7.7 acceptance suite', () => {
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

  it('enforces strict AP Calculus BC scope (no forbidden university ODE terms) in Lesson 0012 and Knowledge-Point Index', () => {
    expect(existsSync(KP_INDEX_PATH), `Missing ${KP_INDEX_PATH}`).toBe(true);
    expect(existsSync(LESSON_0012_PATH), `Missing ${LESSON_0012_PATH}`).toBe(true);

    const violations: string[] = [];
    for (const file of [LESSON_0012_PATH, KP_INDEX_PATH]) {
      const { raw } = parseHtmlFile(file);
      for (const { label, pattern } of FORBIDDEN_BC_SCOPE_PATTERNS) {
        if (pattern.test(raw)) {
          violations.push(`${file} contains forbidden out-of-scope term: ${label}`);
        }
      }
    }

    expect(violations).toEqual([]);
  });

  it('verifies Lesson 0012 structural, SVG, bilingual, quiz, and knowledge-point index requirements', () => {
    expect(existsSync(LESSON_0012_PATH), `Missing ${LESSON_0012_PATH}`).toBe(true);
    const { raw, doc } = parseHtmlFile(LESSON_0012_PATH);

    // Required shared ../../assets/ references
    for (const assetRel of [
      '../../assets/style.css',
      '../../assets/katex/katex.min.css',
      '../../assets/katex/katex.min.js',
      '../../assets/katex/contrib/auto-render.min.js',
      '../../assets/math.js',
      '../../assets/quiz.js',
    ]) {
      expect(raw, `Lesson 0012 must reference ${assetRel}`).toContain(assetRel);
    }

    // At least 6 embedded static SVGs inside <figure class="diagram">, with no $ delimiters inside <svg>
    const diagramSvgs = Array.from(doc.querySelectorAll('figure.diagram svg'));
    expect(diagramSvgs.length).toBeGreaterThanOrEqual(6);

    for (const [index, svg] of diagramSvgs.entries()) {
      expect(
        svg.textContent ?? '',
        `SVG #${index + 1} textContent must not contain "$" KaTeX delimiters`,
      ).not.toContain('$');
      expect(
        svg.innerHTML,
        `SVG #${index + 1} innerHTML must not contain "$" KaTeX delimiters`,
      ).not.toContain('$');
      expect(svg.getAttribute('viewBox')).toBeTruthy();
    }

    // Knowledge-point section and .kp-link badges
    expect(doc.querySelector('h2#kp-index')).not.toBeNull();
    const kpLinks = doc.querySelectorAll('a.kp-link');
    expect(kpLinks.length).toBeGreaterThan(0);

    // Bilingual + pedagogical elements
    expect(raw).toContain('Try first');
    expect(doc.querySelectorAll('details').length).toBeGreaterThanOrEqual(3);
    expect(doc.querySelectorAll('p.zh').length).toBeGreaterThanOrEqual(5);
    expect(doc.querySelector('footer')).not.toBeNull();

    // Quiz with 5 .q questions and rotated data-answer
    const quiz = doc.querySelector('div.quiz');
    expect(quiz).not.toBeNull();
    const questions = Array.from(quiz!.querySelectorAll('.q[data-answer]'));
    expect(questions).toHaveLength(5);

    const answerIndices: number[] = [];
    for (const [qi, q] of questions.entries()) {
      const answerRaw = q.getAttribute('data-answer');
      const answerNum = Number(answerRaw);
      const buttons = q.querySelectorAll('.opts button');
      expect(buttons.length, `Quiz Q${qi + 1} must have 4 options`).toBe(4);
      expect(Number.isInteger(answerNum) && answerNum >= 0 && answerNum < buttons.length).toBe(true);
      expect(q.querySelector('.feedback'), `Quiz Q${qi + 1} missing .feedback`).not.toBeNull();
      expect(q.querySelector('.explain'), `Quiz Q${qi + 1} missing .explain`).not.toBeNull();
      answerIndices.push(answerNum);
    }

    expect(new Set(answerIndices).size, 'Quiz data-answer values must be rotated').toBeGreaterThanOrEqual(3);
  });

  it('verifies knowledge-point-index.html exists with Portal metadata and all required #kp-* anchors', () => {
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
  });
});
