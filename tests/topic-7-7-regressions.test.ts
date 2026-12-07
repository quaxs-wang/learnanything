// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT_DIR = process.cwd();
const STYLE_CSS_PATH = join(ROOT_DIR, 'assets', 'style.css');
const LESSON_0012_PATH = join(
  ROOT_DIR,
  'ap-calculus-bc',
  'lessons',
  '0012-separation-of-variables-particular.html',
);
const KP_INDEX_PATH = join(
  ROOT_DIR,
  'ap-calculus-bc',
  'reference',
  'knowledge-point-index.html',
);

describe('Topic 7.7 Gate 2 regression checks', () => {
  it('does not collapse KaTeX \\sqrt SVGs inside <figure class="diagram"><figcaption> via descendant selector', () => {
    const css = readFileSync(STYLE_CSS_PATH, 'utf8');
    // `figure.diagram svg` matches KaTeX's inline <svg viewBox="0 0 400000 1080"> inside <figcaption>,
    // forcing width: 100%; height: auto; which collapses height to 0px and hides square-root radicals.
    expect(css).not.toMatch(/figure\.diagram\s+svg\s*\{/);
    expect(css).toMatch(/figure\.diagram\s*>\s*svg\s*\{/);
  });

  it('applies responsive .kp-table (or .kp-category table mobile scroll) to all KP tables in Lesson 0012 and KP Index', () => {
    const css = readFileSync(STYLE_CSS_PATH, 'utf8');
    const hasCategoryTableMobileRule = /\.kp-category\s+table/.test(css);

    for (const filePath of [LESSON_0012_PATH, KP_INDEX_PATH]) {
      const html = readFileSync(filePath, 'utf8');
      const doc = new DOMParser().parseFromString(html, 'text/html');
      const categoryTables = Array.from(doc.querySelectorAll('.kp-category table'));
      expect(categoryTables.length).toBeGreaterThan(0);

      if (!hasCategoryTableMobileRule) {
        const missingClass = categoryTables.filter((t) => !t.classList.contains('kp-table'));
        expect(missingClass, `${filePath} has .kp-category <table> missing class="kp-table"`).toHaveLength(0);
      }
    }
  });
});
