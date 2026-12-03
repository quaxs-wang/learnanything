import {
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { join, resolve } from 'node:path';
import type { Plugin } from 'vite';
import type { PortalCatalog } from '../types/catalog';
import { findCatalogSelection } from './catalog-lookup';
import { buildPortalCatalog } from './indexer';
import { injectPortalNav } from './inject-nav';

const VIRTUAL_CATALOG_ID = 'virtual:portal-catalog';
const RESOLVED_VIRTUAL_CATALOG_ID = `\0${VIRTUAL_CATALOG_ID}`;

function copyDirectoryWithoutDotfiles(
  srcDir: string,
  destDir: string,
  transformHtml?: (srcPath: string, html: string) => string,
): void {
  if (!existsSync(srcDir) || !statSync(srcDir).isDirectory()) return;

  const entries = readdirSync(srcDir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name.startsWith('.')) continue;

    const srcPath = join(srcDir, entry.name);
    const destPath = join(destDir, entry.name);

    if (entry.isDirectory()) {
      copyDirectoryWithoutDotfiles(srcPath, destPath, transformHtml);
    } else if (entry.isFile()) {
      mkdirSync(destDir, { recursive: true });
      if (transformHtml && entry.name.toLowerCase().endsWith('.html')) {
        const html = readFileSync(srcPath, 'utf8');
        writeFileSync(destPath, transformHtml(srcPath, html), 'utf8');
      } else {
        cpSync(srcPath, destPath);
      }
    }
  }
}

function injectCatalogNavForFile(
  rootDir: string,
  srcPath: string,
  html: string,
  catalog: PortalCatalog,
  baseUrl: string,
): string {
  const relativePath = srcPath
    .slice(rootDir.length)
    .replace(/\\/g, '/')
    .replace(/^\/+/, '');
  const selection = findCatalogSelection(catalog, relativePath, baseUrl);
  return selection ? injectPortalNav(html, selection, baseUrl) : html;
}

export function portalContentPlugin(): Plugin {
  let rootDir = process.cwd();
  let baseUrl = '/';

  return {
    name: 'learnanything-portal-content',

    configResolved(config) {
      rootDir = config.root;
      baseUrl = config.base || '/';
    },

    resolveId(id) {
      if (id === VIRTUAL_CATALOG_ID) {
        return RESOLVED_VIRTUAL_CATALOG_ID;
      }
      return undefined;
    },

    load(id) {
      if (id === RESOLVED_VIRTUAL_CATALOG_ID) {
        const catalog = buildPortalCatalog(rootDir);
        return `export default ${JSON.stringify(catalog)};`;
      }
      return undefined;
    },

    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (req.method !== 'GET' && req.method !== 'HEAD') {
          next();
          return;
        }

        const rawUrl = req.url?.split('?')[0] ?? '';
        if (!rawUrl.toLowerCase().endsWith('.html')) {
          next();
          return;
        }

        const catalog = buildPortalCatalog(rootDir);
        const selection = findCatalogSelection(catalog, rawUrl, baseUrl);
        if (!selection) {
          next();
          return;
        }

        const filePath = join(rootDir, selection.item.href);
        if (!existsSync(filePath)) {
          next();
          return;
        }

        const html = readFileSync(filePath, 'utf8');
        const injected = injectPortalNav(html, selection, baseUrl);
        res.statusCode = 200;
        res.setHeader('Content-Type', 'text/html; charset=utf-8');
        res.end(req.method === 'HEAD' ? undefined : injected);
      });

      const invalidateAndReload = (filePath: string) => {
        const normalized = filePath.replace(/\\/g, '/');
        if (
          normalized.endsWith('/MISSION.md') ||
          normalized.includes('/lessons/') ||
          normalized.includes('/reference/')
        ) {
          const mod = server.moduleGraph.getModuleById(RESOLVED_VIRTUAL_CATALOG_ID);
          if (mod) {
            server.moduleGraph.invalidateModule(mod);
          }
          server.ws.send({ type: 'full-reload' });
        }
      };

      server.watcher.on('add', invalidateAndReload);
      server.watcher.on('unlink', invalidateAndReload);
      server.watcher.on('change', invalidateAndReload);
    },

    writeBundle(outputOptions) {
      const outDir = outputOptions.dir ? resolve(outputOptions.dir) : resolve(rootDir, 'dist');

      // Preserve shared static assets at <outDir>/assets/
      const sharedAssetsDir = join(rootDir, 'assets');
      copyDirectoryWithoutDotfiles(sharedAssetsDir, join(outDir, 'assets'));

      // Copy discovered Topic lessons/ and reference/ HTML files with injected Portal nav
      const catalog = buildPortalCatalog(rootDir);
      const transformHtml = (srcPath: string, html: string) =>
        injectCatalogNavForFile(rootDir, srcPath, html, catalog, baseUrl);

      for (const topic of catalog.topics) {
        const topicSrc = join(rootDir, topic.slug);
        const topicDest = join(outDir, topic.slug);
        copyDirectoryWithoutDotfiles(
          join(topicSrc, 'lessons'),
          join(topicDest, 'lessons'),
          transformHtml,
        );
        copyDirectoryWithoutDotfiles(
          join(topicSrc, 'reference'),
          join(topicDest, 'reference'),
          transformHtml,
        );
      }
    },
  };
}
