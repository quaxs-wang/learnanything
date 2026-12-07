import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

interface JsdomWindow {
  document: Document;
  Event: typeof Event;
  addEventListener: (type: string, listener: (event: ErrorEvent) => void) => void;
  eval: (code: string) => unknown;
  close: () => void;
}

interface JsdomInstance {
  window: JsdomWindow;
}

type JsdomConstructor = new (
  html: string,
  options?: { url?: string; runScripts?: 'dangerously' | 'outside-only' },
) => JsdomInstance;

const require = createRequire(import.meta.url);
const { JSDOM } = require('jsdom') as { JSDOM: JsdomConstructor };

const ROOT_DIR = process.cwd();
const ASSETS_DIR = join(ROOT_DIR, 'assets');
const CALC_DIR = join(ROOT_DIR, 'ap-calculus-bc');

const STYLE_CSS_PATH = join(ASSETS_DIR, 'style.css');
const KATEX_JS_PATH = join(ASSETS_DIR, 'katex', 'katex.min.js');
const AUTO_RENDER_JS_PATH = join(ASSETS_DIR, 'katex', 'contrib', 'auto-render.min.js');
const MATH_JS_PATH = join(ASSETS_DIR, 'math.js');
const QUIZ_JS_PATH = join(ASSETS_DIR, 'quiz.js');

const LESSON_0013_PATH = join(CALC_DIR, 'lessons', '0013-exponential-models.html');
const LESSON_0014_PATH = join(CALC_DIR, 'lessons', '0014-logistic-models.html');
const REF_EXP_PATH = join(CALC_DIR, 'reference', 'exponential-models.html');
const REF_LOG_PATH = join(CALC_DIR, 'reference', 'logistic-models.html');
const KP_INDEX_PATH = join(CALC_DIR, 'reference', 'knowledge-point-index.html');

const katexJs = readFileSync(KATEX_JS_PATH, 'utf8');
const autoRenderJs = readFileSync(AUTO_RENDER_JS_PATH, 'utf8');
const mathJs = readFileSync(MATH_JS_PATH, 'utf8');
const quizJs = readFileSync(QUIZ_JS_PATH, 'utf8');

function createDomWithScripts(htmlPath: string, scripts: string[]): { dom: JsdomInstance; runtimeErrors: string[] } {
  const html = readFileSync(htmlPath, 'utf8');
  const dom = new JSDOM(html, {
    url: 'http://localhost/',
    runScripts: 'outside-only',
  });
  const runtimeErrors: string[] = [];
  dom.window.addEventListener('error', (event: ErrorEvent) => {
    runtimeErrors.push(event.message || String(event.error || 'Unknown window error'));
  });

  for (const script of scripts) {
    dom.window.eval(script);
  }

  return { dom, runtimeErrors };
}

