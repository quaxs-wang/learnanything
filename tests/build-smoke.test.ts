import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { build } from 'vite';
import { afterEach, describe, expect, it } from 'vitest';

const tempDirs: string[] = [];

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) {
      rmSync(dir, { recursive: true, force: true });
    }
  }
});

describe('production build smoke test', () => {
  it('emits Portal bundle under /learnanything/ and preserves assets and topic static HTML files', async () => {
    const outDir = mkdtempSync(join(tmpdir(), 'learnanything-dist-'));
    tempDirs.push(outDir);

    await build({
      root: process.cwd(),
      configFile: resolve(process.cwd(), 'vite.config.ts'),
      logLevel: 'silent',
      build: {
        outDir,
        emptyOutDir: true,
      },
    });

    const indexPath = join(outDir, 'index.html');
    expect(existsSync(indexPath)).toBe(true);
    const indexHtml = readFileSync(indexPath, 'utf8');
    expect(indexHtml).toContain('/learnanything/');

    // Shared assets preserved at dist/assets/
    for (const assetRel of [
      'assets/style.css',
      'assets/math.js',
      'assets/quiz.js',
      'assets/scrolly.css',
      'assets/scrolly.js',
      'assets/katex/katex.min.css',
      'assets/katex/katex.min.js',
    ]) {
      expect(existsSync(join(outDir, assetRel)), `Missing ${assetRel}`).toBe(true);
    }

    // Topic lessons and reference sheets preserved at matching relative depths
    const sampleStaticHtmlFiles = [
      'ap-calculus-bc/lessons/0001-integration-by-long-division.html',
      'ap-calculus-bc/lessons/0010-euler-method.html',
      'ap-calculus-bc/reference/long-division-integration.html',
      'ap-microeconomics/lessons/0001-intro-to-factor-markets.html',
      'ap-microeconomics/reference/unit-5-factor-markets.html',
      'ap-statistics/lessons/0001-estimators-unbiased.html',
      'ap-statistics/reference/unit-3-glossary.html',
    ];

    for (const relativeHtmlPath of sampleStaticHtmlFiles) {
      const builtHtmlPath = join(outDir, relativeHtmlPath);
      expect(existsSync(builtHtmlPath), `Missing ${relativeHtmlPath}`).toBe(true);
      // Verify relative ../../assets/style.css from lesson/reference resolves cleanly
      const resolvedStyle = resolve(builtHtmlPath, '..', '..', '..', 'assets', 'style.css');
      expect(existsSync(resolvedStyle)).toBe(true);
    }

    // Non-content .gitkeep should not be copied
    expect(existsSync(join(outDir, 'ap-statistics/lessons/.gitkeep'))).toBe(false);
  }, 30000);
});