describe('Topics 7.8 & 7.9 (Lessons 0013 & 0014) regression checks', () => {
  it.each([
    { label: '0013-exponential-models.html', filePath: LESSON_0013_PATH },
    { label: '0014-logistic-models.html', filePath: LESSON_0014_PATH },
    { label: 'exponential-models.html', filePath: REF_EXP_PATH },
    { label: 'logistic-models.html', filePath: REF_LOG_PATH },
    { label: 'knowledge-point-index.html', filePath: KP_INDEX_PATH },
  ])(
    'renders all LaTeX cleanly via local KaTeX + math.js with zero parse errors and zero .katex-error nodes: $label',
    ({ label, filePath }) => {
      const { dom, runtimeErrors } = createDomWithScripts(filePath, [katexJs, autoRenderJs, mathJs]);
      const { document } = dom.window;

      expect(typeof dom.window.eval('typeof katex')).toBe('string');
      expect(dom.window.eval('typeof katex')).toBe('object');
      expect(dom.window.eval('typeof renderMathInElement')).toBe('function');

      // Wrap katex.render to catch any KaTeX parse errors passed to throwOnError: false
      const parseErrors: string[] = [];
      const katexObj = dom.window.eval('katex') as {
        render: (tex: string, element: Element, options?: Record<string, unknown>) => void;
      };
      const origRender = katexObj.render.bind(katexObj);
      katexObj.render = (tex: string, element: Element, options?: Record<string, unknown>) => {
        try {
          origRender(tex, element, { ...(options ?? {}), throwOnError: true });
        } catch (err) {
          parseErrors.push(`${tex} => ${err instanceof Error ? err.message : String(err)}`);
          origRender(tex, element, options);
        }
      };

      document.dispatchEvent(new dom.window.Event('DOMContentLoaded', { bubbles: true }));

      expect(runtimeErrors, `${label} emitted JSDOM runtime errors`).toEqual([]);
      expect(parseErrors, `${label} had KaTeX parse errors`).toEqual([]);

      const renderedNodes = document.querySelectorAll('.katex');
      expect(renderedNodes.length, `${label} must render at least one .katex formula`).toBeGreaterThan(0);

      const errorNodes = Array.from(document.querySelectorAll('.katex-error')).map(
        (el) => `${el.textContent ?? ''} (${el.getAttribute('title') ?? ''})`,
      );
      expect(errorNodes, `${label} must contain zero .katex-error nodes`).toEqual([]);

      dom.window.close();
    },
  );

  it.each([
    { label: '0013-exponential-models.html', filePath: LESSON_0013_PATH },
    { label: '0014-logistic-models.html', filePath: LESSON_0014_PATH },
  ])(
    'exercises real quiz.js DOM interaction (correct & wrong paths) on every question in $label',
    ({ label, filePath }) => {
      const probe = createDomWithScripts(filePath, [quizJs]);
      const questionCount = probe.dom.window.document.querySelectorAll('.quiz .q[data-answer]').length;
      expect(questionCount, `${label} must have 5 quiz questions`).toBe(5);
      probe.dom.window.close();

      for (let qi = 0; qi < questionCount; qi++) {
        // 1) Correct option click path
        {
          const { dom, runtimeErrors } = createDomWithScripts(filePath, [quizJs]);
          const q = dom.window.document.querySelectorAll('.quiz .q[data-answer]')[qi] as HTMLElement;
          const answer = Number(q.getAttribute('data-answer'));
          const buttons = Array.from(q.querySelectorAll('.opts button')) as HTMLButtonElement[];
          const feedback = q.querySelector('.feedback') as HTMLElement;
          const explain = q.querySelector('.explain') as HTMLElement;

          expect(buttons).toHaveLength(4);
          expect(explain.hidden, `${label} Q${qi + 1} .explain should start hidden`).toBe(true);
          expect(feedback.textContent?.trim(), `${label} Q${qi + 1} .feedback should start empty`).toBe('');

          buttons[answer].click();

          expect(runtimeErrors).toEqual([]);
          expect(q.dataset.done).toBe('true');
          expect(buttons[answer].classList.contains('correct')).toBe(true);
          expect(buttons[answer].classList.contains('wrong')).toBe(false);
          expect(buttons.every((b) => b.disabled)).toBe(true);
          expect(feedback.classList.contains('ok')).toBe(true);
          expect(feedback.textContent).toContain('Correct');
          expect(explain.hidden).toBe(false);

          dom.window.close();
        }

        // 2) Wrong option click path
        {
          const { dom, runtimeErrors } = createDomWithScripts(filePath, [quizJs]);
          const q = dom.window.document.querySelectorAll('.quiz .q[data-answer]')[qi] as HTMLElement;
          const answer = Number(q.getAttribute('data-answer'));
          const wrongIdx = (answer + 1) % 4;
          const buttons = Array.from(q.querySelectorAll('.opts button')) as HTMLButtonElement[];
          const feedback = q.querySelector('.feedback') as HTMLElement;
          const explain = q.querySelector('.explain') as HTMLElement;

          buttons[wrongIdx].click();

          expect(runtimeErrors).toEqual([]);
          expect(q.dataset.done).toBe('true');
          expect(buttons[wrongIdx].classList.contains('wrong')).toBe(true);
          expect(buttons[answer].classList.contains('correct')).toBe(true);
          expect(buttons.every((b) => b.disabled)).toBe(true);
          expect(feedback.classList.contains('bad')).toBe(true);
          expect(feedback.textContent).toContain('Not quite');
          expect(explain.hidden).toBe(false);

          // Clicking another button after completion must be ignored
          buttons[answer].click();
          expect(feedback.classList.contains('bad')).toBe(true);
          expect(feedback.classList.contains('ok')).toBe(false);

          dom.window.close();
        }
      }
    },
  );

  it.each([
    { label: '0013-exponential-models.html', filePath: LESSON_0013_PATH },
    { label: '0014-logistic-models.html', filePath: LESSON_0014_PATH },
  ])(
    'verifies every figure.diagram > svg in $label has valid non-degenerate viewBox, id="fig-...", role="img", aria-label, and zero "$"',
    ({ label, filePath }) => {
      const html = readFileSync(filePath, 'utf8');
      const dom = new JSDOM(html);
      const { document } = dom.window;

      const figures = Array.from(document.querySelectorAll('figure.diagram'));
      expect(figures.length, `${label} must have >= 4 <figure class="diagram">`).toBeGreaterThanOrEqual(4);

      for (const [idx, fig] of figures.entries()) {
        const svg = fig.querySelector(':scope > svg');
        expect(svg, `${label} figure #${idx + 1} must have direct child > svg`).not.toBeNull();
        expect(fig.querySelector('figcaption'), `${label} figure #${idx + 1} missing <figcaption>`).not.toBeNull();

        const viewBox = svg!.getAttribute('viewBox') ?? '';
        const nums = viewBox.trim().split(/[\s,]+/).map(Number);
        expect(nums, `${label} SVG #${idx + 1} viewBox="${viewBox}"`).toHaveLength(4);
        expect(nums.every(Number.isFinite)).toBe(true);
        expect(nums[2]).toBeGreaterThan(0);
        expect(nums[3]).toBeGreaterThan(0);

        expect(svg!.getAttribute('id') ?? '').toMatch(/^fig-[a-z0-9-]+$/);
        expect(svg!.getAttribute('role')).toBe('img');
        expect((svg!.getAttribute('aria-label') ?? '').trim().length).toBeGreaterThan(0);
        expect(svg!.textContent ?? '').not.toContain('$');
        expect(svg!.innerHTML).not.toContain('$');
      }

      dom.window.close();
    },
  );

  it('verifies .kp-table / .kp-category mobile scroll invariants for Lessons 0013 and 0014', () => {
    const css = readFileSync(STYLE_CSS_PATH, 'utf8');
    expect(css).not.toMatch(/figure\.diagram\s+svg\s*\{/);
    expect(css).toMatch(/figure\.diagram\s*>\s*svg\s*\{/);

    const hasCategoryTableMobileRule = /\.kp-category\s+table/.test(css);

    for (const filePath of [LESSON_0013_PATH, LESSON_0014_PATH]) {
      const html = readFileSync(filePath, 'utf8');
      const dom = new JSDOM(html);
      const categoryTables = Array.from(dom.window.document.querySelectorAll('.kp-category table'));
      expect(categoryTables.length, `${filePath} must have >= 1 .kp-category table`).toBeGreaterThan(0);

      if (!hasCategoryTableMobileRule) {
        const missingClass = categoryTables.filter((t) => !t.classList.contains('kp-table'));
        expect(missingClass).toHaveLength(0);
      }

      dom.window.close();
    }
  });

  it('verifies reference sheets exponential-models.html and logistic-models.html have required #kp-ref-* anchors and .kp-link cross-links', () => {
    // 1. exponential-models.html
    {
      const html = readFileSync(REF_EXP_PATH, 'utf8');
      const dom = new JSDOM(html);
      const { document } = dom.window;

      for (const anchor of [
        'kp-ref-core',
        'kp-ref-two-points',
        'kp-ref-half-life',
        'kp-ref-cooling',
        'kp-ref-motion',
        'kp-ref-traps',
      ]) {
        expect(document.getElementById(anchor), `exponential-models.html missing #${anchor}`).not.toBeNull();
      }

      const kpLinks = Array.from(document.querySelectorAll('a.kp-link')).map((a) => a.getAttribute('href') ?? '');
      expect(kpLinks.some((href) => href.startsWith('../lessons/0013-exponential-models.html#'))).toBe(true);
      expect(kpLinks.some((href) => href.startsWith('knowledge-point-index.html#kp-'))).toBe(true);

      // Verify position vs displacement distinction in motion section
      const motionHeading = document.getElementById('kp-ref-motion');
      expect(motionHeading).not.toBeNull();
      expect(html).toContain('位置');
      expect(html).toContain('位移');

      dom.window.close();
    }

    // 2. logistic-models.html
    {
      const html = readFileSync(REF_LOG_PATH, 'utf8');
      const dom = new JSDOM(html);
      const { document } = dom.window;

      for (const anchor of ['kp-ref-forms', 'kp-ref-behavior', 'kp-ref-concavity', 'kp-ref-traps']) {
        expect(document.getElementById(anchor), `logistic-models.html missing #${anchor}`).not.toBeNull();
      }

      const kpLinks = Array.from(document.querySelectorAll('a.kp-link')).map((a) => a.getAttribute('href') ?? '');
      expect(kpLinks.some((href) => href.startsWith('../lessons/0014-logistic-models.html#'))).toBe(true);
      expect(kpLinks.some((href) => href.startsWith('knowledge-point-index.html#kp-'))).toBe(true);

      expect(html).toContain('k(K - 2P)');

      dom.window.close();
    }
  });

  it('Gate 2 regression: ensures EVERY <table> in 0013, 0014, and their reference sheets has class="kp-table" or sits inside .kp-category', () => {
    const targetFiles = [
      { label: '0013-exponential-models.html', filePath: LESSON_0013_PATH },
      { label: '0014-logistic-models.html', filePath: LESSON_0014_PATH },
      { label: 'exponential-models.html', filePath: REF_EXP_PATH },
      { label: 'logistic-models.html', filePath: REF_LOG_PATH },
    ];

    for (const { label, filePath } of targetFiles) {
      const html = readFileSync(filePath, 'utf8');
      const dom = new JSDOM(html);
      const tables = Array.from(dom.window.document.querySelectorAll('table'));
      expect(tables.length, `${label} must contain >= 1 <table>`).toBeGreaterThan(0);

      for (const [idx, table] of tables.entries()) {
        const isMobileScrollSafe =
          table.classList.contains('kp-table') || Boolean(table.closest('.kp-category'));
        expect(
          isMobileScrollSafe,
          `${label} <table> #${idx + 1} must have class="kp-table" or sit inside .kp-category to prevent 390px horizontal overflow`,
        ).toBe(true);
      }

      dom.window.close();
    }
  });

  it('Gate 2 regression: verifies bilingual Chinese translations in 0014 trap callout, $0$ concavity row, and logistic reference Maximum rate cell', () => {
    // 1. 0014-logistic-models.html trap callout heading & $0$ concavity switch cell
    {
      const html = readFileSync(LESSON_0014_PATH, 'utf8');
      const dom = new JSDOM(html);
      const { document } = dom.window;

      const trapCallout = Array.from(document.querySelectorAll('.callout')).find((el) =>
        (el.textContent ?? '').includes('Classic AP BC Trap'),
      );
      expect(trapCallout, '0014-logistic-models.html must contain the Classic AP BC Trap callout').toBeDefined();

      const headingPara = trapCallout!.querySelector('p');
      expect(headingPara, 'Classic AP BC Trap callout must start with a <p> heading').not.toBeNull();
      const nextEl = headingPara!.nextElementSibling;
      const hasInlineZh = /[\u4e00-\u9fff]/.test(headingPara!.textContent ?? '');
      const hasPairedZhPara = Boolean(
        nextEl && nextEl.matches('p.zh') && /[\u4e00-\u9fff]/.test(nextEl.textContent ?? ''),
      );
      expect(
        hasInlineZh || hasPairedZhPara,
        '0014 Classic AP BC Trap callout heading must include a Chinese translation',
      ).toBe(true);

      const inflectionRow = Array.from(document.querySelectorAll('tr')).find((tr) =>
        (tr.textContent ?? '').includes('Inflection point'),
      );
      expect(inflectionRow, '0014 concavity table must have an Inflection point row').toBeDefined();
      const cells = Array.from(inflectionRow!.querySelectorAll('td'));
      expect(cells.length).toBeGreaterThanOrEqual(4);
      const switchCellText = cells[3].textContent ?? '';
      expect(switchCellText).toContain('0');
      expect(
        /[\u4e00-\u9fff]/.test(switchCellText),
        '0014 concavity table $0$ (sign switches + -> -) cell must include a Chinese translation',
      ).toBe(true);

      dom.window.close();
    }

    // 2. reference/logistic-models.html Maximum rate cell
    {
      const html = readFileSync(REF_LOG_PATH, 'utf8');
      const dom = new JSDOM(html);
      const maxRateCell = Array.from(dom.window.document.querySelectorAll('td')).find((td) =>
        (td.textContent ?? '').includes('Maximum rate'),
      );
      expect(maxRateCell, 'reference/logistic-models.html must have a Maximum rate table cell').toBeDefined();
      expect(
        maxRateCell!.textContent ?? '',
        'reference/logistic-models.html Maximum rate cell must include Chinese translation 最大增长率',
      ).toContain('最大增长率');

      dom.window.close();
    }
  });

  it('Gate 2 regression: prevents colliding SVG label coordinates and out-of-viewBox <text> bounds in 0013 and 0014', () => {
    // 1. Check specific colliding coordinates are gone
    {
      const dom0013 = new JSDOM(readFileSync(LESSON_0013_PATH, 'utf8'));
      const figDoubling = dom0013.window.document.getElementById('fig-doubling-halving');
      expect(figDoubling).not.toBeNull();
      const label3200 = Array.from(figDoubling!.querySelectorAll('text')).find((t) =>
        (t.textContent ?? '').includes('(3, 200)'),
      );
      expect(label3200, '#fig-doubling-halving must retain (3, 200) label').toBeDefined();
      expect(
        label3200!.getAttribute('x') === '144' && label3200!.getAttribute('y') === '113',
        '#fig-doubling-halving (3, 200) label must not use old colliding x="144" y="113"',
      ).toBe(false);
      dom0013.window.close();
    }

    {
      const dom0014 = new JSDOM(readFileSync(LESSON_0014_PATH, 'utf8'));
      const doc0014 = dom0014.window.document;

      const figParabola = doc0014.getElementById('fig-rate-parabola');
      expect(figParabola).not.toBeNull();
      const parabolaTexts = Array.from(figParabola!.querySelectorAll('text'));
      const label100K = parabolaTexts.find((t) => (t.textContent ?? '').includes('100 (K)'));
      expect(label100K, '#fig-rate-parabola must retain 100 (K) label').toBeDefined();
      expect(
        label100K!.getAttribute('x') === '292' && label100K!.getAttribute('y') === '143',
        '#fig-rate-parabola 100 (K) label must not use old colliding x="292" y="143"',
      ).toBe(false);

      const labelRate = parabolaTexts.find((t) => (t.textContent ?? '').includes("P' = R(P)"));
      expect(labelRate, "#fig-rate-parabola must retain P' = R(P) label").toBeDefined();
      expect(
        labelRate!.getAttribute('x') === '46' && labelRate!.getAttribute('text-anchor') === 'end',
        "#fig-rate-parabola P' = R(P) label must not use old clipped x=\"46\" text-anchor=\"end\"",
      ).toBe(false);

      const figSlope = doc0014.getElementById('fig-logistic-slope-field');
      expect(figSlope).not.toBeNull();
      const labelT = Array.from(figSlope!.querySelectorAll('text')).find(
        (t) => (t.textContent ?? '').trim() === 't',
      );
      expect(labelT, '#fig-logistic-slope-field must retain t axis label').toBeDefined();
      expect(
        labelT!.getAttribute('x') === '297' && labelT!.getAttribute('y') === '224',
        '#fig-logistic-slope-field t label must not use old colliding x="297" y="224"',
      ).toBe(false);

      dom0014.window.close();
    }

    // 2. Verify all <text> x/y coordinates across every figure.diagram > svg in 0013 and 0014 stay within viewBox bounds
    for (const { label, filePath } of [
      { label: '0013-exponential-models.html', filePath: LESSON_0013_PATH },
      { label: '0014-logistic-models.html', filePath: LESSON_0014_PATH },
    ]) {
      const dom = new JSDOM(readFileSync(filePath, 'utf8'));
      const svgs = Array.from(dom.window.document.querySelectorAll('figure.diagram > svg'));
      for (const svg of svgs) {
        const svgId = svg.getAttribute('id') ?? '(no id)';
        const [minX, minY, width, height] = (svg.getAttribute('viewBox') ?? '')
          .trim()
          .split(/[\s,]+/)
          .map(Number);

        for (const [ti, textEl] of Array.from(svg.querySelectorAll('text')).entries()) {
          const rawX = textEl.getAttribute('x');
          const rawY = textEl.getAttribute('y');
          if (rawX !== null) {
            const x = Number(rawX);
            expect(Number.isFinite(x), `${label} #${svgId} text #${ti + 1} invalid x="${rawX}"`).toBe(true);
            expect(x, `${label} #${svgId} text #${ti + 1} x=${x} < minX=${minX}`).toBeGreaterThanOrEqual(minX);
            expect(x, `${label} #${svgId} text #${ti + 1} x=${x} > maxX=${minX + width}`).toBeLessThanOrEqual(
              minX + width,
            );
          }
          if (rawY !== null) {
            const y = Number(rawY);
            expect(Number.isFinite(y), `${label} #${svgId} text #${ti + 1} invalid y="${rawY}"`).toBe(true);
            expect(y, `${label} #${svgId} text #${ti + 1} y=${y} < minY=${minY}`).toBeGreaterThanOrEqual(minY);
            expect(y, `${label} #${svgId} text #${ti + 1} y=${y} > maxY=${minY + height}`).toBeLessThanOrEqual(
              minY + height,
            );
          }
        }
      }
      dom.window.close();
    }
  });

  it('verifies Topic 7.9 CED scope-separation markers (Exam Core vs. Optional Depth) and Skill 3.F contextual interpretation in 0014 and logistic reference sheet', () => {
    // 1. 0014-logistic-models.html
    {
      const html = readFileSync(LESSON_0014_PATH, 'utf8');
      const dom = new JSDOM(html);
      const { document } = dom.window;

      const cedScopeCallout = document.getElementById('ced-scope');
      expect(cedScopeCallout, '0014-logistic-models.html must contain #ced-scope callout').not.toBeNull();
      expect(cedScopeCallout!.classList.contains('callout')).toBe(true);

      const scopeText = cedScopeCallout!.textContent ?? '';
      expect(scopeText).toContain('Exam Core');
      expect(scopeText).toContain('FUN-7.H.1');
      expect(scopeText).toContain('Skill 3.F');
      expect(scopeText).toContain('Optional Depth');
      expect(scopeText).toContain('考纲必考');
      expect(scopeText).toContain('选读理解');
      expect(scopeText).toMatch(/Not required to memorize|do not need to memorize/i);

      const detailsSummaries = Array.from(document.querySelectorAll('details > summary')).map(
        (el) => el.textContent ?? '',
      );
      expect(
        detailsSummaries.some((s) => s.includes('Optional') && s.includes('Units of')),
        '0014 must fold standalone k-vs-r units check into an Optional <details> block',
      ).toBe(true);
      expect(
        detailsSummaries.some((s) => s.includes('Optional') && s.includes('Continuity & IVT')),
        '0014 must fold formal Continuity & IVT barrier intuition into an Optional <details> block',
      ).toBe(true);
      expect(
        detailsSummaries.some((s) => s.includes('Optional') && s.includes('peak-rate formula')),
        '0014 must fold symbolic peak-rate formula into an Optional <details> block',
      ).toBe(true);
      expect(
        detailsSummaries.some((s) => s.includes('Optional') && s.includes('General template')),
        '0014 must fold canned symbolic P\'\' template into an Optional <details> block',
      ).toBe(true);

      const fullText = document.body.textContent ?? '';
      expect(fullText).toContain('FUN-7.H.2');
      expect(fullText).toContain('Beyond Topic 7.9');
      expect(fullText).toContain('Skill 3.F Contextual Interpretation');
      expect(fullText).toContain('Skill 3.F Meaning');

      dom.window.close();
    }

    // 2. reference/logistic-models.html
    {
      const html = readFileSync(REF_LOG_PATH, 'utf8');
      const dom = new JSDOM(html);
      const { document } = dom.window;

      const scopeCallout = Array.from(document.querySelectorAll('.callout')).find((el) =>
        (el.textContent ?? '').includes('CED Scope Note'),
      );
      expect(scopeCallout, 'reference/logistic-models.html must contain a CED Scope Note .callout').not.toBeNull();

      const calloutText = scopeCallout!.textContent ?? '';
      expect(calloutText).toContain('FUN-7.H.1');
      expect(calloutText).toContain('Skill 3.F');
      expect(calloutText).toContain('Exam Core');
      expect(calloutText).toContain('Optional Enrichment');
      expect(calloutText).toContain('考纲必考');
      expect(calloutText).toContain('选读理解');
      expect(calloutText).toMatch(/not required to memorize/i);

      const fullText = document.body.textContent ?? '';
      expect(fullText).toContain('Skill 3.F contextual interpretation template');
      expect(fullText).toContain('Skill 3.F 情境解释模板');

      dom.window.close();
    }
  });
});
